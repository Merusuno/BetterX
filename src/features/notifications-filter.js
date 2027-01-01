(() => {
  const st = window.__BetterXState;
  const CHAT_STYLE_ID = 'betterx-chat-style';
  const CHAT_DOC_STYLE_ID = 'betterx-chat-style-doc';
  const CHAT_SUGGESTION = '[data-testid^="dm-cold-inbox-suggestion-"]';
  const CHAT_HIDE_CSS = `
    li:has(${CHAT_SUGGESTION}), li:has(h2):has(+ li ${CHAT_SUGGESTION}) { display: none !important; }
    [data-bx-chat-rec-hidden="1"] { display: none !important; }
  `;
  const CHAT_REC_LABEL = /^(?:recommended|suggested)\b|^おすすめ/i;
  const CHAT_SCAN_INTERVAL_MS = 1500;
  const CHAT_OFFROUTE_SCAN_INTERVAL_MS = 5000;
  let lastChatScan = 0;
  let knownChatRoots = [];
  let knownChatHintScopes = [];
  let hadNotifMarkers = false;
  let chatHidingActive = false;

  function isNotificationsPage() {
    return location.pathname === '/notifications' || location.pathname.startsWith('/notifications/');
  }

  function getPrimaryColumn() {
    return (
      window.__BetterXD?.getPrimaryColumn?.() ||
      document.querySelector('main') ||
      document.querySelector('[data-testid="primaryColumn"]')
    );
  }

  function isTweetArticle(article) {
    if (!article || typeof article.closest !== 'function') return false;
    return Boolean(article.closest('[role="article"]'));
  }

  function getNotificationArticles() {
    const primary = getPrimaryColumn();
    const scope = primary || document;
    let candidates = [];
    try {
      candidates = Array.from(
        scope.querySelectorAll('article[aria-labelledby], article[data-testid="notification"]')
      );
    } catch {
      candidates = [];
    }
    const seen = new Set();
    const out = [];
    for (const article of candidates) {
      if (seen.has(article)) continue;
      seen.add(article);
      const legacy =
        typeof article.getAttribute === 'function' &&
        article.getAttribute('data-testid') === 'notification';
      if (!legacy) {
        if (isTweetArticle(article)) continue;
        if (typeof article.hasAttribute === 'function' && !article.hasAttribute('aria-labelledby')) continue;
        if (typeof article.hasAttribute !== 'function') continue;
      }
      out.push(article);
    }
    return out;
  }

  function getNotificationCell(article) {
    if (!article || typeof article.closest !== 'function') return article;
    return article.closest('li') || article.closest('[data-href]') || article;
  }

  function getNotificationText(article) {
    const labelled =
      typeof article.getAttribute === 'function' ? article.getAttribute('aria-labelledby') || '' : '';
    const ids = labelled.trim().split(/\s+/).filter(Boolean);
    if (ids.length > 0) {
      const messageEl = document.getElementById(ids[0]);
      if (
        messageEl &&
        (!article.contains || article.contains(messageEl))
      ) {
        const message = (messageEl.textContent || messageEl.innerText || '').trim();
        if (message) return message;
      }
    }

    let text = (article.textContent || article.innerText || '').trim();
    const quoted = [];
    if (ids.length > 1) {
      for (const id of ids.slice(1)) {
        const el = document.getElementById(id);
        if (el && (!article.contains || article.contains(el))) {
          quoted.push((el.textContent || el.innerText || '').trim());
        }
      }
    }
    for (const el of article.querySelectorAll('[data-testid="tweetText"]')) {
      quoted.push((el.textContent || el.innerText || '').trim());
    }
    for (const q of quoted) {
      if (q) text = text.split(q).join('');
    }
    return text.trim();
  }

  function classifyNotification(article) {
    const text = getNotificationText(article);
    const lower = text.toLowerCase();
    const hasAttr = (name) =>
      typeof article.hasAttribute === 'function' && article.hasAttribute(name);

    if (
      hasAttr('data-bx-notif-community') ||
      text.startsWith('コミュニティノート') ||
      text.includes('コミュニティノート') ||
      text.includes('コミュニティノートを追加しました') ||
      lower.startsWith('community notes') ||
      lower.includes('added a community note') ||
      lower.includes('community note')
    ) {
      return 'community_notes';
    }

    if (
      hasAttr('data-bx-notif-recommended') ||
      text.includes('おすすめのポスト') ||
      text.includes('おすすめの投稿') ||
      text.includes('の人気ポスト') ||
      text.includes('人気のポスト') ||
      text.includes('人気の投稿') ||
      text.includes('見逃した可能性') ||
      text.includes('見逃した') ||
      lower.includes('in case you missed') ||
      lower.includes('recommended for you') ||
      lower.includes('recommended post') ||
      lower.includes('popular post') ||
      lower.includes('posts you may have missed')
    ) {
      return 'recommended';
    }

    return null;
  }

  function isChatRoute() {
    return /^\/(?:i\/chat|messages|i\/xcomm)(?:\/|$)/.test(location.pathname);
  }

  function getElementIdentity(el) {
    if (!el || typeof el.getAttribute !== 'function') return '';
    return [el.id, el.getAttribute('class'), el.getAttribute('data-testid'), el.getAttribute('aria-label')]
      .filter(Boolean)
      .join(' ');
  }

  function refreshChatTargets() {
    const now = Date.now();
    const interval = isChatRoute() ? CHAT_SCAN_INTERVAL_MS : CHAT_OFFROUTE_SCAN_INTERVAL_MS;
    if (now - lastChatScan < interval) return;
    lastChatScan = now;
    const roots = [];
    const hints = [];
    let all = [];
    try {
      all = document.querySelectorAll('body *');
    } catch {
      all = [];
    }
    for (const el of all) {
      if (el.shadowRoot) roots.push(el.shadowRoot);
      const identity = getElementIdentity(el);
      if (/xchat|dm-cold|dm-inbox/i.test(identity)) hints.push(el);
    }
    knownChatRoots = roots;
    knownChatHintScopes = hints;
  }

  function getChatTargets() {
    refreshChatTargets();
    const roots = [];
    const scopes = [];
    const legacy = document.querySelector('[data-testid="xchatEmbedRoute"]');
    if (legacy?.shadowRoot) roots.push(legacy.shadowRoot);
    if (legacy) scopes.push(legacy);
    for (const root of knownChatRoots) {
      if (root && root.host?.isConnected && !roots.includes(root)) roots.push(root);
    }
    if (isChatRoute()) {
      const main =
        document.querySelector('main') || document.querySelector('[role="main"]') || document.body;
      if (main && !scopes.includes(main)) scopes.push(main);
    }
    for (const el of knownChatHintScopes) {
      if (el?.isConnected && !scopes.includes(el)) scopes.push(el);
    }
    return { roots, scopes };
  }

  function isChatRoot(root) {
    const host = root?.host;
    if (host && /xchat|chat|dm-|messages|inbox/i.test(getElementIdentity(host))) return true;
    try {
      if (root.querySelector(CHAT_SUGGESTION)) return true;
    } catch {}
    try {
      const sample = (root.textContent || '').slice(0, 4000);
      if (/(?:^|[^a-z])(?:xchat|chat|messages|inbox)(?:[^a-z]|$)|チャット|メッセージ|会話/i.test(sample)) {
        return true;
      }
    } catch {}
    return false;
  }

  function isRecommendedLabel(value) {
    if (typeof value !== 'string') return false;
    const text = value.replace(/\s+/g, ' ').trim();
    if (!text || text.length > 80) return false;
    return CHAT_REC_LABEL.test(text);
  }

  function markChatRecElement(el) {
    if (!el || typeof el.setAttribute !== 'function') return;
    if (el === document.body || el === document.documentElement) return;
    if (typeof el.matches === 'function' && el.matches('body, html, main, [role="main"]')) return;
    if (el.getAttribute('data-bx-chat-rec-hidden') === '1') return;
    el.setAttribute('data-bx-chat-rec-hidden', '1');
  }

  function markChatRecommendations(scope) {
    if (!scope || typeof scope.querySelectorAll !== 'function') return;
    let items = [];
    try {
      items = Array.from(scope.querySelectorAll(CHAT_SUGGESTION));
    } catch {}
    for (const item of items) {
      const cell = item.closest?.('li, [role="listitem"]') || item;
      markChatRecElement(cell);
    }
    let labelEls = [];
    try {
      labelEls = Array.from(
        scope.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"], [aria-label]')
      );
    } catch {}
    for (const el of labelEls) {
      if (typeof el.closest === 'function' && el.closest('[data-bx-chat-rec-hidden="1"]')) continue;
      const aria = el.getAttribute('aria-label') || '';
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      const candidate = aria && aria.length <= 80 ? aria : text;
      if (!isRecommendedLabel(candidate)) continue;
      const isHeading =
        typeof el.matches === 'function' && el.matches('h1, h2, h3, h4, h5, h6, [role="heading"]');
      markChatRecElement(el);
      if (!isHeading) {
        const listItem = el.closest?.('li, [role="listitem"]');
        if (listItem && listItem !== el) markChatRecElement(listItem);
        continue;
      }
      const section = el.closest?.('section, [role="region"]');
      if (section && section !== scope && (section.textContent || '').length < 4000) {
        markChatRecElement(section);
      }
      const parentLi = el.closest?.('li');
      if (parentLi && parentLi !== el) markChatRecElement(parentLi);
      const next = el.nextElementSibling;
      if (
        next &&
        typeof next.matches === 'function' &&
        (next.matches('ul, ol, [role="list"], [role="listbox"]') ||
          (typeof next.querySelector === 'function' && next.querySelector('li, [role="listitem"]')))
      ) {
        markChatRecElement(next);
      }
      const parent = el.parentElement;
      if (
        parent &&
        parent !== scope &&
        parent !== document.body &&
        parent !== document.documentElement &&
        parent.children.length <= 4 &&
        parent.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]').length <= 1
      ) {
        markChatRecElement(parent);
      }
    }
  }

  function removeChatStyle(root) {
    const style = root?.getElementById?.(CHAT_STYLE_ID) || root?.querySelector?.(`#${CHAT_STYLE_ID}`);
    style?.remove();
    if (root?.querySelectorAll) {
      for (const el of root.querySelectorAll('[data-bx-chat-rec-hidden]')) {
        el.removeAttribute('data-bx-chat-rec-hidden');
      }
    }
  }

  function cleanupChatRecommendationHiding() {
    const roots = [];
    const legacy = document.querySelector('[data-testid="xchatEmbedRoute"]');
    if (legacy?.shadowRoot) roots.push(legacy.shadowRoot);
    for (const root of knownChatRoots) {
      if (root && !roots.includes(root)) roots.push(root);
    }
    for (const root of roots) removeChatStyle(root);
    document.getElementById(CHAT_DOC_STYLE_ID)?.remove();
    for (const el of document.querySelectorAll('[data-bx-chat-rec-hidden]')) {
      el.removeAttribute('data-bx-chat-rec-hidden');
    }
    knownChatRoots = [];
    knownChatHintScopes = [];
    lastChatScan = 0;
    chatHidingActive = false;
  }

  function applyChatRecommendationHiding(hide) {
    if (!hide) {
      // Avoid the full-DOM shadow-root scan while hiding is turned off. Only
      // clean up when a previous pass actually applied styles or markers.
      const applied =
        chatHidingActive ||
        Boolean(document.getElementById(CHAT_DOC_STYLE_ID)) ||
        Boolean(document.querySelector('[data-bx-chat-rec-hidden="1"]')) ||
        knownChatRoots.some(
          (root) =>
            root?.getElementById?.(CHAT_STYLE_ID) || root?.querySelector?.(`#${CHAT_STYLE_ID}`)
        );
      if (!applied) return;
      cleanupChatRecommendationHiding();
      return;
    }

    chatHidingActive = true;
    const { roots, scopes } = getChatTargets();
    let docStyle = document.getElementById(CHAT_DOC_STYLE_ID);
    if (!docStyle) {
      docStyle = document.createElement('style');
      docStyle.id = CHAT_DOC_STYLE_ID;
      docStyle.textContent = CHAT_HIDE_CSS;
      document.head?.appendChild(docStyle);
    } else if (docStyle.textContent !== CHAT_HIDE_CSS) {
      docStyle.textContent = CHAT_HIDE_CSS;
    }

    for (const root of roots) {
      if (!isChatRoot(root)) {
        removeChatStyle(root);
        continue;
      }
      let style = root.getElementById?.(CHAT_STYLE_ID) || root.querySelector?.(`#${CHAT_STYLE_ID}`);
      if (!style) {
        style = document.createElement('style');
        style.id = CHAT_STYLE_ID;
        style.textContent = CHAT_HIDE_CSS;
        root.appendChild(style);
      } else if (style.textContent !== CHAT_HIDE_CSS) {
        style.textContent = CHAT_HIDE_CSS;
      }
      markChatRecommendations(root);
    }

    for (const scope of scopes) markChatRecommendations(scope);
  }

  function clearStaleNotificationMarkers(keep) {
    for (const el of document.querySelectorAll('[data-bx-notif-hidden="1"]')) {
      if (!keep.has(el)) el.removeAttribute('data-bx-notif-hidden');
    }
  }

  function applyNotificationsFilter() {
    const notifSettings = st.state.settings.notifications || {};
    applyChatRecommendationHiding(Boolean(notifSettings.hideChatRecommended));

    if (!isNotificationsPage()) {
      if (hadNotifMarkers) {
        clearStaleNotificationMarkers(new Set());
        hadNotifMarkers = false;
      }
      return;
    }
    const hideCN = Boolean(notifSettings.hideNotifCommunityNotes);
    const hideRec = Boolean(notifSettings.hideNotifRecommended);

    const articles = getNotificationArticles();
    window.dispatchEvent(new CustomEvent('bx:tag-notifs'));
    const hiddenCells = new Set();
    for (const article of articles) {
      const cell = getNotificationCell(article);
      const kind = classifyNotification(article);
      const shouldHide =
        (kind === 'community_notes' && hideCN) || (kind === 'recommended' && hideRec);
      if (shouldHide) {
        hiddenCells.add(cell);
        if (cell.getAttribute('data-bx-notif-hidden') !== '1') {
          cell.setAttribute('data-bx-notif-hidden', '1');
        }
      } else if (cell.hasAttribute('data-bx-notif-hidden')) {
        cell.removeAttribute('data-bx-notif-hidden');
      }
    }
    clearStaleNotificationMarkers(hiddenCells);
    hadNotifMarkers = hiddenCells.size > 0;
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.notificationsFilter = { applyNotificationsFilter };
})();
