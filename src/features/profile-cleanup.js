(() => {
  const PROFILE_EL_ATTR = 'data-bx-profile-el';
  const PRIMARY_ATTR = 'data-bx-primary-column';

  const RESERVED_ROOTS = new Set([
    'home', 'explore', 'notifications', 'settings', 'search', 'search-advanced',
    'compose', 'i', 'messages', 'follower_requests', 'account', 'login', 'signup',
    'logout', 'tos', 'privacy', 'download', 'jobs', 'verified', 'premium',
    'bookmarks', 'lists', 'communities', 'grok', 'history', 'calls', 'money',
    'analytics', 'business', 'ads', 'spaces', 'events', 'articles', 'intent',
    'share', 'oauth',
  ]);
  // Legacy profile tabs are the only subpaths of a handle we still treat as
  // profile routes. Status pages (and deeper paths) must never match.
  const PROFILE_TABS = new Set([
    'with_replies', 'highlights', 'articles', 'media', 'likes', 'superfollows',
    'affiliates', 'subs', 'lists', 'communities', 'topics',
  ]);

  const VERIFY_HREF_RE =
    /^(?:https?:\/\/(?:www\.)?(?:x|twitter)\.com)?\/i\/(?:premium_sign_up|premium|verified-choose|verified)(?:[/?#]|$)/i;
  const VERIFY_LABEL_RE =
    /^(get verified|get premium|認証される|認証を受ける|認証する|認証を取得|認証をリクエスト|プレミアムに登録する|プレミアムに登録)$/i;
  const VERIFY_PROMO_RE =
    /(aren[’'`]?t verified|not verified yet|you[’'`]?re not verified|get verified (?:for|like|to)|get premium like|まだ認証されていません|認証されていません|認証されていない|認証を取得して|認証を受けて|認証を完了して)/i;
  const WHO_TITLE_RE =
    /(who to follow|you might like|suggested for you|suggested accounts|suggestions for you|people you may know|おすすめユーザー|おすすめアカウント|おすすめのユーザー|知り合いかも|フォローをおすすめ|フォローすることをおすすめ)/i;

  const marked = new Map();
  let currentMarks = null;

  function normalizeText(value) {
    return String(value || '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function getPrimary() {
    const viaDom = window.__BetterXD?.getPrimaryColumn?.();
    const primary =
      viaDom ||
      document.querySelector('[data-testid="primaryColumn"]') ||
      document.querySelector('main[role="main"]') ||
      document.querySelector('main') ||
      null;
    if (primary && primary.getAttribute(PRIMARY_ATTR) === null) {
      primary.setAttribute(PRIMARY_ATTR, '');
    }
    return primary;
  }

  function isProfileSubListPage() {
    return /\/(followers|following|verified_followers|subscribers|lists|communities|topics)(\/|$)/.test(
      location.pathname
    );
  }

  function isProfileRoute() {
    const parts = location.pathname.split('/').filter(Boolean);
    if (parts.length === 0 || parts.length > 2) return false;
    const decode = (segment) => {
      try {
        return decodeURIComponent(segment).toLowerCase();
      } catch {
        return segment.toLowerCase();
      }
    };
    const first = decode(parts[0]);
    if (!first || RESERVED_ROOTS.has(first)) return false;
    if (parts.length === 2) return PROFILE_TABS.has(decode(parts[1]));
    return true;
  }

  function hasProfileHeader(primary) {
    if (primary.querySelector('[data-testid="UserName"]')) return true;
    const h1 = primary.querySelector('h1');
    if (h1 && !h1.closest('article, [role="article"]')) return true;
    return !!primary.querySelector('a[href$="/header_photo"], a[href$="/photo"]');
  }

  function isProfilePage(primary) {
    if (!primary) return false;
    if (!isProfileRoute()) return false;
    return hasProfileHeader(primary);
  }

  function mark(el, value) {
    if (el && el.nodeType === 1 && currentMarks) currentMarks.set(el, value);
  }

  function innermostBlocks(blocks) {
    const unique = Array.from(new Set(blocks));
    return unique.filter((el) => !unique.some((other) => other !== el && el.contains?.(other)));
  }

  function isImagineEditText(txt) {
    if (!txt || txt.length > 80) return false;
    if (!txt.includes('imagine')) return false;
    return /(edit|編集|画像|banner|photo|picture)/i.test(txt);
  }

  function cleanProfileEditImagine() {
    if (!location.pathname.startsWith('/settings/profile')) return;
    const layers = document.getElementById('layers');
    const skip = (el) => !!el.closest('nav, [data-app-frame-nav], #betterx-settings-panel');
    // #layers, dialog elements and the document overlap. Scan the document
    // once instead of querying the same controls once per nested scope.
    const candidates = document.querySelectorAll(
      'button, a, [role="button"], [role="menuitem"], [role="option"], span, div, p'
    );
    const seen = new Set();
    for (const el of candidates) {
      if (!el.matches?.('button, a, [role="button"], [role="menuitem"], [role="option"]')) continue;
      if (seen.has(el) || skip(el)) continue;
      seen.add(el);
      const aria = normalizeText(el.getAttribute('aria-label'));
      const title = normalizeText(el.getAttribute('title'));
      const txt = normalizeText(el.innerText || el.textContent || '');
      if (
        aria.includes('imagine') ||
        title.includes('imagine') ||
        (txt.includes('imagine') && /(edit|編集|画像|banner|photo|picture)/i.test(txt))
      ) {
        mark(el, 'imagine');
      }
    }

    const leafSeen = new Set();
    for (const el of candidates) {
      if (el.childElementCount > 0 || seen.has(el) || skip(el)) continue;
      const txt = normalizeText(el.innerText || el.textContent || '');
      if (!isImagineEditText(txt) || leafSeen.has(el)) continue;
      leafSeen.add(el);
      const clickable = el.closest(
        'button, a, [role="button"], [role="menuitem"], [role="option"], [role="tab"]'
      );
      if (clickable) {
        if (!skip(clickable)) mark(clickable, 'imagine');
        continue;
      }
      let target = el;
      let parent = el.parentElement;
      const stopAt = layers || el.closest('dialog, [role="dialog"]') || document.body;
      for (let i = 0; i < 6 && parent && parent !== stopAt && parent !== document.body; i++) {
        const hasProtected = !!parent.querySelector(
          'button[aria-label*="プロフィール画像"], button[aria-label*="ヘッダー画像"], button[aria-label*="banner" i], button[aria-label*="photo" i], button[aria-label*="picture" i], input[type="file"]'
        );
        if (hasProtected) break;
        target = parent;
        if (parent.querySelector('button')) break;
        parent = parent.parentElement;
      }
      mark(target, 'imagine');
    }
  }

  function markVerify(primary) {
    for (const el of primary.querySelectorAll('a[href], button, [role="button"]')) {
      if (el.closest('article, [role="article"]')) continue;
      const href = (el.getAttribute('href') || '').toLowerCase();
      const txt = normalizeText(el.innerText || el.textContent || '');
      const aria = normalizeText(el.getAttribute('aria-label'));
      if (
        VERIFY_HREF_RE.test(href) ||
        VERIFY_LABEL_RE.test(txt) ||
        VERIFY_LABEL_RE.test(aria)
      ) {
        mark(el, 'verify');
      }
    }

    // Check the smallest matching container only. In the 2026 profile header
    // the verification promo is nested inside a wrapper that also owns the
    // banner, avatar and Edit profile button; marking that wrapper hides the
    // whole profile header.
    const promoBlocks = [];
    for (const el of primary.querySelectorAll('div, section, aside, [role="status"], [role="region"]')) {
      if (el.closest('article, [role="article"]')) continue;
      if (el.querySelector('article, [role="article"]')) continue;
      if (el.querySelector('[data-testid="editProfileButton"], a[href$="/header_photo"], h1')) continue;
      if (el.childElementCount > 16) continue;
      const txt = normalizeText(el.innerText || el.textContent || '');
      if (txt.length < 10 || txt.length > 420) continue;
      if (!VERIFY_PROMO_RE.test(txt)) continue;
      if (!el.querySelector('a[href*="/i/premium"], a[href*="/i/verified"], button, [role="button"]')) continue;
      const parent = el.parentElement;
      if (parent && normalizeText(parent.innerText || parent.textContent || '') === txt) continue;
      promoBlocks.push(el);
    }
    for (const el of innermostBlocks(promoBlocks)) mark(el, 'verify');
  }

  function markMoney(primary) {
    for (const el of primary.querySelectorAll('a[href], button, [role="button"], [role="link"]')) {
      if (el.closest('article, [role="article"]')) continue;
      const href = (el.getAttribute('href') || '').toLowerCase();
      const aria = normalizeText(el.getAttribute('aria-label'));
      const txt = normalizeText(el.innerText || el.textContent || '');
      const testid = (el.getAttribute('data-testid') || '').toLowerCase();
      const hasMoneyIcon = !!el.querySelector('[data-icon="icon-xmoney"]');
      const isMoneyHref =
        /^(?:https?:\/\/(?:www\.)?(?:x|twitter)\.com)?\/i\/(?:money|xpayments)(?:[/?#]|$)/i.test(href);
      const isMoneyAria = /(money|マネー)/i.test(aria) && !aria.includes('@');
      const isMoneyText = /^(x money|xマネー|マネー)$/i.test(txt);
      const isLegacyMoney = testid.includes('money');
      if (isMoneyHref || isMoneyAria || isMoneyText || isLegacyMoney || hasMoneyIcon) {
        mark(el, 'xmoney');
      }
    }
  }

  function markWhoToFollow(primary) {
    if (isProfileSubListPage()) return;
    const profileH1 = primary.querySelector('h1');

    const headings = Array.from(primary.querySelectorAll('h1, h2, h3, h4, [role="heading"]')).filter(
      (el) => {
        if (el.closest('article, [role="article"]')) return false;
        return WHO_TITLE_RE.test(normalizeText(el.innerText || el.textContent || ''));
      }
    );

    for (const heading of headings) {
      let block = heading.closest('section, [role="region"], aside');
      if (
        !block ||
        block === primary ||
        (profileH1 && block.contains(profileH1) && profileH1 !== heading)
      ) {
        block = null;
        let el = heading;
        for (let i = 0; i < 8 && el && el !== primary; i++) {
          const parent = el.parentElement;
          if (!parent || parent === primary) break;
          if (parent.closest('article, [role="article"]')) break;
          if (parent.querySelector('article, [role="article"]')) break;
          if (profileH1 && parent.contains(profileH1) && profileH1 !== heading) break;
          el = parent;
          const links = el.querySelectorAll('a[href]').length;
          const buttons = el.querySelectorAll('button, [role="button"]').length;
          if (links >= 1 && (buttons >= 1 || links >= 2)) {
            block = el;
            break;
          }
        }
      }
      if (
        block &&
        block !== primary &&
        !block.querySelector('article, [role="article"]') &&
        !(profileH1 && block.contains(profileH1) && profileH1 !== heading) &&
        normalizeText(block.innerText || block.textContent || '').length <= 5000
      ) {
        mark(block, 'who-to-follow');
      } else {
        mark(heading, 'who-to-follow');
      }
    }

    for (const link of primary.querySelectorAll('a[href^="/i/connect_people"]')) {
      if (link.closest('article, [role="article"]')) continue;
      let block = link.closest('section, [role="region"]');
      if (
        !block ||
        block === primary ||
        (profileH1 && block.contains(profileH1) && profileH1 !== link)
      ) {
        block = null;
        let el = link;
        for (let i = 0; i < 6 && el && el !== primary; i++) {
          const parent = el.parentElement;
          if (!parent || parent === primary) break;
          if (parent.closest('article, [role="article"]')) break;
          if (parent.querySelector('article, [role="article"]')) break;
          if (profileH1 && parent.contains(profileH1)) break;
          el = parent;
          const heading = el.querySelector('h1, h2, h3, h4, [role="heading"]');
          if (
            heading &&
            WHO_TITLE_RE.test(normalizeText(heading.innerText || heading.textContent || ''))
          ) {
            block = el;
            break;
          }
        }
      }
      if (
        block &&
        block !== primary &&
        !block.querySelector('article, [role="article"]') &&
        !(profileH1 && block.contains(profileH1) && profileH1 !== link)
      ) {
        mark(block, 'who-to-follow');
      } else {
        mark(link, 'who-to-follow');
      }
    }

    const cells = Array.from(primary.querySelectorAll('[data-testid="cellInnerDiv"]'));
    if (!cells.length) return;
    let inWhoToFollow = false;
    for (const cell of cells) {
      if (cell.closest('article, [role="article"]')) continue;
      const h2El = cell.querySelector('h2');
      const h2 = normalizeText(h2El ? h2El.innerText || h2El.textContent : '');
      const hasUserCell = !!cell.querySelector('[data-testid="UserCell"]');
      const hasConnectLink = !!cell.querySelector('a[href*="/i/connect_people"]');
      if (WHO_TITLE_RE.test(h2)) {
        inWhoToFollow = true;
        mark(cell, 'who-to-follow');
        continue;
      }
      if (inWhoToFollow) {
        if (hasUserCell || hasConnectLink) {
          mark(cell, 'who-to-follow');
          if (hasConnectLink) inWhoToFollow = false;
        } else {
          inWhoToFollow = false;
        }
      } else if (hasUserCell || hasConnectLink) {
        if (!cell.querySelector('article[data-testid="tweet"]')) {
          mark(cell, 'who-to-follow');
        }
      }
    }
  }

  function reconcile(next) {
    for (const [el, value] of marked) {
      if (!next.has(el) && el.getAttribute(PROFILE_EL_ATTR) === value) {
        el.removeAttribute(PROFILE_EL_ATTR);
      }
    }
    for (const [el, value] of next) {
      if (el.getAttribute(PROFILE_EL_ATTR) !== value) el.setAttribute(PROFILE_EL_ATTR, value);
    }
    marked.clear();
    for (const [el, value] of next) {
      if (el.isConnected) marked.set(el, value);
    }
  }

  function cleanProfileElements() {
    const next = new Map();
    currentMarks = next;
    try {
      cleanProfileEditImagine();
      const primary = getPrimary();
      if (!primary) return;
      if (!isProfilePage(primary)) return;
      markVerify(primary);
      markMoney(primary);
      markWhoToFollow(primary);
    } finally {
      reconcile(next);
      currentMarks = null;
    }
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.profileCleanup = { cleanProfileElements, innermostBlocks, isProfileRoute };
})();
