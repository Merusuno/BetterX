(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;

  let homeTab = null;

  function hideEmbeddedHomeHeader() {
    const isHome = location.pathname === '/home';
    document.documentElement.toggleAttribute('data-bx-embedded-home', isHome);
    if (!isHome) return;

    const primary = document.querySelector('[data-testid="primaryColumn"]');
    const tab = primary?.querySelector('[role="tab"]');
    if (!tab) return;

    const hide = (start, isBoundary) => {
      if (!start || start.closest('[data-bx-embedded-hidden]')) return;
      let el = start;
      while (el.parentElement !== primary && !isBoundary(el.parentElement)) el = el.parentElement;
      if (el.parentElement !== primary) el.setAttribute('data-bx-embedded-hidden', '1');
    };
    hide(tab, (parent) => getComputedStyle(parent).position === 'sticky');
    hide(primary.querySelector('[data-testid="tweetTextarea_0"]'), (parent) => parent.contains(tab));
  }

  function initEmbeddedMode() {
    document.documentElement?.setAttribute('data-bx-embedded', '1');
    let desiredTabIndex = null;
    let lastAppliedTabIndex = null;

    const m = location.hash.match(/bx-tab=(\d+)/);
    if (m) desiredTabIndex = parseInt(m[1], 10);

    const tickEmbedded = () => {
      st.syncTheme();
      window.__BetterXFeatures.newAccountDim.applyNewAccountDimming();
      window.__BetterXFeatures.videoDownload.applyVideoDownload();

      hideEmbeddedHomeHeader();

      if (location.pathname === '/home' && desiredTabIndex !== null && lastAppliedTabIndex !== desiredTabIndex) {
        const tabs = document.querySelectorAll('[data-testid="primaryColumn"] [role="tablist"] div[role="tab"]');
        if (tabs.length > desiredTabIndex) {
          const target = tabs[desiredTabIndex];
          if (target.getAttribute('aria-selected') !== 'true') target.click();
          lastAppliedTabIndex = desiredTabIndex;
        }
      }
    };

    window.addEventListener('message', (event) => {
      if (event.origin !== location.origin) return;
      if (event.data?.type === 'bx:select-tab' && typeof event.data.index === 'number') {
        desiredTabIndex = event.data.index;
        lastAppliedTabIndex = null;
        if (location.pathname === '/home') window.scrollTo(0, 0);
        else st.spaNavigate('/home');
        tickEmbedded();
      }
    });

    st.onStateChange(tickEmbedded);
    st.loadStorage();

    const start = () => {
      tickEmbedded();
      new MutationObserver(() => requestAnimationFrame(tickEmbedded)).observe(
        document.documentElement,
        { childList: true, subtree: true }
      );
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
      start();
    }
  }

  function scanHomeTimelineTabs() {
    if (location.pathname !== '/home') return;
    const tabEls = document.querySelectorAll('[data-testid="primaryColumn"] [role="tablist"] [role="tab"]');
    if (tabEls.length < 2) return;
    homeTab = tabEls[0];
    const tabs = Array.from(tabEls)
      .map((el, index) => ({ index, label: (el.innerText || '').trim() }))
      .filter((item) => item.label.length > 0);

    if (tabs.length >= 2 && JSON.stringify(tabs) !== JSON.stringify(st.state.cachedHomeTabs)) {
      st.state.cachedHomeTabs = tabs;
      st.persistHomeTabsCache();
    }
  }

  function getAvailableHomeTabs() {
    if (st.state.cachedHomeTabs.length >= 2) return st.state.cachedHomeTabs;
    return [
      { index: 0, label: 'For you' },
      { index: 1, label: 'Following' },
    ];
  }

  function selectFrameTab(iframe, index) {
    iframe.contentWindow?.postMessage({ type: 'bx:select-tab', index }, location.origin);
  }

  function renderChips(pane, tabs, tabIndex) {
    const bar = pane.querySelector('.bx-deck-bar');
    const chipsKey = JSON.stringify([tabs, tabIndex]);
    if (bar.dataset.bxChips === chipsKey) return;
    bar.dataset.bxChips = chipsKey;

    for (const chip of bar.querySelectorAll('.bx-deck-chip')) chip.remove();
    const reloadBtn = bar.querySelector('.bx-deck-reload');
    for (const tab of tabs) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `bx-deck-chip${tab.index === tabIndex ? ' is-active' : ''}`;
      chip.textContent = tab.label;
      chip.addEventListener('click', () => {
        pane.querySelector('iframe').dataset.bxTabIndex = '';
        st.saveSettings({ ...st.state.settings, secondTimelineTabIndex: tab.index });
      });
      bar.insertBefore(chip, reloadBtn);
    }
  }

  function ensureSecondTimelinePane() {
    const s = st.state.settings;
    const existing = document.getElementById('betterx-second-timeline');
    const isHomeBehindDialog = Boolean(existing && homeTab?.isConnected);
    const shouldShow =
      (location.pathname === '/home' || isHomeBehindDialog) &&
      Boolean(s.right.hideRightSidebarAll) &&
      s.rightHiddenMode === 'second_timeline';

    if (!shouldShow) {
      if (existing) existing.remove();
      return;
    }

    const sidebar = document.querySelector('[data-testid="sidebarColumn"]');
    const primary = document.querySelector('[data-testid="primaryColumn"]');
    const hostParent = sidebar?.parentElement || primary?.parentElement;
    if (!hostParent) return;

    const tabIndex = s.secondTimelineTabIndex ?? 1;
    const targetUrl = `${location.origin}/home?lang=${cfg.getPageLang()}#bx-tab=${tabIndex}`;
    const tabs = getAvailableHomeTabs();

    if (existing) {
      if (existing.parentElement !== hostParent) hostParent.appendChild(existing);
      const iframe = existing.querySelector('iframe');
      if (iframe && iframe.dataset.bxTabIndex !== String(tabIndex)) {
        iframe.dataset.bxTabIndex = String(tabIndex);
        selectFrameTab(iframe, tabIndex);
      }
      renderChips(existing, tabs, tabIndex);
      return;
    }

    const pane = document.createElement('aside');
    pane.id = 'betterx-second-timeline';

    const bar = document.createElement('div');
    bar.className = 'bx-deck-bar';

    const reloadBtn = document.createElement('button');
    reloadBtn.type = 'button';
    reloadBtn.className = 'bx-deck-reload';
    reloadBtn.appendChild(cfg.createUiIcon('reload'));
    reloadBtn.addEventListener('click', () => {
      pane.remove();
      ensureSecondTimelinePane();
    });
    bar.appendChild(reloadBtn);

    const iframe = document.createElement('iframe');
    iframe.className = 'bx-deck-iframe';
    iframe.dataset.bxTabIndex = String(tabIndex);
    iframe.addEventListener('load', () => {
      iframe.classList.add('is-loaded');
      const current = iframe.dataset.bxTabIndex;
      if (current !== String(tabIndex)) selectFrameTab(iframe, Number(current));
    });
    iframe.src = targetUrl;

    pane.appendChild(bar);
    pane.appendChild(iframe);
    hostParent.appendChild(pane);
    renderChips(pane, tabs, tabIndex);
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.dualTimeline = {
    initEmbeddedMode,
    scanHomeTimelineTabs,
    getAvailableHomeTabs,
    ensureSecondTimelinePane,
  };
})();
