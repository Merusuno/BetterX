(() => {
  const CARD_ATTR = 'data-bx-right-card';

  function normalizeText(value) {
    return String(value || '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function setAttr(el, name, value) {
    if (el && el.getAttribute(name) !== value) el.setAttribute(name, value);
  }

  function getPrimary() {
    const viaDom = window.__BetterXD?.getPrimaryColumn?.();
    if (viaDom) return viaDom;
    return (
      document.querySelector('main[role="main"]') ||
      document.querySelector('[data-testid="primaryColumn"]') ||
      document.querySelector('main') ||
      null
    );
  }

  function getSidebar() {
    const viaDom = window.__BetterXD?.getRightSidebar?.();
    if (viaDom) return viaDom;
    return (
      document.querySelector('[data-testid="sidebarColumn"]') ||
      document.querySelector('main ~ aside:not(#betterx-second-timeline):not([data-bx-dual-pane])') ||
      null
    );
  }

  function tagLayout() {
    const main = getPrimary();
    if (!main) return;
    setAttr(main, 'data-bx-primary-column', '');
    const layout = main.parentElement;
    if (!layout || layout === document.body || layout === document.documentElement) return;
    setAttr(layout, 'data-bx-main-layout', '');
    const grid = layout.parentElement;
    if (!grid || grid === document.body || grid === document.documentElement) return;
    const frame = document.querySelector('[data-app-frame]');
    if (!frame || frame.contains(grid) || grid.querySelector(':scope > [data-app-frame-nav]')) {
      setAttr(grid, 'data-bx-app-grid', '');
    }
  }

  const SEARCH_SELECTOR =
    'input[type="search"], input[role="combobox"], input[data-testid="SearchBox_Search_Input"], form[role="search"]';
  const FOOTER_LINK_RE =
    /(?:^|\/\/)(?:www\.)?(?:x|twitter)\.com\/(?:tos|privacy)(?:[/?#]|$)|support\.x\.com\/articles\/20170514|help\.x\.com\/resources\/accessibility|business\.x\.com\/help\/troubleshooting\/how-twitter-ads-work/i;
  const PREMIUM_HREF_RE =
    /^(?:https?:\/\/(?:www\.)?(?:x|twitter)\.com)?\/i\/premium(?:_[a-z0-9]+)?(?:[/?#]|$)/i;
  const PREMIUM_HEADING_RE = /(subscribe to premium|upgrade to premium|premium\+|プレミアム|\bpremium\b)/i;
  const WHO_HREF_RE =
    /^(?:https?:\/\/(?:www\.)?(?:x|twitter)\.com)?\/i\/connect_people(?:[/?#]|$)/i;
  const WHO_HEADING_RE =
    /(who to follow|you might like|suggested for you|suggested accounts|suggestions for you|people you may know|relevant people|related accounts|おすすめユーザー|おすすめアカウント|おすすめのユーザー|知り合いかも|関連アカウント|関連する人物|おすすめの人)/i;
  const TRENDS_RE =
    /(what[’'`]?s happening|what is happening|trending now|trending topics|trending|trends for you|今の話題|いま起きていること|今起きていること|何が起きているか|いま何が起きているか|トレンド|話題のトピック)/i;
  const EXPLORE_TABS_RE = /^(?:https?:\/\/[^/]*)?\/explore\/tabs\//i;
  const EXPLORE_HREF_RE = /^(?:https?:\/\/[^/]*)?\/explore(?:[/?#]|$)/i;
  const NEWS_HEADING_RE =
    /(today[’'`]?s news|latest news|top news|\bnews\b|本日のニュース|今日のニュース|最新のニュース|トップニュース|ニュース)/i;
  const NEWS_HREF_RE = /\/i\/(?:trending|jf\/stories|news)(?:[/?#]|$)/i;

  function getHeadingText(el) {
    const heading = el.querySelector('h1, h2, h3, h4, [role="heading"]');
    return normalizeText(heading ? heading.innerText || heading.textContent : '');
  }

  function hrefMatches(el, re) {
    return Array.from(el.querySelectorAll('a[href]')).some((a) =>
      re.test(a.getAttribute('href') || '')
    );
  }

  function isFooterElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.matches('footer')) return true;
    const aria = normalizeText(el.getAttribute('aria-label'));
    const isNav = el.matches('nav') || el.getAttribute('role') === 'navigation';
    if (isNav && /footer|フッター/.test(aria)) return true;
    if (el.querySelector('section')) return false;
    const links = Array.from(el.querySelectorAll('a[href]'));
    if (!links.length) return false;
    const footerHits = links.filter((a) => FOOTER_LINK_RE.test(a.getAttribute('href') || '')).length;
    if (footerHits >= 2) return true;
    return isNav && footerHits >= 1;
  }

  function isNewsCard(el, heading, text) {
    if (el.querySelector('[data-testid="news_sidebar"]')) return true;
    if (NEWS_HEADING_RE.test(heading)) return true;
    if (/^(?:today[’'`]?s news|latest news|本日のニュース|今日のニュース|ニュース|news)(?:\b|$)/i.test(text.slice(0, 120))) {
      return true;
    }
    return hrefMatches(el, NEWS_HREF_RE);
  }

  function classifyCard(el) {
    if (!el || el.nodeType !== 1) return null;
    const heading = getHeadingText(el);
    const text = normalizeText(el.innerText || el.textContent || '');

    if (el.matches(SEARCH_SELECTOR) || el.querySelector(SEARCH_SELECTOR)) return 'search';
    if (isFooterElement(el)) return 'footer';
    if (hrefMatches(el, PREMIUM_HREF_RE) || PREMIUM_HEADING_RE.test(heading)) return 'premium';
    if (hrefMatches(el, WHO_HREF_RE) || WHO_HEADING_RE.test(heading)) {
      return 'who_to_follow';
    }
    if (
      el.querySelector('[data-testid="trend"]') ||
      hrefMatches(el, EXPLORE_TABS_RE) ||
      hrefMatches(el, EXPLORE_HREF_RE) ||
      TRENDS_RE.test(heading)
    ) {
      return 'trends';
    }
    if (isNewsCard(el, heading, text)) return 'news';
    return null;
  }

  function classifyLegacyCard(child) {
    if (child.querySelector('[data-testid="SearchBox_Search_Input"]')) return 'search';
    if (
      child.querySelector('aside a[href^="/i/premium_sign_up"]') ||
      child.querySelector('a[href^="/i/premium_sign_up"]')
    ) {
      return 'premium';
    }
    if (
      child.querySelector('aside a[href^="/i/connect_people"]') ||
      child.querySelector('a[href^="/i/connect_people"]')
    ) {
      return 'who_to_follow';
    }
    if (
      child.querySelector('section [data-testid="trend"]') ||
      child.querySelector('section a[href^="/explore/tabs/"]')
    ) {
      return 'trends';
    }
    if (
      child.querySelector('[data-testid="news_sidebar"]') ||
      child.querySelector('a[href^="/i/trending/"]') ||
      /^(本日のニュース|today[’']?s news)/i.test(normalizeText(child.innerText || child.textContent || ''))
    ) {
      return 'news';
    }
    if (
      child.querySelector('nav a[href*="x.com/tos"]') ||
      child.querySelector('nav a[href*="twitter.com/tos"]')
    ) {
      return 'footer';
    }
    return null;
  }

  function topLevelSections(sidebar) {
    return Array.from(sidebar.querySelectorAll('section')).filter((section) => {
      if (section.closest('dialog, [role="dialog"]')) return false;
      return !section.parentElement?.closest('section');
    });
  }

  function findStickyContainer(sidebar) {
    return (
      sidebar.querySelector(':scope > div > div.sticky') ||
      sidebar.querySelector('div.sticky') ||
      sidebar.querySelector(':scope > div > div') ||
      null
    );
  }

  function tagModernSidebar(sidebar, next) {
    const sections = topLevelSections(sidebar);
    for (const section of sections) {
      const type = classifyCard(section);
      if (type) next.set(section, type);
    }

    const footerCandidates = Array.from(sidebar.querySelectorAll('footer, nav')).filter(
      (el) => !el.closest('section')
    );
    for (const el of footerCandidates) {
      if (next.has(el)) continue;
      if (isFooterElement(el)) next.set(el, 'footer');
    }

    const container =
      (sections[0]?.parentElement && sections[0].parentElement !== sidebar
        ? sections[0].parentElement
        : null) ||
      (footerCandidates[0]?.parentElement && footerCandidates[0].parentElement !== sidebar
        ? footerCandidates[0].parentElement
        : null) ||
      findStickyContainer(sidebar) ||
      sidebar;

    for (const searchEl of sidebar.querySelectorAll(SEARCH_SELECTOR)) {
      if (next.has(searchEl)) continue;
      const section = searchEl.closest('section');
      if (section && section !== sidebar) {
        if (!next.has(section)) next.set(section, 'search');
        continue;
      }
      let node = searchEl.closest('form[role="search"]') || searchEl;
      let card = node;
      let guard = 0;
      while (
        node.parentElement &&
        node.parentElement !== sidebar &&
        node.parentElement !== container &&
        guard < 8
      ) {
        const parent = node.parentElement;
        if (parent.querySelector(':scope > section') || parent.querySelector(':scope > footer')) break;
        card = parent;
        node = parent;
        guard++;
      }
      if (card !== sidebar && !card.querySelector('section')) {
        next.set(card, 'search');
      } else {
        const fallback = searchEl.closest('form[role="search"]') || searchEl;
        if (fallback !== sidebar) next.set(fallback, 'search');
      }
    }

    if (container && container !== sidebar) {
      for (const child of Array.from(container.children)) {
        if (next.has(child)) continue;
        if (child.matches('section')) continue;
        if (child.querySelector('section')) continue;
        const type = classifyCard(child);
        if (type) next.set(child, type);
      }
    }
  }

  function tagLegacySidebar(legacySidebar, next) {
    const container =
      legacySidebar.querySelector('[data-testid="sidebarColumn"] > div > div > div > div > div') ||
      legacySidebar;
    for (const child of Array.from(container.children)) {
      if (child.nodeType !== 1) continue;
      let cardType = classifyLegacyCard(child);
      if (!cardType) cardType = classifyCard(child);
      if (cardType) next.set(child, cardType);
    }
  }

  function tagRightSidebarCards() {
    tagLayout();
    const sidebar = getSidebar();
    if (!sidebar) return;

    setAttr(sidebar, 'data-bx-right-sidebar', '');

    const next = new Map();
    const legacySidebar = sidebar.matches('[data-testid="sidebarColumn"]')
      ? sidebar
      : sidebar.querySelector('[data-testid="sidebarColumn"]');

    if (legacySidebar) {
      tagLegacySidebar(legacySidebar, next);
    } else {
      tagModernSidebar(sidebar, next);
    }

    for (const existing of document.querySelectorAll(`[${CARD_ATTR}]`)) {
      if (!next.has(existing)) existing.removeAttribute(CARD_ATTR);
    }
    for (const [el, type] of next) setAttr(el, CARD_ATTR, type);
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.rightSidebar = { tagRightSidebarCards, getSidebar };
})();
