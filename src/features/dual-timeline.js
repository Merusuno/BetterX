(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;
  let swCleared = false;

  function initEmbeddedMode() {
    document.documentElement?.setAttribute('data-bx-embedded', '1');
    let desiredTabIndex = null;
    let lastAppliedTabIndex = null;

    const m = location.hash.match(/bx-tab=(\d+)/);
    if (m) desiredTabIndex = parseInt(m[1], 10);

    const tickEmbedded = () => {
      st.syncTheme();

      const ta = document.querySelector('[data-testid="primaryColumn"] [data-testid="tweetTextarea_0"]');
      if (ta) {
        let el = ta.parentElement;
        for (let d = 0; d < 25 && el; d++) {
          if (el.parentElement?.getAttribute('data-testid') === 'primaryColumn') break;
          if (el.querySelector('[data-testid="tweetButtonInline"]')) {
            if (el.parentElement && el.parentElement.children.length > 2) {
              el.setAttribute('data-bx-embedded-composer', '1');
              break;
            }
          }
          el = el.parentElement;
        }
      }

      if (desiredTabIndex !== null && lastAppliedTabIndex !== desiredTabIndex) {
        const tabs = document.querySelectorAll('[data-testid="primaryColumn"] [role="tablist"] [role="tab"]');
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
        tickEmbedded();
      }
    });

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

  function ensureNoServiceWorkerBlocking(callback) {
    if (swCleared || !navigator.serviceWorker?.getRegistrations) {
      callback();
      return;
    }
    swCleared = true;
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {})
      .finally(callback);
  }

  function ensureSecondTimelinePane() {
    const s = st.state.settings;
    const shouldShow =
      location.pathname === '/home' &&
      Boolean(s.right.hideRightSidebarAll) &&
      s.rightHiddenMode === 'second_timeline';

    const existing = document.getElementById('betterx-second-timeline');
    if (!shouldShow) {
      if (existing) existing.remove();
      return;
    }

    const sidebar = document.querySelector('[data-testid="sidebarColumn"]');
    const primary = document.querySelector('[data-testid="primaryColumn"]');
    const hostParent = sidebar?.parentElement || primary?.parentElement;
    if (!hostParent) return;

    const tabIndex = s.secondTimelineTabIndex ?? 1;
    const targetUrl = `${location.origin}/home#bx-tab=${tabIndex}`;
    const tabs = getAvailableHomeTabs();

    if (existing) {
      if (existing.parentElement !== hostParent) hostParent.appendChild(existing);
      const iframe = existing.querySelector('iframe');
      if (iframe && iframe.dataset.bxTabIndex !== String(tabIndex)) {
        iframe.dataset.bxTabIndex = String(tabIndex);
        try {
          iframe.contentWindow?.postMessage({ type: 'bx:select-tab', index: tabIndex }, location.origin);
        } catch {
          iframe.src = targetUrl;
        }
      }
      for (const chip of existing.querySelectorAll('.bx-deck-chip')) {
        chip.classList.toggle('is-active', chip.dataset.bxTabIndex === String(tabIndex));
      }
      return;
    }

    const pane = document.createElement('aside');
    pane.id = 'betterx-second-timeline';

    const bar = document.createElement('div');
    bar.className = 'bx-deck-bar';

    for (const tab of tabs) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `bx-deck-chip${tab.index === tabIndex ? ' is-active' : ''}`;
      chip.dataset.bxTabIndex = String(tab.index);
      chip.textContent = tab.label;
      chip.addEventListener('click', () => {
        st.saveSettings({ ...st.state.settings, secondTimelineTabIndex: tab.index });
      });
      bar.appendChild(chip);
    }

    const reloadBtn = document.createElement('button');
    reloadBtn.type = 'button';
    reloadBtn.className = 'bx-deck-reload';
    reloadBtn.appendChild(cfg.createUiIcon('reload'));
    reloadBtn.addEventListener('click', () => {
      const iframe = pane.querySelector('iframe');
      if (iframe) iframe.src = `${location.origin}/home#bx-tab=${st.state.settings.secondTimelineTabIndex ?? 1}`;
    });
    bar.appendChild(reloadBtn);

    const iframe = document.createElement('iframe');
    iframe.className = 'bx-deck-iframe';
    iframe.dataset.bxTabIndex = String(tabIndex);

    pane.appendChild(bar);
    pane.appendChild(iframe);
    hostParent.appendChild(pane);

    ensureNoServiceWorkerBlocking(() => {
      if (iframe.isConnected) iframe.src = targetUrl;
    });
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.dualTimeline = {
    initEmbeddedMode,
    scanHomeTimelineTabs,
    getAvailableHomeTabs,
    ensureSecondTimelinePane,
  };
})();
