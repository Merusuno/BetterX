(() => {
  const hookMarker = Symbol.for('bx.passive.hook');
  if (window[hookMarker]) return;
  window[hookMarker] = true;

  const xhrUrls = new WeakMap();

  function extractUserMeta(obj, out, depth) {
    if (!obj || typeof obj !== 'object' || depth > 18) return;
    if (Array.isArray(obj)) {
      for (let i = 0; i < obj.length; i++) extractUserMeta(obj[i], out, depth + 1);
      return;
    }
    const legacy = obj.legacy;
    if (
      legacy &&
      typeof legacy === 'object' &&
      typeof legacy.screen_name === 'string' &&
      typeof legacy.created_at === 'string'
    ) {
      const ts = Date.parse(legacy.created_at);
      if (!Number.isNaN(ts)) {
        out[legacy.screen_name.toLowerCase()] = {
          createdAt: ts,
          following: Boolean(legacy.following),
          followedBy: Boolean(legacy.followed_by),
        };
      }
    } else if (
      typeof obj.screen_name === 'string' &&
      typeof obj.created_at === 'string' &&
      !obj.full_text
    ) {
      const ts = Date.parse(obj.created_at);
      if (!Number.isNaN(ts)) {
        out[obj.screen_name.toLowerCase()] = {
          createdAt: ts,
          following: Boolean(obj.following),
          followedBy: Boolean(obj.followed_by),
        };
      }
    }
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      const v = obj[keys[i]];
      if (v && typeof v === 'object') extractUserMeta(v, out, depth + 1);
    }
  }

  function classifyNotificationEntry(item, notifications) {
    const element = String(item.clientEventInfo?.element || '').toLowerCase();
    const icon = String(notifications[item.content?.notification?.id]?.icon?.id || '').toLowerCase();
    if (element.includes('birdwatch') || icon.includes('birdwatch')) return 'note';
    if (element.includes('liked') || icon.includes('heart')) return 'like';
    if (element.includes('retweeted') || icon.includes('retweet')) return 'retweet';
    if (element.includes('followed_you') || icon.includes('person')) return 'follow';
    if (/recommend|magic_rec/.test(`${element} ${icon}`)) return 'recommended';
    if (item.content?.tweet || /replied|mention|quoted/.test(element)) return 'reply';
    return 'other';
  }

  function countUnreadNotifications(json) {
    const instructions = json?.timeline?.instructions || [];
    const notifications = json?.globalObjects?.notifications || {};
    const readIndex = Number(
      instructions.find((i) => i?.markEntriesUnreadGreaterThanSortIndex)
        ?.markEntriesUnreadGreaterThanSortIndex.sortIndex
    );
    if (!readIndex) return null;
    const counts = {};
    for (const entry of instructions.flatMap((i) => i?.addEntries?.entries || [])) {
      const item = entry.content?.item;
      if (!item?.content || Number(entry.sortIndex) <= readIndex) continue;
      const kind = classifyNotificationEntry(item, notifications);
      counts[kind] = (counts[kind] || 0) + 1;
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

  function isOwnApiUrl(url) {
    try {
      const u = new URL(url, location.href);
      return u.origin === location.origin && u.pathname.startsWith('/i/api/');
    } catch {
      return false;
    }
  }

  window.addEventListener('bx:request-notif-counts', async () => {
    for (let i = 0; i < 40 && !apiHeaders; i++) await new Promise((r) => setTimeout(r, 250));
    if (!apiHeaders) return;
    try {
      const res = await origFetch.call(
        window,
        '/i/api/2/notifications/all.json?count=40&include_tweet_replies=1',
        { headers: apiHeaders, credentials: 'include' }
      );
      if (!res.ok) return;
      const counts = countUnreadNotifications(await res.json());
      if (counts) window.dispatchEvent(new CustomEvent('bx:notif-counts', { detail: counts }));
    } catch {}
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
    if (url.includes('/i/api/graphql/') || url.includes('/i/api/2/')) {
      if (!text.includes('created_at')) return;
      try {
        const out = {};
        extractUserMeta(JSON.parse(text), out, 0);
        if (Object.keys(out).length > 0) {
          window.dispatchEvent(new CustomEvent('bx:user-meta', { detail: out }));
        }
      } catch {}
    }
  }

  const origFetch = window.fetch;
  window.fetch = function (...args) {
    const req = args[0];
    const url = typeof req === 'string' ? req : req?.url || '';
    const p = origFetch.apply(this, args);
    if (
      url.includes('/i/api/graphql/') ||
      url.includes('/i/api/2/') ||
      url.includes('/account/multi/list.json')
    ) {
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
      if (headers.authorization && headers['x-csrf-token']) apiHeaders = headers;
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
    if (
      url.includes('/i/api/graphql/') ||
      url.includes('/i/api/2/') ||
      url.includes('/account/multi/list.json')
    ) {
      this.addEventListener('load', function () {
        try {
          if (this.responseType === '' || this.responseType === 'text') {
            sniffJsonResponse(url, this.responseText);
          }
        } catch {}
      });
    }
    return origSend.apply(this, arguments);
  };
})();
