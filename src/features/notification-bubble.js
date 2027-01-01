(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;
  let hideTimer = null;
  let lastBadge = 0;
  let pendingVisibleRender = null;
  let visibilityListenerBound = false;

  const X_ACCENTS = {
    'rgb(29, 155, 240)': '#ffffff',
    'rgb(255, 212, 0)': '#0f1419',
    'rgb(249, 24, 128)': '#ffffff',
    'rgb(120, 86, 255)': '#ffffff',
    'rgb(255, 122, 0)': '#ffffff',
    'rgb(0, 186, 124)': '#ffffff',
  };

  function getNotificationsLink() {
    return (
      window.__BetterXD?.getNotificationsLink?.() ||
      document.querySelector('a[data-testid="AppTabBar_Notifications_Link"]') ||
      document.querySelector(
        'nav a[href="/notifications"], nav a[href^="/notifications?"], nav a[href^="/notifications/"]'
      )
    );
  }

  function applyAccent(bubble, anchor) {
    const primary = document.querySelector('main') || document.querySelector('[data-testid="primaryColumn"]');
    const candidates = [];
    if (anchor) {
      candidates.push(...anchor.querySelectorAll('[aria-live], [data-icon], svg'));
      candidates.push(anchor);
    }
    if (primary) {
      candidates.push(
        ...primary.querySelectorAll('[role="tab"][aria-selected="true"], [role="tab"][aria-selected="true"] *')
      );
    }
    candidates.push(
      ...document.querySelectorAll('[data-testid="primaryColumn"] [role="tab"][aria-selected="true"] div')
    );
    for (const el of candidates) {
      if (!el || typeof getComputedStyle !== 'function') continue;
      const color = getComputedStyle(el).backgroundColor;
      if (!X_ACCENTS[color]) continue;
      bubble.style.setProperty('--bx-bubble-bg', color);
      bubble.style.setProperty('--bx-bubble-fg', X_ACCENTS[color]);
      return;
    }
  }

  const isOnNotifications = () => location.pathname.startsWith('/notifications');

  function onVisibilityChange() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', onVisibilityChange);
    visibilityListenerBound = false;
    const render = pendingVisibleRender;
    pendingVisibleRender = null;
    if (render) render();
  }

  function whenVisible(fn) {
    if (document.visibilityState === 'visible') {
      fn();
      return;
    }
    // Keep only the newest event while hidden and bind the listener once.
    pendingVisibleRender = fn;
    if (visibilityListenerBound) return;
    visibilityListenerBound = true;
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  function getAnchorRect(anchor) {
    if (!anchor) return null;
    const first = anchor.firstElementChild?.getBoundingClientRect?.();
    if (first?.width) return first;
    const svg = anchor.querySelector?.('svg');
    const iconRect = svg?.parentElement?.getBoundingClientRect?.();
    if (iconRect?.width) return iconRect;
    const full = anchor.getBoundingClientRect?.();
    return full?.width ? full : null;
  }

  function dismissBubble() {
    const existing = document.getElementById('betterx-notif-bubble');
    if (!existing) return;
    existing.classList.remove('is-visible');
    setTimeout(() => existing.remove(), 220);
  }

  function renderBubble(counts, attempt = 0) {
    const settings = st.state.settings.notifications;
    if (!settings?.showNotifBubble || isOnNotifications()) {
      dismissBubble();
      return;
    }

    let other = counts.other || 0;
    if (!settings.hideNotifCommunityNotes) other += counts.note || 0;
    if (!settings.hideNotifRecommended) other += counts.recommended || 0;
    const entries = [
      { count: counts.like || 0, icon: 'act_like' },
      { count: counts.reply || 0, icon: 'act_reply' },
      { count: counts.retweet || 0, icon: 'act_retweet' },
      { count: counts.follow || 0, icon: 'act_follow' },
      { count: other, icon: 'act_other' },
    ].filter((e) => e.count > 0);
    if (entries.length === 0) return;

    const anchor = getNotificationsLink();
    const rect = getAnchorRect(anchor);
    if (!rect?.width) {
      if (attempt < 20) setTimeout(() => renderBubble(counts, attempt + 1), 300);
      return;
    }

    const old = document.getElementById('betterx-notif-bubble');
    if (old) old.remove();

    const bubble = document.createElement('button');
    bubble.id = 'betterx-notif-bubble';
    bubble.type = 'button';
    bubble.className = 'bx-notif-bubble';
    bubble.style.top = `${Math.round(rect.top + rect.height / 2)}px`;
    bubble.style.left = `${Math.round(rect.right + 14)}px`;

    applyAccent(bubble, anchor);

    for (const entry of entries) {
      const item = document.createElement('span');
      item.className = 'bx-notif-bubble-item';
      item.appendChild(cfg.createUiIcon(entry.icon));
      const num = document.createElement('span');
      num.textContent = String(entry.count);
      item.appendChild(num);
      bubble.appendChild(item);
    }

    bubble.addEventListener('click', () => {
      dismissBubble();
      st.spaNavigate('/notifications');
    });

    bubble.addEventListener('mouseenter', () => {
      if (hideTimer) clearTimeout(hideTimer);
    });

    bubble.addEventListener('mouseleave', () => {
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(dismissBubble, 2500);
    });

    document.body.appendChild(bubble);
    requestAnimationFrame(() => bubble.classList.add('is-visible'));

    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(dismissBubble, 6000);
  }

  function parseBadgeCount(text) {
    if (typeof text !== 'string') return null;
    const value = text.replace(/\u00a0/g, ' ').trim();
    if (!value) return null;
    const patterns = [
      /(\d[\d,]*)\s*(?:unread|new|未読|件)/i,
      /(?:unread|未読)[^\d]{0,12}(\d[\d,]*)/i,
      /[\(（]\s*(\d[\d,]*)/,
    ];
    for (const pattern of patterns) {
      const match = value.match(pattern);
      if (match) return Number(match[1].replace(/,/g, ''));
    }
    const pure = value.match(/^(\d[\d,]*)\+?$/);
    if (pure) return Number(pure[1].replace(/,/g, ''));
    return null;
  }

  function readBadge() {
    const link = getNotificationsLink();
    if (!link) return null;
    let count = parseBadgeCount(link.getAttribute?.('aria-label') || link.getAttribute?.('title') || '');
    if (count === null && link.querySelectorAll) {
      for (const el of link.querySelectorAll('[aria-label], [aria-live], [data-testid="unreadBadge"]')) {
        count = parseBadgeCount(el.getAttribute?.('aria-label') || el.textContent || '');
        if (count !== null) break;
      }
    }
    if (count === null) {
      const text = (link.textContent || '').replace(/\s+/g, ' ');
      const match = text.match(/(\d[\d,]*)\+?/);
      count = match ? Number(match[1].replace(/,/g, '')) : 0;
    }
    return count;
  }

  function checkBadge() {
    if (!st.state.settings.notifications?.showNotifBubble || isOnNotifications()) {
      dismissBubble();
      const badge = readBadge();
      if (badge !== null) lastBadge = badge;
      return;
    }
    const badge = readBadge();
    if (badge === null || badge === lastBadge) return;
    const increased = badge > lastBadge;
    lastBadge = badge;
    if (!increased || isOnNotifications() || !st.state.settings.notifications?.showNotifBubble) return;
    window.dispatchEvent(new CustomEvent('bx:request-notif-counts', { detail: { badge } }));
  }

  window.addEventListener('bx:notif-counts', (event) => {
    if (!event.detail || typeof event.detail !== 'object') return;
    if (!st.state.settings.notifications?.showNotifBubble || isOnNotifications()) {
      dismissBubble();
      return;
    }
    whenVisible(() => renderBubble(event.detail));
  });

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.notifBubble = { checkBadge };
})();
