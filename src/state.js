(() => {
  const cfg = window.__BetterXConfig;

  const state = {
    settings: cfg.createDefaultSettings(),
    discoveryByAccount: {},
    cachedAccounts: [],
    cachedHomeTabs: [],
    userMetaMap: new Map(),
    activeView: null,
    listeners: new Set(),
  };

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function waitFor(fn, timeout = 4000) {
    const end = Date.now() + timeout;
    for (;;) {
      const found = fn();
      if (found) return found;
      if (Date.now() > end) return null;
      await sleep(60);
    }
  }

  function isSettingsPage() {
    return (
      location.pathname === '/settings' ||
      location.pathname.startsWith('/settings/') ||
      location.pathname === '/i/verified/settings' ||
      location.pathname.startsWith('/i/verified/settings/')
    );
  }

  function getPageKind() {
    if (isSettingsPage()) return 'settings';
    if (/^\/compose\/articles(\/|$)/.test(location.pathname)) return 'articles';
    if (/^\/(i\/chat|messages)(\/|$)/.test(location.pathname)) return 'multi';
    const main = window.__BetterXD?.getPrimaryColumn() || document.querySelector('main[role="main"]');
    if (
      main &&
      main.querySelectorAll(':scope > section, :scope > div > section').length >= 2 &&
      !main.querySelector('[role="tablist"]')
    ) {
      return 'multi';
    }
    return 'other';
  }

  function syncPageKind() {
    const root = document.documentElement;
    const kind = getPageKind();
    if (root && root.getAttribute('data-bx-page') !== kind) root.setAttribute('data-bx-page', kind);
  }

  function getUsername() {
    const viaDom = window.__BetterXD?.getUsername?.();
    if (viaDom) return viaDom;
    const profileLink = document.querySelector('a[data-testid="AppTabBar_Profile_Link"]');
    const href = profileLink?.getAttribute('href') || '';
    const match = href.match(/^\/([^/?#]+)/);
    return match ? match[1] : null;
  }

  function resolveHref(item) {
    if (!item.href) return '#';
    if (item.href.includes('{username}')) {
      const user = getUsername();
      if (!user) return '/home';
      return item.href.replace('{username}', user);
    }
    return item.href;
  }

  function spaNavigate(href) {
    if (!href || !href.startsWith('/')) return;
    if (location.pathname + location.search === href) return;
    history.pushState({}, '', href);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  function syncTheme() {
    if (!document.body || !document.documentElement) return;
    const bg = getComputedStyle(document.body).backgroundColor;
    let theme = 'lights-out';
    if (bg === 'rgb(255, 255, 255)') theme = 'light';
    else if (bg === 'rgb(21, 32, 43)') theme = 'dim';
    if (document.documentElement.getAttribute('data-bx-theme') !== theme) {
      document.documentElement.setAttribute('data-bx-theme', theme);
    }
  }

  function applyRootAttributes() {
    const root = document.documentElement;
    if (!root) return;
    const s = state.settings;

    syncPageKind();
    const isEmbedded = root.hasAttribute('data-bx-embedded');
    root.setAttribute('data-bx-right-mode', isEmbedded ? 'default' : s.rightHiddenMode);

    const preHideKeys = ['follow', 'calls', 'grok', 'money', 'history', 'premium'];
    const sidebarSet = new Set(s.sidebarOrder);
    for (const id of preHideKeys) {
      const attr = `data-bx-nav-hide-${id}`;
      const shouldHide = Boolean(s.hiddenNav[id]) || !sidebarSet.has(id);
      if (shouldHide) root.setAttribute(attr, '1');
      else root.removeAttribute(attr);
    }

    for (const item of cfg.RIGHT_ITEMS) {
      if (s.right[item.key]) root.setAttribute(item.attr, '1');
      else root.removeAttribute(item.attr);
    }

    for (const item of cfg.PROFILE_ITEMS) {
      if (s.profile[item.key]) root.setAttribute(item.attr, '1');
      else root.removeAttribute(item.attr);
    }
  }

  function notifyChange() {
    for (const fn of state.listeners) fn();
  }

  function onStateChange(fn) {
    state.listeners.add(fn);
  }

  let saveTimer = null;
  function saveSettings(next) {
    state.settings = cfg.normalizeSettings(next);
    applyRootAttributes();
    notifyChange();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSettings, 500);
  }

  function flushSettings() {
    if (!saveTimer) return;
    clearTimeout(saveTimer);
    saveTimer = null;
    if (typeof chrome === 'undefined' || !chrome.storage?.sync) return;
    chrome.storage.sync
      .set({ [cfg.STORAGE_KEY]: state.settings })
      .catch(() => showToast(cfg.t('saveFailedToast'), 5000));
  }

  window.addEventListener('pagehide', flushSettings);

  function getAccountDiscovery() {
    const user = getUsername() || '__default__';
    if (!state.discoveryByAccount[user]) {
      state.discoveryByAccount[user] = {
        sidebarIds: [],
        moreIds: [],
        labels: {},
        icons: {},
      };
    }
    if (!state.discoveryByAccount[user].icons) state.discoveryByAccount[user].icons = {};
    return state.discoveryByAccount[user];
  }

  function persistDiscovery() {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.set({ [cfg.DISCOVERY_KEY]: state.discoveryByAccount });
    }
  }

  function persistAccountsCache() {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.set({ [cfg.ACCOUNTS_CACHE_KEY]: state.cachedAccounts });
    }
  }

  function persistHomeTabsCache() {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.set({ [cfg.TABS_CACHE_KEY]: state.cachedHomeTabs });
    }
  }

  let toastTimer = null;
  function showToast(message, duration = 1800) {
    let toast = document.getElementById('betterx-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'betterx-toast';
      toast.className = 'bx-status-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), duration);
  }

  function loadStorage() {
    applyRootAttributes();
    if (typeof chrome === 'undefined' || !chrome.storage) return;

    chrome.storage.sync?.get(cfg.STORAGE_KEY, (result) => {
      if (chrome.runtime?.lastError) return;
      if (result?.[cfg.STORAGE_KEY] && typeof result[cfg.STORAGE_KEY] === 'object') {
        state.settings = cfg.normalizeSettings(result[cfg.STORAGE_KEY]);
        applyRootAttributes();
        notifyChange();
      }
    });

    chrome.storage.local?.get(
      [cfg.DISCOVERY_KEY, cfg.ACCOUNTS_CACHE_KEY, cfg.TABS_CACHE_KEY],
      (result) => {
        if (chrome.runtime?.lastError) return;
        if (result?.[cfg.DISCOVERY_KEY] && typeof result[cfg.DISCOVERY_KEY] === 'object') {
          const incoming = result[cfg.DISCOVERY_KEY];
          for (const [acct, data] of Object.entries(incoming)) {
            if (!data || typeof data !== 'object') continue;
            const cur = state.discoveryByAccount[acct] || { sidebarIds: [], moreIds: [], labels: {}, icons: {} };
            state.discoveryByAccount[acct] = {
              sidebarIds: Array.from(new Set([...(data.sidebarIds || []), ...(cur.sidebarIds || [])])),
              moreIds: Array.from(new Set([...(data.moreIds || []), ...(cur.moreIds || [])])),
              labels: { ...(data.labels || {}), ...(cur.labels || {}) },
              icons: { ...(data.icons || {}), ...(cur.icons || {}) },
            };
          }
        }
        if (Array.isArray(result?.[cfg.ACCOUNTS_CACHE_KEY])) {
          state.cachedAccounts = result[cfg.ACCOUNTS_CACHE_KEY];
        }
        if (Array.isArray(result?.[cfg.TABS_CACHE_KEY])) {
          state.cachedHomeTabs = result[cfg.TABS_CACHE_KEY];
        }
        notifyChange();
      }
    );

    chrome.storage.onChanged?.addListener((changes, areaName) => {
      if (areaName === 'sync' && changes[cfg.STORAGE_KEY]?.newValue) {
        const next = cfg.normalizeSettings(changes[cfg.STORAGE_KEY].newValue);
        if (saveTimer || JSON.stringify(next) === JSON.stringify(state.settings)) return;
        state.settings = next;
        applyRootAttributes();
        notifyChange();
      }
    });
  }

  window.__BetterXState = {
    state,
    sleep,
    waitFor,
    isSettingsPage,
    getUsername,
    resolveHref,
    spaNavigate,
    syncTheme,
    applyRootAttributes,
    syncPageKind,
    onStateChange,
    saveSettings,
    getAccountDiscovery,
    persistDiscovery,
    persistAccountsCache,
    persistHomeTabsCache,
    showToast,
    loadStorage,
  };
})();
