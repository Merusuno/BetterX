(() => {
  const st = window.__BetterXState;
  let hideTimer = null;
  let shownForCountsKey = '';

  function captureTweetActionIcon(testId) {
    const svg = document.querySelector(`[data-testid="${testId}"] svg`);
    if (!svg) return null;
    const clone = svg.cloneNode(true);
    clone.removeAttribute('class');
    clone.style.width = '15px';
    clone.style.height = '15px';
    clone.style.fill = 'currentColor';
    return clone;
  }

  function captureProfileIcon() {
    const svg = document.querySelector('a[data-testid="AppTabBar_Profile_Link"] svg');
    if (!svg) return null;
    const clone = svg.cloneNode(true);
    clone.removeAttribute('class');
    clone.style.width = '15px';
    clone.style.height = '15px';
    clone.style.fill = 'currentColor';
    return clone;
  }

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
      { key: 'like', count: counts.like || 0, icon: () => captureTweetActionIcon('like') },
      { key: 'reply', count: counts.reply || 0, icon: () => captureTweetActionIcon('reply') },
      { key: 'retweet', count: counts.retweet || 0, icon: () => captureTweetActionIcon('retweet') },
      { key: 'follow', count: counts.follow || 0, icon: () => captureProfileIcon() },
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
      const svg = entry.icon();
      if (svg) item.appendChild(svg);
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
