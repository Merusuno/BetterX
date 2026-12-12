(() => {
  const st = window.__BetterXState;

  function isNotificationsPage() {
    return location.pathname === '/notifications' || location.pathname.startsWith('/notifications/');
  }

  function isChatPage() {
    return (
      location.pathname === '/i/chat' ||
      location.pathname.startsWith('/i/chat/') ||
      location.pathname === '/messages' ||
      location.pathname.startsWith('/messages/')
    );
  }

  function isPurpleColor(rgbStr) {
    const m = (rgbStr || '').match(/rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)/);
    if (!m) return false;
    const r = parseInt(m[1], 10);
    const g = parseInt(m[2], 10);
    const b = parseInt(m[3], 10);
    return r >= 95 && r <= 165 && g >= 50 && g <= 115 && b >= 175;
  }

  function classifyNotification(article) {
    const text = (article.innerText || '').trim();
    const lower = text.toLowerCase();

    if (
      text.startsWith('コミュニティノート') ||
      text.includes('コミュニティノートを追加しました') ||
      lower.startsWith('community notes') ||
      lower.includes('added a community note') ||
      lower.includes('community note')
    ) {
      return 'community_notes';
    }

    const firstSvg = article.querySelector('svg');
    if (firstSvg && isPurpleColor(getComputedStyle(firstSvg).color)) {
      return 'recommended';
    }

    if (
      text.includes('おすすめのポスト') ||
      text.includes('の人気ポスト') ||
      text.includes('見逃した可能性') ||
      lower.includes('in case you missed') ||
      lower.includes('recommended for you') ||
      lower.includes('popular post')
    ) {
      return 'recommended';
    }

    return null;
  }

  function applyChatRecommendedFilter(hideChatRec) {
    if (!isChatPage() && window.self === window.top) return;
    const root = document.querySelector('main[role="main"]') || document.body;
    if (!root) return;

    for (const el of root.querySelectorAll('h1, h2, h3, span, div, p')) {
      if (el.childElementCount > 0) continue;
      const txt = (el.innerText || '').trim();
      const lower = txt.toLowerCase();
      if (
        txt === 'おすすめ' ||
        txt === 'おすすめユーザー' ||
        lower === 'recommended' ||
        lower === 'suggested' ||
        lower === 'suggested users'
      ) {
        let block =
          el.closest('section, aside, [data-testid*="recommend" i], [data-testid*="suggest" i]') ||
          el.parentElement?.parentElement;
        if (!block || block === root || block === document.body) continue;
        if (hideChatRec) {
          if (block.getAttribute('data-bx-chat-hidden') !== '1') {
            block.setAttribute('data-bx-chat-hidden', '1');
          }
        } else if (block.hasAttribute('data-bx-chat-hidden')) {
          block.removeAttribute('data-bx-chat-hidden');
        }
      }
    }
  }

  function applyNotificationsFilter() {
    const notifSettings = st.state.settings.notifications || {};
    applyChatRecommendedFilter(Boolean(notifSettings.hideChatRecommended));

    if (!isNotificationsPage()) return;
    const hideCN = Boolean(notifSettings.hideNotifCommunityNotes);
    const hideRec = Boolean(notifSettings.hideNotifRecommended);

    const articles = document.querySelectorAll(
      '[data-testid="primaryColumn"] article[data-testid="notification"]'
    );
    for (const article of articles) {
      const cell = article.closest('[data-testid="cellInnerDiv"]') || article;
      const kind = classifyNotification(article);
      const shouldHide =
        (kind === 'community_notes' && hideCN) || (kind === 'recommended' && hideRec);
      if (shouldHide) {
        if (cell.getAttribute('data-bx-notif-hidden') !== '1') {
          cell.setAttribute('data-bx-notif-hidden', '1');
        }
      } else if (cell.hasAttribute('data-bx-notif-hidden')) {
        cell.removeAttribute('data-bx-notif-hidden');
      }
    }
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.notificationsFilter = { applyNotificationsFilter };
})();
