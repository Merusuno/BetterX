(() => {
  const st = window.__BetterXState;
  const features = window.__BetterXFeatures;
  const ui = window.__BetterXUI;

  if (window.self !== window.top) {
    if (location.hash.includes('bx-tab=')) {
      features.dualTimeline.initEmbeddedMode();
      return;
    }
    st.loadStorage();
    const tickSubframe = () => {
      features.notificationsFilter.applyNotificationsFilter();
    };
    const startSub = () => {
      tickSubframe();
      new MutationObserver(() => requestAnimationFrame(tickSubframe)).observe(
        document.documentElement,
        { childList: true, subtree: true }
      );
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', startSub, { once: true });
    } else {
      startSub();
    }
    return;
  }

  let lastPathname = location.pathname;
  let scheduledTick = false;

  function applyAll() {
    features.birdLogo.applyBirdLogo();
    features.sidebar.applyNavLayout();
    features.sidebar.applyMoreMenuLayout();
    features.rightSidebar.tagRightSidebarCards();
    features.profileCleanup.cleanProfileElements();
    features.notificationsFilter.applyNotificationsFilter();
    features.notifBubble.checkBadge();
    features.newAccountDim.applyNewAccountDimming();
    features.dualTimeline.scanHomeTimelineTabs();
    features.dualTimeline.ensureSecondTimelinePane();
    features.tempAccountPost.enhanceComposerAvatars();
  }

  function tick() {
    scheduledTick = false;

    if (location.pathname !== lastPathname) {
      lastPathname = location.pathname;
      if (st.state.activeView && !ui.settings.parseViewFromHash()) {
        ui.settings.closePanel(false);
      }
    }

    st.syncPageKind();
    st.syncTheme();
    applyAll();
    ui.settings.ensureSettingsTab();
  }

  function scheduleTick() {
    if (scheduledTick) return;
    scheduledTick = true;
    requestAnimationFrame(tick);
  }

  st.onStateChange(() => {
    applyAll();
    if (!document.activeElement?.matches('#betterx-settings-panel .bx-text-input')) {
      ui.settings.rerenderIfOpen();
    }
  });

  window.addEventListener('popstate', scheduleTick);
  window.addEventListener('hashchange', () => {
    const hashView = ui.settings.parseViewFromHash();
    if (hashView && st.isSettingsPage()) ui.settings.openView(hashView, false);
    else if (st.state.activeView) ui.settings.closePanel(false);
  });

  st.loadStorage();

  const startObserver = () => {
    scheduleTick();
    new MutationObserver(scheduleTick).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver, { once: true });
  } else {
    startObserver();
  }
})();
