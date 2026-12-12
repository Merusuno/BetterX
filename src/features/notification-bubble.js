(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;
  let hideTimer = null;
  let lastBadge = 0;

  const X_ACCENTS = {
    'rgb(29, 155, 240)': '#ffffff',
    'rgb(255, 212, 0)': '#0f1419',
    'rgb(249, 24, 128)': '#ffffff',
    'rgb(120, 86, 255)': '#ffffff',
    'rgb(255, 122, 0)': '#ffffff',
    'rgb(0, 186, 124)': '#ffffff',
  };

  function applyAccent(bubble, anchor) {
    const candidates = [
      ...anchor.querySelectorAll('[aria-live]'),
      ...document.querySelectorAll('[data-testid="primaryColumn"] [role="tab"][aria-selected="true"] div'),
    ];
    for (const el of candidates) {
      const color = getComputedStyle(el).backgroundColor;
      if (!X_ACCENTS[color]) continue;
      bubble.style.setProperty('--bx-bubble-bg', color);
      bubble.style.setProperty('--bx-bubble-fg', X_ACCENTS[color]);
      return;
    }
  }

  const isOnNotifications = () => location.pathname.startsWith('/notifications');

  function whenVisible(fn) {
    if (document.visibilityState === 'visible') {
      fn();
      return;
    }
    const onChange = () => {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', onChange);
      fn();
    };
    document.addEventListener('visibilitychange', onChange);
  }

  function dismissBubble() {
    const existing = document.getElementById('betterx-notif-bubble');
    if (!existing) return;
    existing.classList.remove('is-visible');
    setTimeout(() => existing.remove(), 220);
  }

  function renderBubble(counts, attempt = 0) {
    const settings = st.state.settings.notifications;
    if (!settings?.showNotifBubble || isOnNotifications()) return;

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

    const anchor = document.querySelector('a[data-testid="AppTabBar_Notifications_Link"]');
    const rect = (anchor?.firstElementChild || anchor)?.getBoundingClientRect();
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
    bubble.style.left = `${Math.round(rect.right + 10)}px`;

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

  function readBadge() {
    const link = document.querySelector('a[data-testid="AppTabBar_Notifications_Link"]');
    if (!link) return null;
    const digits = (link.querySelector('[aria-live]')?.textContent || '').match(/\d+/);
    return digits ? Number(digits[0]) : 0;
  }

  function checkBadge() {
    const badge = readBadge();
    if (badge === null || badge === lastBadge) return;
    const increased = badge > lastBadge;
    lastBadge = badge;
    if (!increased || isOnNotifications() || !st.state.settings.notifications?.showNotifBubble) return;
    window.dispatchEvent(new CustomEvent('bx:request-notif-counts'));
  }

  window.addEventListener('bx:notif-counts', (event) => {
    if (event.detail && typeof event.detail === 'object') {
      whenVisible(() => renderBubble(event.detail));
    }
  });

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.notifBubble = { checkBadge, renderBubble, dismissBubble };
})();
