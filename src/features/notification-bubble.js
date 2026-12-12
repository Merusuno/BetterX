(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;
  let hideTimer = null;
  let shownForCountsKey = '';

  function dismissBubble() {
    const existing = document.getElementById('betterx-notif-bubble');
    if (!existing) return;
    existing.classList.remove('is-visible');
    setTimeout(() => existing.remove(), 220);
  }

  function renderBubble(counts) {
    if (!st.state.settings.notifications?.showNotifBubble) return;
    const anchor = document.querySelector('a[data-testid="AppTabBar_Notifications_Link"]');
    if (!anchor) return;

    const entries = [
      { key: 'like', count: counts.like || 0, icon: 'act_like' },
      { key: 'reply', count: counts.reply || 0, icon: 'act_reply' },
      { key: 'retweet', count: counts.retweet || 0, icon: 'act_retweet' },
      { key: 'follow', count: counts.follow || 0, icon: 'act_follow' },
    ].filter((e) => e.count > 0);

    if (entries.length === 0) return;

    const key = entries.map((e) => `${e.key}:${e.count}`).join(',');
    if (key === shownForCountsKey) return;
    shownForCountsKey = key;

    const old = document.getElementById('betterx-notif-bubble');
    if (old) old.remove();

    const rect = anchor.getBoundingClientRect();
    const bubble = document.createElement('button');
    bubble.id = 'betterx-notif-bubble';
    bubble.type = 'button';
    bubble.className = 'bx-notif-bubble';
    bubble.style.top = `${Math.round(rect.top + rect.height / 2)}px`;
    bubble.style.left = `${Math.round(rect.right + 10)}px`;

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

  window.addEventListener('bx:notif-counts', (event) => {
    if (event.detail && typeof event.detail === 'object') {
      renderBubble(event.detail);
    }
  });

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.notifBubble = { renderBubble, dismissBubble };
})();
