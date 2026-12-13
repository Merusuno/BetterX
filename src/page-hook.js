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
    const profile = [obj.core, obj.legacy, obj].find(
      (p) => typeof p?.screen_name === 'string' && typeof p.created_at === 'string'
    );
    if (profile && !profile.full_text) {
      const ts = Date.parse(profile.created_at);
      if (!Number.isNaN(ts)) {
        const relation = obj.relationship_perspectives || profile;
        out[profile.screen_name.toLowerCase()] = {
          createdAt: ts,
          following: Boolean(relation.following),
          followedBy: Boolean(relation.followed_by),
        };
      }
    }
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      const v = obj[keys[i]];
      if (v && typeof v === 'object' && v !== profile) extractUserMeta(v, out, depth + 1);
    }
  }

  function extractVideos(obj, out) {
    if (!obj || typeof obj !== 'object') return;
    const best = obj.video_info?.variants
      ?.filter((v) => v.content_type === 'video/mp4')
      .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
    if (best && obj.media_url_https) out[obj.media_url_https] = best.url;
    for (const v of Object.values(obj)) extractVideos(v, out);
  }

  const RECOMMENDED = /recommend|magic_rec/;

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

  // X's own notification type is only reachable through React props, which content scripts cannot see.
  window.addEventListener('bx:tag-notifs', () => {
    for (const article of document.querySelectorAll('article[data-testid="notification"]')) {
      let fiber = article[Object.keys(article).find((key) => key.startsWith('__reactFiber$'))];
      while (fiber && !fiber.memoizedProps?.entry) fiber = fiber.return;
      const entry = fiber?.memoizedProps.entry;
      const type = `${entry?.itemMetadata?.clientEventInfo?.element} ${entry?.content?.icon}`;
      article.toggleAttribute('data-bx-notif-recommended', RECOMMENDED.test(type.toLowerCase()));
    }
  });

  function parseCount(text) {
    const m = text.match(/(\d[\d,]*(?:\.\d+)?)\s*([KM万])?/i);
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
    const number = parseCount(text);
    const users = notification.template?.aggregateUserActionsV1?.fromUsers?.length || 0;
    return Math.max(1, users, names.length + number);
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
      const wantsUserMeta = text.includes('created_at');
      const hasVideo = text.includes('"video_info"');
      if (!wantsUserMeta && !hasVideo) return;
      try {
        const json = JSON.parse(text);
        if (hasVideo) {
          const videos = {};
          extractVideos(json, videos);
          window.dispatchEvent(new CustomEvent('bx:videos', { detail: videos }));
        }
        if (!wantsUserMeta) return;
        const out = {};
        extractUserMeta(json, out, 0);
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
