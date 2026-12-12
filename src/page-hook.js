(() => {
  if (window.__bxPageHookInstalled) return;
  window.__bxPageHookInstalled = true;

  let capturedAuthHeader = '';
  let tempAccountState = null;

  function getCookie(name) {
    const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
    return m ? decodeURIComponent(m[1]) : '';
  }

  function extractUserCreatedDates(obj, out, depth) {
    if (!obj || typeof obj !== 'object' || depth > 18) return;
    if (Array.isArray(obj)) {
      for (let i = 0; i < obj.length; i++) {
        extractUserCreatedDates(obj[i], out, depth + 1);
      }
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
        out[legacy.screen_name.toLowerCase()] = ts;
      }
    } else if (
      typeof obj.screen_name === 'string' &&
      typeof obj.created_at === 'string' &&
      !obj.full_text
    ) {
      const ts = Date.parse(obj.created_at);
      if (!Number.isNaN(ts)) {
        out[obj.screen_name.toLowerCase()] = ts;
      }
    }
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const v = obj[k];
      if (v && typeof v === 'object') {
        extractUserCreatedDates(v, out, depth + 1);
      }
    }
  }

  function emitUserDatesFromJson(json) {
    const out = {};
    extractUserCreatedDates(json, out, 0);
    if (Object.keys(out).length > 0) {
      window.dispatchEvent(new CustomEvent('bx:user-dates', { detail: out }));
    }
  }

  function emitAccountsFromMultiList(json) {
    if (!json || !Array.isArray(json.users)) return;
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

  function sniffJsonResponse(url, text) {
    if (!text || text.length < 20) return;
    if (url.includes('/account/multi/list.json')) {
      try {
        emitAccountsFromMultiList(JSON.parse(text));
      } catch {}
      return;
    }
    if (url.includes('/i/api/graphql/') || url.includes('/i/api/2/')) {
      if (!text.includes('created_at')) return;
      try {
        emitUserDatesFromJson(JSON.parse(text));
      } catch {}
    }
  }

  const origFetch = window.fetch.bind(window);

  async function switchMultiAccount(userId) {
    const ct0 = getCookie('ct0');
    const headers = {
      'content-type': 'application/x-www-form-urlencoded',
      'x-csrf-token': ct0,
      'x-twitter-active-user': 'yes',
      'x-twitter-auth-type': 'OAuth2Session',
    };
    if (capturedAuthHeader) headers.authorization = capturedAuthHeader;
    const res = await origFetch('/i/api/1.1/account/multi/switch.json', {
      method: 'POST',
      credentials: 'include',
      headers,
      body: `user_id=${encodeURIComponent(userId)}`,
    });
    return res.ok;
  }

  async function fetchMultiAccounts() {
    if (!capturedAuthHeader) return;
    try {
      const ct0 = getCookie('ct0');
      const res = await origFetch('/i/api/1.1/account/multi/list.json', {
        credentials: 'include',
        headers: {
          authorization: capturedAuthHeader,
          'x-csrf-token': ct0,
          'x-twitter-active-user': 'yes',
          'x-twitter-auth-type': 'OAuth2Session',
        },
      });
      if (res.ok) {
        emitAccountsFromMultiList(await res.json());
      }
    } catch {}
  }

  window.addEventListener('bx:set-temp-account', (e) => {
    tempAccountState = e.detail || null;
  });

  window.addEventListener('bx:request-accounts', () => {
    fetchMultiAccounts();
  });

  function captureAuthFromHeaders(headers) {
    if (!headers) return;
    if (headers instanceof Headers) {
      const val = headers.get('authorization');
      if (val) capturedAuthHeader = val;
    } else if (Array.isArray(headers)) {
      for (const pair of headers) {
        if (String(pair[0]).toLowerCase() === 'authorization' && pair[1]) {
          capturedAuthHeader = String(pair[1]);
        }
      }
    } else if (typeof headers === 'object') {
      for (const k of Object.keys(headers)) {
        if (k.toLowerCase() === 'authorization' && headers[k]) {
          capturedAuthHeader = String(headers[k]);
        }
      }
    }
  }

  function cloneHeadersWithFreshCsrf(rawHeaders) {
    const freshCt0 = getCookie('ct0');
    const h = new Headers(rawHeaders || {});
    if (freshCt0) h.set('x-csrf-token', freshCt0);
    if (capturedAuthHeader && !h.has('authorization')) {
      h.set('authorization', capturedAuthHeader);
    }
    return h;
  }

  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : input?.url || '';
    captureAuthFromHeaders(init?.headers || input?.headers);

    const isCreateTweet = url.includes('/CreateTweet');
    if (
      isCreateTweet &&
      tempAccountState &&
      tempAccountState.targetUserId &&
      tempAccountState.originalUserId &&
      tempAccountState.targetUserId !== tempAccountState.originalUserId
    ) {
      const { targetUserId, originalUserId } = tempAccountState;
      let switched = false;
      try {
        switched = await switchMultiAccount(targetUserId);
        const nextInit = { ...(init || {}), headers: cloneHeadersWithFreshCsrf(init?.headers || input?.headers) };
        const resp = await origFetch(input, nextInit);
        return resp;
      } finally {
        if (switched) {
          try {
            await switchMultiAccount(originalUserId);
          } catch {}
        }
        tempAccountState = null;
        window.dispatchEvent(new CustomEvent('bx:temp-account-cleared'));
      }
    }

    const response = await origFetch(input, init);
    if (
      url.includes('/i/api/graphql/') ||
      url.includes('/i/api/2/') ||
      url.includes('/account/multi/list.json')
    ) {
      try {
        response
          .clone()
          .text()
          .then((text) => sniffJsonResponse(url, text))
          .catch(() => {});
      } catch {}
    }
    return response;
  };

  const origOpen = XMLHttpRequest.prototype.open;
  const origSetHeader = XMLHttpRequest.prototype.setRequestHeader;
  const origSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function (method, url) {
    this.__bxMethod = method;
    this.__bxUrl = typeof url === 'string' ? url : '';
    this.__bxHeaders = {};
    return origOpen.apply(this, arguments);
  };

  XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
    if (name && typeof name === 'string') {
      this.__bxHeaders = this.__bxHeaders || {};
      this.__bxHeaders[name] = value;
      if (name.toLowerCase() === 'authorization' && value) {
        capturedAuthHeader = value;
      }
    }
    return origSetHeader.apply(this, arguments);
  };

  XMLHttpRequest.prototype.send = function (body) {
    const url = this.__bxUrl || '';
    const isCreateTweet = url.includes('/CreateTweet');

    if (
      isCreateTweet &&
      tempAccountState &&
      tempAccountState.targetUserId &&
      tempAccountState.originalUserId &&
      tempAccountState.targetUserId !== tempAccountState.originalUserId
    ) {
      const xhr = this;
      const { targetUserId, originalUserId } = tempAccountState;
      const savedHeaders = { ...(xhr.__bxHeaders || {}) };

      switchMultiAccount(targetUserId)
        .then((switched) => {
          const freshCt0 = getCookie('ct0');
          origOpen.call(xhr, xhr.__bxMethod || 'POST', url, true);
          for (const [k, v] of Object.entries(savedHeaders)) {
            if (k.toLowerCase() === 'x-csrf-token' && freshCt0) {
              origSetHeader.call(xhr, k, freshCt0);
            } else {
              origSetHeader.call(xhr, k, v);
            }
          }
          const restore = () => {
            if (switched) {
              switchMultiAccount(originalUserId).catch(() => {});
            }
            tempAccountState = null;
            window.dispatchEvent(new CustomEvent('bx:temp-account-cleared'));
          };
          xhr.addEventListener('loadend', restore, { once: true });
          origSend.call(xhr, body);
        })
        .catch(() => {
          tempAccountState = null;
          window.dispatchEvent(new CustomEvent('bx:temp-account-cleared'));
          origSend.call(xhr, body);
        });
      return;
    }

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
