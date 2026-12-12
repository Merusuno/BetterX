(() => {
  function tagRightSidebarCards() {
    const sidebar = document.querySelector('[data-testid="sidebarColumn"]');
    if (!sidebar) return;

    const container =
      sidebar.querySelector('[data-testid="sidebarColumn"] > div > div > div > div > div') ||
      sidebar;

    for (const child of Array.from(container.children)) {
      if (child.nodeType !== Node.ELEMENT_NODE) continue;
      let cardType = null;

      if (child.querySelector('[data-testid="SearchBox_Search_Input"]')) {
        cardType = 'search';
      } else if (child.querySelector('aside a[href^="/i/premium_sign_up"]')) {
        cardType = 'premium';
      } else if (
        child.querySelector('aside [data-testid="UserCell"]') ||
        child.querySelector('aside a[href^="/i/connect_people"]')
      ) {
        cardType = 'who_to_follow';
      } else if (
        child.querySelector('section [data-testid="trend"]') ||
        child.querySelector('section a[href^="/explore/tabs/"]')
      ) {
        cardType = 'trends';
      } else if (
        child.querySelector('[data-testid="news_sidebar"]') ||
        child.querySelector('a[href^="/i/trending/"]') ||
        /^(本日のニュース|Today'?s News)/.test((child.innerText || '').trim())
      ) {
        cardType = 'news';
      } else if (
        child.querySelector('nav a[href*="x.com/tos"]') ||
        child.querySelector('nav a[href*="twitter.com/tos"]')
      ) {
        cardType = 'footer';
      }

      if (cardType) {
        if (child.getAttribute('data-bx-right-card') !== cardType) {
          child.setAttribute('data-bx-right-card', cardType);
        }
      } else if (child.hasAttribute('data-bx-right-card')) {
        child.removeAttribute('data-bx-right-card');
      }
    }
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.rightSidebar = { tagRightSidebarCards };
})();
