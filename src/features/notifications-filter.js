(() => {
  const st = window.__BetterXState;

  function isNotificationsPage() {
    return location.pathname === '/notifications' || location.pathname.startsWith('/notifications/');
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

  function applyNotificationsFilter() {
    if (!isNotificationsPage()) return;
    const notifSettings = st.state.settings.notifications || {};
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
