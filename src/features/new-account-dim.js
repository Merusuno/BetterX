(() => {
  const st = window.__BetterXState;

  function applyNewAccountDimming() {
    const days = st.state.settings.newAccountDimDays || 0;
    const tweets = document.querySelectorAll('article[data-testid="tweet"]');
    if (days <= 0) {
      for (const tw of tweets) {
        if (tw.hasAttribute('data-bx-new-account')) tw.removeAttribute('data-bx-new-account');
      }
      return;
    }

    const thresholdMs = days * 86400000;
    const now = Date.now();

    for (const tw of tweets) {
      const userNameEl = tw.querySelector('[data-testid="User-Name"]');
      if (!userNameEl) continue;
      let handle = null;
      for (const a of userNameEl.querySelectorAll('a[href^="/"]')) {
        const m = (a.getAttribute('href') || '').match(/^\/([A-Za-z0-9_]+)$/);
        if (m) {
          handle = m[1].toLowerCase();
          break;
        }
      }
      if (!handle) continue;
      const createdAt = st.state.userCreatedAtMap.get(handle);
      if (typeof createdAt !== 'number') continue;

      if (now - createdAt < thresholdMs) {
        if (tw.getAttribute('data-bx-new-account') !== '1') {
          tw.setAttribute('data-bx-new-account', '1');
        }
      } else if (tw.hasAttribute('data-bx-new-account')) {
        tw.removeAttribute('data-bx-new-account');
      }
    }
  }

  window.addEventListener('bx:user-dates', (event) => {
    const map = event.detail;
    if (!map || typeof map !== 'object') return;
    for (const [handle, ts] of Object.entries(map)) {
      if (typeof ts === 'number' && !Number.isNaN(ts)) {
        st.state.userCreatedAtMap.set(handle.toLowerCase(), ts);
      }
    }
    if (st.state.settings.newAccountDimDays > 0) applyNewAccountDimming();
  });

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.newAccountDim = { applyNewAccountDimming };
})();
