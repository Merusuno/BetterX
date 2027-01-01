(() => {
  const st = window.__BetterXState;
  const PROFILE_QUERY_ID = 'gFItwaarqCVk6mXBeVywRA';
  const X_BEARER =
    'AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA';
  const lookupAttempts = new Map();
  const lookupQueue = [];
  let lookupRunning = false;
  let ownHandle = '';
  const MAX_USER_META_ENTRIES = 3000;
  const MAX_LOOKUP_ATTEMPTS = 2000;

  function trimMap(map, max) {
    while (map.size > max) {
      const oldest = map.keys().next().value;
      map.delete(oldest);
    }
  }

  function getCookie(name) {
    try {
      for (const part of document.cookie.split(';')) {
        const i = part.indexOf('=');
        if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1));
      }
    } catch {}
    return '';
  }

  async function fetchProfileMeta(handle) {
    const variables = {
      screenName: handle,
      withIdentity: true,
      __relay_internal__pv__xclientsfeaturesappviewercansendmoneyrelayprovider: false,
      __relay_internal__pv__xclientsfeaturesappviewerisloggedinrelayprovider: true,
    };
    const headers = {
      authorization: `Bearer ${X_BEARER}`,
      'x-twitter-active-user': 'yes',
      'x-twitter-auth-type': 'OAuth2Session',
      'x-twitter-client-language': (document.documentElement.lang || 'en').split('-')[0],
    };
    const csrf = getCookie('ct0');
    if (csrf) headers['x-csrf-token'] = csrf;
    const qs = `variables=${encodeURIComponent(JSON.stringify(variables))}`;
    const urls = [
      `${location.origin}/i/api/graphql/${PROFILE_QUERY_ID}/UserByScreenName?${qs}`,
      `https://api.x.com/graphql/${PROFILE_QUERY_ID}/UserByScreenName?${qs}`,
    ];
    for (const url of urls) {
      try {
        const res = await fetch(url, { headers, credentials: 'include' });
        if (!res.ok) continue;
        const json = await res.json();
        const primary = json?.data?.user_result_by_screen_name?.result;
        const secondary = json?.data?.user?.result;
        const profile = [
          primary?.core,
          primary?.legacy,
          primary,
          secondary?.core,
          secondary?.legacy,
          secondary,
        ].find(
          (p) =>
            p &&
            (typeof p.created_at_ms === 'number' || typeof p.created_at === 'string')
        );
        if (!profile) continue;
        const createdAt =
          typeof profile.created_at_ms === 'number'
            ? profile.created_at_ms
            : Date.parse(profile.created_at || '');
        if (typeof createdAt !== 'number' || Number.isNaN(createdAt)) continue;
        const result =
          primary && [primary.core, primary.legacy, primary].includes(profile)
            ? primary
            : secondary || primary;
        const relation =
          result?.relationship_perspectives || profile.relationship_perspectives || {};
        return {
          createdAt,
          following: Boolean(
            relation.following ??
              result?.is_following ??
              profile.is_following ??
              profile.following
          ),
          followedBy: Boolean(
            relation.followed_by ?? result?.followed_by ?? profile.followed_by
          ),
        };
      } catch {}
    }
    return null;
  }

  async function processLookupQueue() {
    if (lookupRunning) return;
    lookupRunning = true;
    try {
      while (lookupQueue.length > 0) {
        if (!(st.state.settings.newAccountDimDays > 0)) {
          lookupQueue.length = 0;
          break;
        }
        const handle = lookupQueue.shift();
        await new Promise((r) => setTimeout(r, 180));
        const meta = await fetchProfileMeta(handle);
        if (meta) {
          st.state.userMetaMap.set(handle, meta);
          trimMap(st.state.userMetaMap, MAX_USER_META_ENTRIES);
          lookupAttempts.set(handle, { at: Date.now(), ok: true });
          trimMap(lookupAttempts, MAX_LOOKUP_ATTEMPTS);
          applyNewAccountDimming();
        } else {
          const prev = lookupAttempts.get(handle);
          lookupAttempts.set(handle, { at: prev?.at || Date.now(), ok: false });
          trimMap(lookupAttempts, MAX_LOOKUP_ATTEMPTS);
        }
      }
    } finally {
      lookupRunning = false;
    }
  }

  function scheduleLookup(handle) {
    if (!handle || handle === ownHandle) return;
    if (st.state.userMetaMap.has(handle)) return;
    const prev = lookupAttempts.get(handle);
    if (prev && (prev.ok || Date.now() - prev.at < 60000)) return;
    lookupAttempts.set(handle, { at: Date.now(), ok: false });
    trimMap(lookupAttempts, MAX_LOOKUP_ATTEMPTS);
    if (!lookupQueue.includes(handle)) lookupQueue.push(handle);
    processLookupQueue();
  }

  function parseKeywords(raw) {
    if (!raw || typeof raw !== 'string') return [];
    return raw
      .split(/[,、\n]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
  }

  function getTweetElements() {
    const helper = window.__BetterXD?.getTweetArticles;
    if (helper) return Array.from(helper() || []);
    return Array.from(document.querySelectorAll('article[data-testid="tweet"]'));
  }

  function getHandle(tweet) {
    const helper = window.__BetterXD?.getTweetAuthorHandle;
    if (helper) {
      const fromHelper = helper(tweet);
      if (fromHelper) return fromHelper.toLowerCase();
    }
    const userNameEl = tweet.querySelector('[data-testid="User-Name"]');
    if (!userNameEl) return null;
    for (const a of userNameEl.querySelectorAll('a[href^="/"]')) {
      const m = (a.getAttribute('href') || '').match(/^\/([A-Za-z0-9_]+)\/?$/);
      if (m) return m[1].toLowerCase();
    }
    const m = (userNameEl.innerText || '').match(/@([A-Za-z0-9_]+)/);
    return m ? m[1].toLowerCase() : null;
  }

  function getAuthorElement(tweet) {
    return window.__BetterXD?.getTweetAuthorElement?.(tweet) || tweet.querySelector('[data-testid="User-Name"]');
  }

  function getTextElement(tweet) {
    return window.__BetterXD?.getTweetTextElement?.(tweet) || tweet.querySelector('[data-testid="tweetText"]');
  }

  function getAttributeTargets(tweet) {
    // New X: outer [role="article"][data-href] wraps <article role="none">.
    // CSS keys off the outer article/data-href and the timeline cell.
    const targets = new Set([tweet]);
    const cell = window.__BetterXD?.getTweetCell?.(tweet);
    if (cell) targets.add(cell);
    return Array.from(targets);
  }

  function clearNewAccountAttributes(tweet) {
    for (const target of getAttributeTargets(tweet)) {
      if (target.hasAttribute('data-bx-new-account')) {
        target.removeAttribute('data-bx-new-account');
      }
    }
  }

  function applyNewAccountDimming() {
    const s = st.state.settings;
    const days = s.newAccountDimDays || 0;
    const action = s.newAccountAction === 'hide' ? 'hide' : 'dim';
    const keywords = parseKeywords(s.newAccountKeywords);
    const tweets = getTweetElements();

    if (days <= 0) {
      for (const tw of document.querySelectorAll('[data-bx-new-account]')) {
        tw.removeAttribute('data-bx-new-account');
      }
      return;
    }

    const thresholdMs = days * 86400000;
    const now = Date.now();
    ownHandle = (st.getUsername?.() || window.__BetterXD?.getUsername?.() || '')?.toLowerCase();

    for (const tw of tweets) {
      const userNameEl = getAuthorElement(tw);
      if (!userNameEl) {
        clearNewAccountAttributes(tw);
        continue;
      }
      const handle = getHandle(tw);
      if (!handle) {
        clearNewAccountAttributes(tw);
        continue;
      }
      const meta = st.state.userMetaMap.get(handle);
      if (!meta || typeof meta.createdAt !== 'number') {
        clearNewAccountAttributes(tw);
        scheduleLookup(handle);
        continue;
      }

      let shouldFlag = handle !== ownHandle && now - meta.createdAt < thresholdMs;

      if (shouldFlag && s.newAccountExcludeFollowing && meta.following) shouldFlag = false;
      if (shouldFlag && s.newAccountExcludeFollowers && meta.followedBy) shouldFlag = false;

      if (shouldFlag && keywords.length > 0) {
        const tweetText = (getTextElement(tw)?.innerText || '').toLowerCase();
        const nameText = (userNameEl.innerText || '').toLowerCase();
        const combined = `${tweetText} ${nameText} @${handle}`;
        if (keywords.some((kw) => combined.includes(kw))) {
          shouldFlag = false;
        }
      }

      for (const target of getAttributeTargets(tw)) {
        if (shouldFlag) {
          if (target.getAttribute('data-bx-new-account') !== action) {
            target.setAttribute('data-bx-new-account', action);
          }
        } else if (target.hasAttribute('data-bx-new-account')) {
          target.removeAttribute('data-bx-new-account');
        }
      }
    }
  }

  window.addEventListener('bx:user-meta', (event) => {
    const map = event.detail;
    if (!map || typeof map !== 'object') return;
    for (const [handle, meta] of Object.entries(map)) {
      if (meta && typeof meta.createdAt === 'number' && !Number.isNaN(meta.createdAt)) {
        st.state.userMetaMap.set(handle.toLowerCase(), meta);
        trimMap(st.state.userMetaMap, MAX_USER_META_ENTRIES);
      }
    }
    if (st.state.settings.newAccountDimDays > 0) applyNewAccountDimming();
  });

  st.onStateChange(() => {
    const enabled = st.state.settings.newAccountDimDays > 0;
    window.dispatchEvent(new CustomEvent('bx:collect-user-meta', { detail: enabled }));
  });

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.newAccountDim = {
    applyNewAccountDimming,
    fetchProfileMeta,
  };
})();
