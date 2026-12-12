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

  function extractNotificationBreakdown(json) {
    const notifications = json?.globalObjects?.notifications;
    if (!notifications || typeof notifications !== 'object') return;
    const instructions = json?.timeline?.instructions || [];
    let unreadIndex = null;
    for (const inst of instructions) {
      if (inst?.markEntriesUnreadGreaterThanSortIndex?.sortIndex) {
        unreadIndex = String(inst.markEntriesUnreadGreaterThanSortIndex.sortIndex);
      }
    }
    const counts = { like: 0, retweet: 0, reply: 0, follow: 0 };
    for (const n of Object.values(notifications)) {
      if (!n || typeof n !== 'object') continue;
      if (unreadIndex && n.timestampMs && String(n.timestampMs) <= unreadIndex) continue;
      const iconId = String(n.icon?.id || '').toLowerCase();
      if (iconId.includes('heart') || iconId.includes('like')) counts.like++;
      else if (iconId.includes('retweet')) counts.retweet++;
      else if (iconId.includes('reply') || iconId.includes('mention')) counts.reply++;
      else if (iconId.includes('person') || iconId.includes('follow')) counts.follow++;
    }
    const total = counts.like + counts.retweet + counts.reply + counts.follow;
    if (total > 0) {
      window.dispatchEvent(new CustomEvent('bx:notif-counts', { detail: counts }));
    }
  }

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
    if (url.includes('/notifications/all.json') || url.includes('NotificationsTimeline')) {
      try {
        extractNotificationBreakdown(JSON.parse(text));
      } catch {}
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

  XMLHttpRequest.prototype.open = function (method, url) {
    xhrUrls.set(this, typeof url === 'string' ? url : '');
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
