(() => {
  const hookMarker = Symbol.for('bx.passive.hook');
  if (window[hookMarker]) return;
  window[hookMarker] = true;

  const xhrUrls = new WeakMap();

  let collectUserMeta = true;
  window.addEventListener('bx:collect-user-meta', (event) => {
    collectUserMeta = event.detail;
  });

  function extractUserMeta(obj, out) {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      for (let i = 0; i < obj.length; i++) extractUserMeta(obj[i], out);
      return;
    }
    const profile = [obj.core, obj.legacy, obj].find(
      (p) =>
        typeof p?.screen_name === 'string' &&
        (typeof p.created_at === 'string' || typeof p.created_at_ms === 'number')
    );
    if (profile && !profile.full_text) {
      const ts =
        typeof profile.created_at_ms === 'number'
          ? profile.created_at_ms
          : Date.parse(profile.created_at);
      if (!Number.isNaN(ts)) {
        const relation = obj.relationship_perspectives || profile.relationship_perspectives || profile;
        const following =
          relation.following ?? obj.is_following ?? profile.is_following ?? profile.following;
        const followedBy =
          relation.followed_by ?? obj.is_followed_by ?? profile.followed_by;
        out[profile.screen_name.toLowerCase()] = {
          createdAt: ts,
          following: Boolean(following),
          followedBy: Boolean(followedBy),
        };
      }
    }
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      const v = obj[keys[i]];
      if (v && typeof v === 'object' && v !== profile) extractUserMeta(v, out);
    }
  }

  function extractVideos(obj, out, depth = 0, seen = new Set()) {
    if (!obj || typeof obj !== 'object' || depth > 24 || seen.has(obj)) return;
    seen.add(obj);
    const best = obj.video_info?.variants
      ?.filter((v) => v.content_type === 'video/mp4')
      .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
    if (best && obj.media_url_https) out[obj.media_url_https] = best.url;
    for (const v of Object.values(obj)) extractVideos(v, out, depth + 1, seen);
  }

  const RECOMMENDED = /recommend|magic_rec/;
  const COMMUNITY_NOTE = /birdwatch|community[_ -]?note/;

  function classifyNotificationEntry(item, notifications) {
    const element = String(item.clientEventInfo?.element || '').toLowerCase();
    const icon = String(notifications[item.content?.notification?.id]?.icon?.id || '').toLowerCase();
    if (element.includes('birdwatch') || icon.includes('birdwatch')) return 'note';
    if (element.includes('liked') || icon.includes('heart')) return 'like';
    if (element.includes('retweeted') || icon.includes('retweet')) return 'retweet';
    if (element.includes('followed_you') || icon.includes('person')) return 'follow';
    if (RECOMMENDED.test(`${element} ${icon}`)) return 'recommended';
    if (item.content?.tweet || /replied|mention|quoted/.test(element)) return 'reply';
    return 'other';
  }

  function getFiber(node) {
    if (!node || typeof node !== 'object') return null;
    const key = Object.keys(node).find((name) => name.startsWith('__reactFiber$'));
    return key ? node[key] : null;
  }

  function pushSignal(value, out) {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed) out.push(trimmed);
      return;
    }
    if (!value || typeof value !== 'object') return;
    if (typeof value.id === 'string') out.push(value.id);
    if (typeof value.icon === 'string') out.push(value.icon);
    if (typeof value.type === 'string') out.push(value.type);
  }

  function collectNotificationSignals(obj, out, depth, seen) {
    if (!obj || typeof obj !== 'object' || depth > 4 || seen.has(obj)) return;
    seen.add(obj);

    pushSignal(obj.icon, out);
    const content = obj.content;
    if (content && typeof content === 'object') {
      pushSignal(content.icon, out);
      pushSignal(content.notification?.icon, out);
    }
    if (obj.notification && typeof obj.notification === 'object') {
      pushSignal(obj.notification.icon, out);
    }
    if (obj.itemContent && typeof obj.itemContent === 'object') {
      pushSignal(obj.itemContent.icon, out);
      pushSignal(obj.itemContent.notification?.icon, out);
    }

    const element =
      obj.itemMetadata?.clientEventInfo?.element ??
      obj.itemMetadata?.client_event_info?.element ??
      obj.clientEventInfo?.element ??
      obj.client_event_info?.element ??
      content?.itemMetadata?.clientEventInfo?.element ??
      null;
    if (typeof element === 'string' && element) out.push(element);

    for (const message of [
      obj.message,
      obj.rich_message,
      obj.richMessage,
      obj.social_context,
      obj.socialContext,
    ]) {
      if (typeof message === 'string') out.push(message);
      else if (message && typeof message.text === 'string') out.push(message.text);
    }

    const nested = [
      obj.notification,
      obj.itemContent,
      obj.item,
      obj.entry,
      content?.notification,
      content?.item,
      content?.itemContent,
      content?.content,
      obj.data,
      obj.record,
    ];
    for (const next of nested) {
      if (next && typeof next === 'object' && next !== obj) {
        collectNotificationSignals(next, out, depth + 1, seen);
      }
    }
  }

  function readNotificationSignals(article) {
    let fiber = getFiber(article);
    if (!fiber && typeof article.closest === 'function') {
      const host = article.closest('[data-href]');
      if (host) fiber = getFiber(host);
    }
    const out = [];
    const seenProps = new Set();
    const seenObjects = new Set();
    let steps = 0;
    while (fiber && steps < 60) {
      steps += 1;
      const props = fiber.memoizedProps;
      if (props && typeof props === 'object' && !seenProps.has(props)) {
        seenProps.add(props);
        if (props.entry) collectNotificationSignals(props.entry, out, 0, seenObjects);
        if (props.notification) collectNotificationSignals(props.notification, out, 0, seenObjects);
        if (props.item) collectNotificationSignals(props.item, out, 0, seenObjects);
        if (props.itemContent) collectNotificationSignals(props.itemContent, out, 0, seenObjects);
        if (props.content) collectNotificationSignals(props.content, out, 0, seenObjects);
        if (props.data) collectNotificationSignals(props.data, out, 0, seenObjects);
        if (props.record) collectNotificationSignals(props.record, out, 0, seenObjects);
        if (props.client_event_info || props.clientEventInfo || props.icon) {
          collectNotificationSignals(props, out, 0, seenObjects);
        }
      }
      fiber = fiber.return;
    }
    return out;
  }

  function getNotificationArticles() {
    let primary = null;
    try {
      primary =
        typeof document.querySelector === 'function'
          ? document.querySelector('main') || document.querySelector('[data-testid="primaryColumn"]')
          : null;
    } catch {
      primary = null;
    }
    const scope = primary || document;
    let articles = [];
    try {
      articles = Array.from(scope.querySelectorAll('article[aria-labelledby]')).filter(
        (article) =>
          !(typeof article.closest === 'function' && article.closest('[role="article"]'))
      );
    } catch {
      articles = [];
    }
    if (articles.length === 0) {
      try {
        articles = Array.from(scope.querySelectorAll('article[data-testid="notification"]'));
      } catch {
        articles = [];
      }
    }
    return Array.from(new Set(articles));
  }

  // X's own notification type is only reachable through React props, which content scripts cannot see.
  window.addEventListener('bx:tag-notifs', () => {
    for (const article of getNotificationArticles()) {
      const type = readNotificationSignals(article).join(' ').toLowerCase();
      const recommended = RECOMMENDED.test(type);
      if (typeof article.toggleAttribute === 'function') {
        article.toggleAttribute('data-bx-notif-recommended', recommended);
      }
      if (typeof article.setAttribute === 'function') {
        if (COMMUNITY_NOTE.test(type)) article.setAttribute('data-bx-notif-community', '1');
        else article.removeAttribute?.('data-bx-notif-community');
      }
    }
  });

  function parseOthersCount(text) {
    const m = text.match(/(\d[\d,]*(?:\.\d+)?)\s*([KM万])?\s*(?:others?|人)/i);
    if (!m) return 0;
    const unit = { K: 1e3, M: 1e6, '万': 1e4 }[(m[2] || '').toUpperCase()] || 1;
    return Math.round(Number(m[1].replace(/,/g, '')) * unit);
  }

  function countPeople(item, notifications) {
    const notification = notifications[item.content?.notification?.id];
    if (!notification) return 1;
    if (String(item.clientEventInfo?.element || '').startsWith('user_')) return 1;
    const names = notification.message?.entities || [];
    let text = notification.message?.text || '';
    for (const e of [...names].sort((a, b) => b.fromIndex - a.fromIndex)) {
      text = `${text.slice(0, e.fromIndex)} ${text.slice(e.toIndex)}`;
    }
    const number = parseOthersCount(text);
    const users = notification.template?.aggregateUserActionsV1?.fromUsers?.length || 0;
    return Math.max(1, users, names.length + number);
  }

  function countUnreadNotifications(json) {
    const instructions = json?.timeline?.instructions || [];
    const notifications = json?.globalObjects?.notifications || {};
    // sortIndex is a 64-bit integer serialized as a decimal string. Converting
    // it with Number() loses precision above 2^53 and breaks unread detection.
    const parseSortIndex = (value) => {
      if (typeof value === 'string') {
        if (!/^\d+$/.test(value)) return null;
        try {
          return BigInt(value);
        } catch {
          return null;
        }
      }
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
        return BigInt(Math.trunc(value));
      }
      return null;
    };
    const readIndex = parseSortIndex(
      instructions.find((i) => i?.markEntriesUnreadGreaterThanSortIndex)
        ?.markEntriesUnreadGreaterThanSortIndex.sortIndex
    );
    if (readIndex === null || readIndex <= 0n) return null;
    const counts = {};
    for (const entry of instructions.flatMap((i) => i?.addEntries?.entries || [])) {
      const item = entry.content?.item;
      const entryIndex = parseSortIndex(entry.sortIndex);
      if (!item?.content || entryIndex === null || entryIndex <= readIndex) continue;
      const kind = classifyNotificationEntry(item, notifications);
      const hasPeople = kind === 'like' || kind === 'retweet' || kind === 'follow';
      counts[kind] = (counts[kind] || 0) + (hasPeople ? countPeople(item, notifications) : 1);
    }
    return counts;
  }

  const API_HEADERS = [
    'authorization',
    'x-csrf-token',
    'x-twitter-active-user',
    'x-twitter-auth-type',
    'x-twitter-client-language',
  ];
  let apiHeaders = null;

  function parseUrl(url) {
    try {
      return new URL(url, location.href);
    } catch {
      return null;
    }
  }

  function isOwnApiUrl(url) {
    const u = parseUrl(url);
    if (!u) return false;
    if (u.hostname === 'api.x.com' || u.hostname === 'api.twitter.com') return true;
    return (
      u.origin === location.origin &&
      (u.pathname.startsWith('/i/api/') || u.pathname.startsWith('/i/jfapi/'))
    );
  }

  function isSniffableUrl(url) {
    if (!isOwnApiUrl(url)) return false;
    const u = parseUrl(url);
    if (!u) return false;
    return (
      u.pathname.includes('/graphql/') ||
      u.pathname.startsWith('/i/api/graphql/') ||
      u.pathname.startsWith('/i/api/2/') ||
      u.pathname.includes('/account/multi/list.json')
    );
  }

  function headersToObject(headers) {
    const out = {};
    if (!headers) return out;
    try {
      if (typeof Headers !== 'undefined' && headers instanceof Headers) {
        headers.forEach((value, key) => {
          out[String(key).toLowerCase()] = String(value);
        });
      } else if (Array.isArray(headers)) {
        for (const pair of headers) {
          if (pair && pair.length >= 2) out[String(pair[0]).toLowerCase()] = String(pair[1]);
        }
      } else if (typeof headers.forEach === 'function') {
        headers.forEach((value, key) => {
          out[String(key).toLowerCase()] = String(value);
        });
      } else if (typeof headers === 'object') {
        for (const [key, value] of Object.entries(headers)) {
          out[String(key).toLowerCase()] = String(value);
        }
      }
    } catch {}
    return out;
  }

  function captureApiHeaders(headers, url) {
    if (!isOwnApiUrl(url)) return;
    const parsed = headersToObject(headers);
    const next = { ...(apiHeaders || {}) };
    for (const key of API_HEADERS) {
      if (parsed[key]) next[key] = parsed[key];
    }
    if (next.authorization && next['x-csrf-token']) {
      if (!next['x-twitter-active-user']) next['x-twitter-active-user'] = 'yes';
      if (!next['x-twitter-auth-type']) next['x-twitter-auth-type'] = 'OAuth2Session';
      apiHeaders = next;
    }
  }

  window.addEventListener('bx:request-notif-counts', async (event) => {
    const badge = Number(event?.detail?.badge) || 0;
    for (let i = 0; i < 40 && !apiHeaders; i++) await new Promise((r) => setTimeout(r, 250));
    if (!apiHeaders) {
      if (badge > 0) {
        window.dispatchEvent(new CustomEvent('bx:notif-counts', { detail: { other: badge } }));
      }
      return;
    }
    try {
      const res = await origFetch.call(
        window,
        '/i/api/2/notifications/all.json?count=40&include_tweet_replies=1',
        { headers: apiHeaders, credentials: 'include' }
      );
      if (res.ok) {
        const counts = countUnreadNotifications(await res.json());
        if (counts) {
          window.dispatchEvent(new CustomEvent('bx:notif-counts', { detail: counts }));
          return;
        }
      }
    } catch {}
    if (badge > 0) {
      window.dispatchEvent(new CustomEvent('bx:notif-counts', { detail: { other: badge } }));
    }
  });

  function sniffJsonResponse(url, text) {
    if (!text || text.length < 20) return;
    if (url.includes('/account/multi/list.json')) {
      try {
        const json = JSON.parse(text);
        if (json && Array.isArray(json.users)) {
          const list = json.users
            .filter((u) => u && u.screen_name)
            .map((u) => ({
              userId: String(u.user_id || u.id_str || u.id || ''),
              name: u.name || u.screen_name,
              handle: u.screen_name,
              avatar: u.avatar_image_url || '',
            }));
          if (list.length > 0) {
            window.dispatchEvent(new CustomEvent('bx:accounts', { detail: list }));
          }
        }
      } catch {}
      return;
    }
    if (isSniffableUrl(url) && (url.includes('/graphql/') || url.includes('/i/api/2/'))) {
      const wantsUserMeta = collectUserMeta && text.includes('created_at');
      const hasVideo = text.includes('"video_info"');
      if (!wantsUserMeta && !hasVideo) return;
      try {
        const json = JSON.parse(text);
        if (hasVideo) {
          const videos = {};
          extractVideos(json, videos);
          if (Object.keys(videos).length > 0) {
            window.dispatchEvent(new CustomEvent('bx:videos', { detail: videos }));
          }
        }
        if (!wantsUserMeta) return;
        const out = {};
        extractUserMeta(json, out);
        if (Object.keys(out).length > 0) {
          window.dispatchEvent(new CustomEvent('bx:user-meta', { detail: out }));
        }
      } catch {}
    }
  }

  const origFetch = window.fetch;
  window.fetch = function (...args) {
    const req = args[0];
    const init = args[1] || {};
    const url =
      typeof req === 'string'
        ? req
        : req?.url || (typeof Request !== 'undefined' && req instanceof Request ? req.url : String(req || ''));
    const requestHeaders =
      init.headers ||
      (typeof Request !== 'undefined' && req instanceof Request ? req.headers : null);
    captureApiHeaders(requestHeaders, url);
    const p = origFetch.apply(this, args);
    if (isSniffableUrl(url)) {
      p.then((res) => {
        try {
          res
            .clone()
            .text()
            .then((text) => sniffJsonResponse(url, text))
            .catch(() => {});
        } catch {}
      }).catch(() => {});
    }
    return p;
  };

  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  const origSetHeader = XMLHttpRequest.prototype.setRequestHeader;
  const xhrHeaders = new WeakMap();

  XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
    const key = String(name).toLowerCase();
    if (API_HEADERS.includes(key) && isOwnApiUrl(xhrUrls.get(this) || '')) {
      const headers = { ...xhrHeaders.get(this), [key]: value };
      xhrHeaders.set(this, headers);
      captureApiHeaders(headers, xhrUrls.get(this) || '');
    }
    return origSetHeader.apply(this, arguments);
  };

  XMLHttpRequest.prototype.open = function (method, url) {
    xhrUrls.set(this, String(url || ''));
    xhrHeaders.delete(this);
    return origOpen.apply(this, arguments);
  };

  XMLHttpRequest.prototype.send = function () {
    const url = xhrUrls.get(this) || '';
    if (isSniffableUrl(url)) {
      this.addEventListener('load', function () {
        try {
          if (this.responseType === '' || this.responseType === 'text') {
            sniffJsonResponse(url, this.responseText);
          }
        } catch {}
      }, { once: true });
    }
    return origSend.apply(this, arguments);
  };
})();
