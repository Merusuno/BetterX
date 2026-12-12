(() => {
  const st = window.__BetterXState;

  function parseKeywords(raw) {
    if (!raw || typeof raw !== 'string') return [];
    return raw
      .split(/[,、\n]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
  }

  function applyNewAccountDimming() {
    const s = st.state.settings;
    const days = s.newAccountDimDays || 0;
    const action = s.newAccountAction === 'hide' ? 'hide' : 'dim';
    const keywords = parseKeywords(s.newAccountKeywords);
    const tweets = document.querySelectorAll('article[data-testid="tweet"]');

    if (days <= 0) {
      for (const tw of tweets) {
        if (tw.hasAttribute('data-bx-new-account')) tw.removeAttribute('data-bx-new-account');
      }
      return;
    }

    const thresholdMs = days * 86400000;
    const now = Date.now();
    const ownHandle = st.getUsername()?.toLowerCase();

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
      const meta = st.state.userMetaMap.get(handle);
      if (!meta || typeof meta.createdAt !== 'number') continue;

      let shouldFlag = handle !== ownHandle && now - meta.createdAt < thresholdMs;

      if (shouldFlag && s.newAccountExcludeFollowing && meta.following) shouldFlag = false;
      if (shouldFlag && s.newAccountExcludeFollowers && meta.followedBy) shouldFlag = false;

      if (shouldFlag && keywords.length > 0) {
        const tweetText = (tw.querySelector('[data-testid="tweetText"]')?.innerText || '').toLowerCase();
        const nameText = (userNameEl.innerText || '').toLowerCase();
        const combined = `${tweetText} ${nameText} @${handle}`;
        if (keywords.some((kw) => combined.includes(kw))) {
          shouldFlag = false;
        }
      }

      if (shouldFlag) {
        if (tw.getAttribute('data-bx-new-account') !== action) {
          tw.setAttribute('data-bx-new-account', action);
        }
      } else if (tw.hasAttribute('data-bx-new-account')) {
        tw.removeAttribute('data-bx-new-account');
      }
    }
  }

  window.addEventListener('bx:user-meta', (event) => {
    const map = event.detail;
    if (!map || typeof map !== 'object') return;
    for (const [handle, meta] of Object.entries(map)) {
      if (meta && typeof meta.createdAt === 'number' && !Number.isNaN(meta.createdAt)) {
        st.state.userMetaMap.set(handle.toLowerCase(), meta);
      }
    }
    if (st.state.settings.newAccountDimDays > 0) applyNewAccountDimming();
  });

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.newAccountDim = { applyNewAccountDimming };
})();
