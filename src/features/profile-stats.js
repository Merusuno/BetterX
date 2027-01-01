(() => {
  const st = window.__BetterXState;
  const cfg = window.__BetterXConfig;

  // X の Web クライアントと同じ公開 Bearer。旧 UserByScreenName は
  // legacy.favourites_count などを返すため、いいね数などを取得できる。
  const X_BEARER =
    'AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA';
  // 2027-01 時点でも応答する旧 UserByScreenName のクエリ ID。
  // 先頭から順に試し、最初に legacy の数値が取れたものを採用する。
  const LEGACY_PROFILE_QUERY_IDS = [
    'G3KGOASz96M-Qu0nwmGXNg',
    'xc8f1g7BYqr6VTzTbvNlGw',
    'sLVLhk0bGj3MVFEKTdax1w',
  ];

  const PROFILE_ROOT_SKIP = new Set([
    'home', 'explore', 'notifications', 'settings', 'search', 'search-advanced',
    'compose', 'follower_requests', 'messages', 'i', 'logout', 'login', 'signup',
    'tos', 'privacy', 'download', 'jobs', 'verified', 'premium', 'account',
    'bookmarks', 'lists', 'communities', 'grok', 'history', 'calls', 'money',
    'analytics', 'business', 'ads', 'spaces', 'events', 'articles', 'intent',
    'share', 'oauth',
  ]);
  const PROFILE_TABS = new Set([
    'with_replies', 'highlights', 'articles', 'media', 'likes', 'reposts',
    'superfollows', 'affiliates', 'subs', 'lists', 'communities', 'topics',
  ]);

  const MAX_STATS_ENTRIES = 500;
  const MAX_ATTEMPT_ENTRIES = 500;
  const RETRY_AFTER_MS = 60000;

  const statsCache = new Map();
  const attemptedAt = new Map();
  const inflight = new Set();
  let lastRowLookup = null;

  function trimMap(map, max) {
    while (map.size > max) map.delete(map.keys().next().value);
  }

  function getCookie(name) {
    try {
      for (const part of document.cookie.split(';')) {
        const i = part.indexOf('=');
        if (i > 0 && part.slice(0, i).trim() === name) {
          return decodeURIComponent(part.slice(i + 1).trim());
        }
      }
    } catch {}
    return '';
  }

  function getProfileHandle() {
    let pathname = '';
    try {
      pathname = location.pathname || '';
    } catch {
      return null;
    }
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length === 0 || parts.length > 2) return null;
    if (parts.length === 2 && !PROFILE_TABS.has(parts[1].toLowerCase())) return null;
    let handle = parts[0];
    try {
      handle = decodeURIComponent(handle);
    } catch {}
    if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) return null;
    if (PROFILE_ROOT_SKIP.has(handle.toLowerCase())) return null;
    return handle;
  }

  function toCount(value) {
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return Math.trunc(value);
    if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
    return null;
  }

  function parseLegacyProfileStats(json) {
    const data = json?.data || {};
    const result =
      data?.user?.result || data?.user_result_by_screen_name?.result || data?.user || null;
    if (!result || typeof result !== 'object') return null;
    const legacy = result.legacy && typeof result.legacy === 'object' ? result.legacy : {};
    const core = result.core && typeof result.core === 'object' ? result.core : {};
    const stats = {
      likes: toCount(legacy.favourites_count),
      media: toCount(legacy.media_count),
      lists: toCount(legacy.listed_count),
      fastFollowers: toCount(legacy.fast_followers_count),
      userId:
        result.rest_id !== undefined && result.rest_id !== null
          ? String(result.rest_id)
          : null,
      screenName:
        typeof legacy.screen_name === 'string'
          ? legacy.screen_name
          : typeof core.screen_name === 'string'
            ? core.screen_name
            : null,
    };
    const hasCount =
      stats.likes !== null ||
      stats.media !== null ||
      stats.lists !== null ||
      stats.fastFollowers !== null;
    return hasCount ? stats : null;
  }

  function buildStatsHeaders() {
    const language = (document.documentElement?.lang || 'en').split('-')[0] || 'en';
    const headers = {
      authorization: `Bearer ${X_BEARER}`,
      'x-twitter-active-user': 'yes',
      'x-twitter-client-language': language,
    };
    const csrf = getCookie('ct0');
    if (csrf) {
      headers['x-csrf-token'] = csrf;
      headers['x-twitter-auth-type'] = 'OAuth2Session';
    }
    return headers;
  }

  async function fetchProfileStats(handle) {
    if (!handle) return null;
    const variables = { screen_name: handle, withSafetyModeUserFields: true };
    const qs = `variables=${encodeURIComponent(JSON.stringify(variables))}`;
    const headers = buildStatsHeaders();
    const candidateUrls = [];
    for (const id of LEGACY_PROFILE_QUERY_IDS) {
      candidateUrls.push(`https://api.x.com/graphql/${id}/UserByScreenName?${qs}`);
    }
    // api.x.com が使えない環境では X の同一オリジン経由も試す。
    try {
      if (location.origin) {
        for (const id of LEGACY_PROFILE_QUERY_IDS) {
          candidateUrls.push(
            `${location.origin}/i/api/graphql/${id}/UserByScreenName?${qs}`
          );
        }
      }
    } catch {}

    for (const url of candidateUrls) {
      try {
        const res = await fetch(url, { headers, credentials: 'include' });
        if (!res || !res.ok) continue;
        const stats = parseLegacyProfileStats(await res.json());
        if (!stats) continue;
        if (stats.screenName && stats.screenName.toLowerCase() !== handle.toLowerCase()) {
          continue;
        }
        return stats;
      } catch {}
    }
    return null;
  }

  function findStatsRow(primary, handle) {
    if (!primary || typeof primary.querySelectorAll !== 'function') return null;
    const wanted = String(handle).toLowerCase();
    const links = [];
    for (const a of Array.from(primary.querySelectorAll('a[href]'))) {
      if (typeof a.closest === 'function' && a.closest('article, [role="article"]')) continue;
      const rawHref = a.getAttribute('href') || '';
      let pathname = rawHref.split(/[?#]/)[0];
      if (/^https?:\/\//i.test(pathname)) {
        try {
          pathname = new URL(pathname, location.origin).pathname;
        } catch {
          continue;
        }
      }
      const match = pathname.match(/^\/([^/]+)\/(?:following|followers|verified_followers)$/i);
      if (!match) continue;
      let linkHandle = match[1];
      try {
        linkHandle = decodeURIComponent(linkHandle);
      } catch {}
      if (linkHandle.toLowerCase() === wanted) links.push(a);
    }
    if (links.length === 0) return null;

    // 2026 X: following / verified_followers のリンクが同じ flex 行に並ぶ。
    const byParent = new Map();
    for (const link of links) {
      const parent = link.parentElement;
      if (!parent) continue;
      const list = byParent.get(parent) || [];
      list.push(link);
      byParent.set(parent, list);
    }
    let best = null;
    for (const [parent, list] of byParent) {
      if (list.length >= 2) {
        best = parent;
        break;
      }
    }
    if (best) return best;

    // 旧 UI でリンクごとにラッパーがある場合は、共通の祖先まで遡る。
    let common = links[0].parentElement;
    for (let depth = 0; common && depth < 3; depth++) {
      if (typeof common.contains === 'function' && links.every((a) => common.contains(a))) {
        return common;
      }
      common = common.parentElement;
    }
    return links[0].parentElement || null;
  }

  function lookupStatsRow(primary, handle) {
    const key = String(handle).toLowerCase();
    if (
      lastRowLookup &&
      lastRowLookup.primary === primary &&
      lastRowLookup.handle === key &&
      lastRowLookup.row &&
      ('isConnected' in lastRowLookup.row ? lastRowLookup.row.isConnected : true)
    ) {
      return lastRowLookup.row;
    }
    const row = findStatsRow(primary, handle);
    lastRowLookup = row ? { primary, handle: key, row } : null;
    return row;
  }

  function formatCount(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function statText(key) {
    return typeof cfg?.t === 'function' ? cfg.t(key) : key;
  }

  function getStatEntries(stats) {
    if (!stats) return [];
    const entries = [];
    if (typeof stats.likes === 'number') {
      entries.push({
        key: 'likes',
        value: formatCount(stats.likes),
        label: statText('profileStatLikes'),
        title: statText('profileStatLikesTitle'),
      });
    }
    for (const [key, field, labelKey, titleKey] of [
      ['media', 'media', 'profileStatMedia', 'profileStatMediaTitle'],
      ['lists', 'lists', 'profileStatLists', 'profileStatListsTitle'],
      ['fastFollowers', 'fastFollowers', 'profileStatFastFollowers', 'profileStatFastFollowersTitle'],
    ]) {
      if (typeof stats[field] === 'number' && stats[field] > 0) {
        entries.push({
          key,
          value: formatCount(stats[field]),
          label: statText(labelKey),
          title: statText(titleKey),
        });
      }
    }
    if (stats.userId) {
      entries.push({
        key: 'id',
        value: String(stats.userId),
        label: statText('profileStatId'),
        title: statText('profileStatIdTitle'),
      });
    }
    return entries;
  }

  function removeNode(el) {
    if (!el) return;
    try {
      if (el.parentElement && typeof el.parentElement.removeChild === 'function') {
        el.parentElement.removeChild(el);
        return;
      }
    } catch {}
    try {
      if (typeof el.remove === 'function') el.remove();
    } catch {}
  }

  function getStatChildren(row) {
    if (!row || !row.children) return [];
    return Array.from(row.children).filter(
      (el) => el && typeof el.getAttribute === 'function' && el.getAttribute('data-bx-profile-stat') !== null
    );
  }

  const STAT_ROW_ATTR = 'data-bx-profile-stat-row';

  function getNativeStatTextParts(row) {
    if (!row || typeof row.querySelectorAll !== 'function') return null;
    for (const anchor of Array.from(row.querySelectorAll('a[href]'))) {
      if (anchor.closest?.('[data-bx-profile-stat]')) continue;
      const href = (anchor.getAttribute('href') || '').split(/[?#]/)[0];
      if (!/\/(?:following|followers|verified_followers)$/i.test(href)) continue;
      const leaves = Array.from(anchor.querySelectorAll('span')).filter(
        (span) => span.children.length === 0 && (span.textContent || '').trim().length > 0
      );
      if (leaves.length >= 2) return { value: leaves[0], label: leaves[leaves.length - 1] };
    }
    return null;
  }

  function copyComputedTextStyle(target, source) {
    if (!target || !source || !target.style) return;
    try {
      const cs = getComputedStyle(source);
      target.style.fontFamily = cs.fontFamily;
      target.style.fontSize = cs.fontSize;
      target.style.fontWeight = cs.fontWeight;
      target.style.lineHeight = cs.lineHeight;
      target.style.color = cs.color;
    } catch {}
  }

  // X has two profile layouts in circulation: a Tailwind one where the row
  // uses gap-x-5, and a css-* one where only the first link carries a
  // margin-right. Mirror the native spacing and typography so the injected
  // values look the same in both.
  function syncStatRow(row) {
    if (!row || typeof getComputedStyle !== 'function') return;
    const nodes = getStatChildren(row);
    if (nodes.length === 0) {
      row.removeAttribute?.(STAT_ROW_ATTR);
      return;
    }
    // Once the attribute is set, the computed gap is our own column-gap; do
    // not mistake it for X's native gap and remove the attribute again.
    if (row.getAttribute(STAT_ROW_ATTR) !== '1') {
      let gap = 0;
      try {
        gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      } catch {}
      if (gap <= 0) {
        let margin = 0;
        try {
          const first = Array.from(row.children || []).find(
            (el) => el.getAttribute?.('data-bx-profile-stat') === null
          );
          if (first) margin = parseFloat(getComputedStyle(first).marginRight) || 0;
        } catch {}
        const spacing = margin > 0 ? margin : 20;
        row.setAttribute(STAT_ROW_ATTR, '1');
        row.style?.setProperty?.('--bx-profile-stat-gap', `${spacing}px`);
      }
    }
    const native = getNativeStatTextParts(row);
    if (!native) return;
    for (const node of nodes) {
      copyComputedTextStyle(node.children?.[0], native.value);
      copyComputedTextStyle(node.children?.[1], native.label);
    }
  }

  function removeStatNode(el) {
    if (!el) return;
    const row = el.parentElement;
    removeNode(el);
    if (row && getStatChildren(row).length === 0) row.removeAttribute?.(STAT_ROW_ATTR);
  }

  function createStatNode(entry, handleKey) {
    const wrap = document.createElement('div');
    wrap.setAttribute('data-bx-profile-stat', entry.key);
    wrap.setAttribute('data-bx-stat-handle', handleKey);
    wrap.setAttribute('data-bx-stat-value', entry.value);
    wrap.className = 'bx-profile-stat';
    wrap.title = entry.title || '';
    wrap.style.cursor = 'default';

    const valueEl = document.createElement('span');
    valueEl.className = 'bx-profile-stat-value';
    valueEl.textContent = entry.value;

    const labelEl = document.createElement('span');
    labelEl.className = 'bx-profile-stat-label';
    labelEl.textContent = ` ${entry.label}`;

    wrap.appendChild(valueEl);
    wrap.appendChild(labelEl);
    return wrap;
  }

  function updateStatNode(node, entry) {
    const valueEl = node.children?.[0];
    const labelEl = node.children?.[1];
    if (valueEl && valueEl.textContent !== entry.value) valueEl.textContent = entry.value;
    const label = ` ${entry.label}`;
    if (labelEl && labelEl.textContent !== label) labelEl.textContent = label;
    if (entry.title && node.title !== entry.title) node.title = entry.title;
  }

  function removeAllStatNodes() {
    if (typeof document.querySelectorAll !== 'function') return;
    for (const el of Array.from(document.querySelectorAll('[data-bx-profile-stat]'))) {
      removeStatNode(el);
    }
    lastRowLookup = null;
  }

  function removeStatNodesWithOtherHandle(handleKey) {
    if (typeof document.querySelectorAll !== 'function') return;
    for (const el of Array.from(document.querySelectorAll('[data-bx-profile-stat]'))) {
      if (el.getAttribute('data-bx-stat-handle') !== handleKey) removeStatNode(el);
    }
  }

  function renderStats(row, stats, handleKey) {
    const entries = getStatEntries(stats);
    const wanted = new Set(entries.map((entry) => entry.key));
    const existing = getStatChildren(row);
    for (const node of existing) {
      const key = node.getAttribute('data-bx-profile-stat');
      if (!wanted.has(key) || node.getAttribute('data-bx-stat-handle') !== handleKey) {
        removeStatNode(node);
      }
    }
    for (const entry of entries) {
      let node = getStatChildren(row).find(
        (el) =>
          el.getAttribute('data-bx-profile-stat') === entry.key &&
          el.getAttribute('data-bx-stat-handle') === handleKey
      );
      if (!node) {
        node = createStatNode(entry, handleKey);
        row.appendChild(node);
        continue;
      }
      updateStatNode(node, entry);
    }
    syncStatRow(row);
  }

  function requestStats(handle) {
    const key = String(handle).toLowerCase();
    if (statsCache.has(key) || inflight.has(key)) return;
    const attempted = attemptedAt.get(key);
    if (attempted && Date.now() - attempted < RETRY_AFTER_MS) return;
    inflight.add(key);
    attemptedAt.set(key, Date.now());
    trimMap(attemptedAt, MAX_ATTEMPT_ENTRIES);
    fetchProfileStats(handle)
      .then((stats) => {
        if (stats) {
          statsCache.set(key, stats);
          trimMap(statsCache, MAX_STATS_ENTRIES);
        }
      })
      .catch(() => {})
      .then(() => {
        inflight.delete(key);
        applyProfileStats();
      });
  }

  function applyProfileStats() {
    const enabled = Boolean(st?.state?.settings?.showProfileStats);
    if (!enabled) {
      removeAllStatNodes();
      return;
    }
    const handle = getProfileHandle();
    if (!handle) {
      removeAllStatNodes();
      return;
    }
    const key = handle.toLowerCase();
    removeStatNodesWithOtherHandle(key);

    const primary =
      (typeof window.__BetterXD?.getPrimaryColumn === 'function'
        ? window.__BetterXD.getPrimaryColumn()
        : null) ||
      document.querySelector?.('main') ||
      document.querySelector?.('[data-testid="primaryColumn"]') ||
      null;
    if (!primary) return;
    const row = lookupStatsRow(primary, handle);
    if (!row) return;

    const stats = statsCache.get(key);
    if (!stats) {
      requestStats(handle);
      return;
    }
    renderStats(row, stats, key);
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.profileStats = {
    applyProfileStats,
    fetchProfileStats,
    parseLegacyProfileStats,
    getProfileHandle,
    findStatsRow,
    getStatEntries,
    syncStatRow,
  };
})();
