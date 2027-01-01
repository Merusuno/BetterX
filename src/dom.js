(() => {
  const FIXED_ROOT_PATHS = new Set([
    'home', 'explore', 'notifications', 'settings', 'search', 'search-advanced',
    'compose', 'follower_requests', 'messages', 'i', 'logout', 'login', 'signup',
    'tos', 'privacy', 'download', 'jobs', 'verified', 'premium', 'account',
  ]);

  function getPrimaryColumn() {
    return document.querySelector('main') || document.querySelector('[data-testid="primaryColumn"]');
  }

  function getRightSidebar() {
    const primary = getPrimaryColumn();
    // Never mistake BetterX's own second-timeline pane for X's right sidebar.
    // Marking or hiding it as a right sidebar makes the injected pane disappear.
    const sibling = Array.from(primary?.parentElement?.children || []).find(
      (el) => el !== primary && el.tagName === 'ASIDE' && !el.matches('#betterx-second-timeline, [data-bx-dual-pane]')
    );
    if (sibling) return sibling;
    const legacy = document.querySelector('[data-testid="sidebarColumn"]');
    if (legacy) return legacy;
    const asides = Array.from(document.querySelectorAll('aside'));
    return (
      asides.find(
        (el) =>
          !el.matches('#betterx-second-timeline, [data-bx-dual-pane]') &&
          el.querySelector('input[type="search"], input[role="combobox"], nav a[href*="x.com/tos"]')
      ) || null
    );
  }

  function getNav() {
    return (
      document.querySelector('[data-app-frame-nav] nav') ||
      document.querySelector('nav[aria-label="Primary"]') ||
      document.querySelector('header[role="banner"] nav[role="navigation"]') ||
      document.querySelector('nav[role="navigation"]') ||
      null
    );
  }

  function getNavRows(nav) {
    if (!nav) return [];
    return Array.from(nav.children);
  }

  function getRowLink(row) {
    if (!row) return null;
    if (row.matches?.('a[href]')) return row;
    return row.querySelector?.('a[href]') || null;
  }

  function getRowMoreButton(row) {
    if (!row) return null;
    if (row.matches?.('button[aria-haspopup="menu"], [data-testid="AppTabBar_More_Menu"]')) return row;
    return (
      row.querySelector?.('button[aria-haspopup="menu"]') ||
      row.querySelector?.('[data-testid="AppTabBar_More_Menu"]') ||
      null
    );
  }

  function getMoreButton(nav) {
    if (!nav) return null;
    return (
      nav.querySelector('button[aria-haspopup="menu"]') ||
      nav.querySelector('[data-testid="AppTabBar_More_Menu"]') ||
      null
    );
  }

  function getRowForChild(nav, child) {
    if (!nav || !child) return null;
    if (child === nav) return null;
    let row = child;
    while (row.parentElement && row.parentElement !== nav) row = row.parentElement;
    return row.parentElement === nav ? row : null;
  }

  function getProfileLink() {
    const nav = getNav();
    if (nav) {
      const links = Array.from(nav.querySelectorAll('a[href]'));
      const labeled = links.find((a) => /^(profile|プロフィール)$/i.test((a.getAttribute('aria-label') || '').trim()));
      if (labeled) return labeled;
      for (const a of links) {
        const href = a.getAttribute('href') || '';
        if (!href.startsWith('/')) continue;
        const path = href.split(/[?#]/)[0].replace(/\/$/, '').slice(1);
        if (!path || path.includes('/') || FIXED_ROOT_PATHS.has(path.toLowerCase())) continue;
        return a;
      }
    }
    return document.querySelector('a[data-testid="AppTabBar_Profile_Link"]');
  }

  function getUsername() {
    const profileLink = getProfileLink();
    const href = profileLink?.getAttribute('href') || '';
    const match = href.match(/^\/([^/?#]+)/);
    if (match) return match[1];
    // 2026 X renders the profile shortcut as the account-switcher button, not
    // an <a href="/handle"> link. Its avatar keeps the handle in data-testid.
    const avatar =
      document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"] [data-testid^="UserAvatar-Container-"]') ||
      getNav()?.querySelector('[data-testid^="UserAvatar-Container-"]');
    const avatarHandle = (avatar?.getAttribute('data-testid') || '').match(/^UserAvatar-Container-(.+)$/);
    return avatarHandle ? avatarHandle[1] : null;
  }

  function findNavLink(path, options = {}) {
    const nav = getNav();
    if (!nav) return null;
    const exact = options.exact !== false;
    for (const a of nav.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href') || '';
      if (href === path) return a;
      if (!exact && href.startsWith(path)) return a;
      if (!exact && href.startsWith(path + '?')) return a;
    }
    return null;
  }

  function getNotificationsLink() {
    const nav = getNav();
    if (nav) {
      const link = nav.querySelector('a[href="/notifications"], a[href^="/notifications?"], a[href^="/notifications/"]');
      if (link) return link;
    }
    return document.querySelector('a[data-testid="AppTabBar_Notifications_Link"]');
  }

  function getTweetArticles() {
    const all = Array.from(
      document.querySelectorAll('[role="article"][data-href], article[data-testid="tweet"]')
    );
    return all.filter((el) => {
      const parent = el.parentElement;
      return !parent?.closest('[role="article"][data-href], article[data-testid="tweet"]');
    });
  }

  function getTweetInnerArticle(tweet) {
    if (!tweet) return null;
    return tweet.matches?.('article') ? tweet : tweet.querySelector('article') || tweet;
  }

  function isInsideTweet(el, tweet) {
    if (!el || !tweet) return false;
    const owner = el.closest('[role="article"][data-href], article[data-testid="tweet"]');
    return owner === tweet;
  }

  function getTweetTextElement(tweet) {
    if (!tweet) return null;
    const legacy = tweet.querySelector('[data-testid="tweetText"]');
    if (legacy) return legacy;
    const inner = getTweetInnerArticle(tweet);
    const candidates = Array.from(inner.querySelectorAll('[id$="-text"]'));
    const own = candidates.find((el) => isInsideTweet(el, tweet));
    return own || candidates[0] || null;
  }

  function getTweetAuthorElement(tweet) {
    if (!tweet) return null;
    const legacy = tweet.querySelector('[data-testid="User-Name"]');
    if (legacy) return legacy;
    const inner = getTweetInnerArticle(tweet);
    const candidates = Array.from(inner.querySelectorAll('[id$="-author"]'));
    const own = candidates.find((el) => isInsideTweet(el, tweet));
    return own || candidates[0] || null;
  }

  function getTweetAuthorHandle(tweet) {
    const author = getTweetAuthorElement(tweet);
    if (!author) return null;
    for (const a of author.querySelectorAll('a[href]')) {
      const m = (a.getAttribute('href') || '').match(/^\/([A-Za-z0-9_]+)(?:[/?#]|$)/);
      if (m) return m[1];
    }
    const text = (author.innerText || '').match(/@([A-Za-z0-9_]+)/);
    return text ? text[1] : null;
  }

  function getTweetCell(tweet) {
    if (!tweet) return null;
    if (tweet.matches?.('[role="article"][data-href]')) return tweet;
    return tweet.closest('[role="article"][data-href], [data-testid="cellInnerDiv"]') || tweet;
  }

  function getVideoPlayer(video) {
    if (!video) return null;
    return (
      video.closest('[data-press-control][role="group"]') ||
      video.closest('[data-testid="videoPlayer"]') ||
      video.parentElement
    );
  }

  function getRootAttributes() {
    return document.documentElement;
  }

  window.__BetterXD = {
    getPrimaryColumn,
    getRightSidebar,
    getNav,
    getNavRows,
    getRowLink,
    getRowMoreButton,
    getMoreButton,
    getRowForChild,
    getProfileLink,
    getUsername,
    findNavLink,
    getNotificationsLink,
    getTweetArticles,
    getTweetInnerArticle,
    isInsideTweet,
    getTweetTextElement,
    getTweetAuthorElement,
    getTweetAuthorHandle,
    getTweetCell,
    getVideoPlayer,
    getRootAttributes,
  };
})();
