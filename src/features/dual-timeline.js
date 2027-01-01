(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;

  let homeTab = null;
  let lastDualHost = null;
  let lastDualSidebar = null;

  function getPrimaryColumn() {
    return (
      window.__BetterXD?.getPrimaryColumn?.() ||
      document.querySelector('main, [data-testid="primaryColumn"]')
    );
  }

  function getRightSidebar(primary) {
    return (
      window.__BetterXD?.getRightSidebar?.() ||
      primary?.parentElement?.querySelector(
        ':scope > aside:not(#betterx-second-timeline):not([data-bx-dual-pane])'
      ) ||
      document.querySelector('[data-testid="sidebarColumn"]')
    );
  }

  function getHomeTablist(primary) {
    if (!primary) return null;
    const lists = Array.from(primary.querySelectorAll('[role="tablist"]'));
    let fallback = null;
    for (const list of lists) {
      const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
      if (tabs.length < 2) continue;
      if (tabs.some((tab) => tab.hasAttribute('data-pinned-timeline'))) return list;
      if (!fallback) fallback = list;
    }
    return fallback;
  }

  function getHomeTabs(primary) {
    const list = getHomeTablist(primary);
    return list ? Array.from(list.querySelectorAll('[role="tab"]')) : [];
  }

  function getStickyAncestor(start, stopAt) {
    let node = start;
    while (node && node !== stopAt) {
      const parent = node.parentElement;
      if (!parent || parent === stopAt) return null;
      let position = '';
      try {
        position = getComputedStyle(parent).position;
      } catch {}
      if (position === 'sticky') return parent;
      node = parent;
    }
    return null;
  }

  function findComposerContainer(input, primary, tablist, tab) {
    let node = input;
    const row = input.closest?.('[data-compose-post-id]');
    if (row && primary.contains(row) && !row.closest('[role="article"]')) node = row;

    let current = node;
    while (current.parentElement && current.parentElement !== primary) {
      const parent = current.parentElement;
      if (parent.matches?.('[role="article"], [role="tablist"]')) break;
      if (parent.querySelector?.('[role="article"], [role="tablist"]')) break;
      if (tablist && parent.contains(tablist)) break;
      if (tab && parent.contains(tab)) break;
      current = parent;
    }

    if (
      current === primary ||
      current.contains?.(tab) ||
      (tablist && current.contains?.(tablist)) ||
      current.querySelector?.('[role="article"]')
    ) {
      if (node !== input && node !== primary) return node;
      return null;
    }
    return current;
  }

  function hideEmbeddedHomeHeader() {
    const isHome = location.pathname === '/home';
    document.documentElement.toggleAttribute('data-bx-embedded-home', isHome);
    if (!isHome) return;

    const primary = getPrimaryColumn();
    if (!primary) return;

    const tablist = getHomeTablist(primary);
    const tab = tablist?.querySelector('[role="tab"]') || primary.querySelector('[role="tab"]');
    if (!tab) return;

    const desired = new Set();

    // New X keeps the home tabs inside a sticky header inside main; hide that header.
    const stickyHeader = getStickyAncestor(tablist || tab, primary);
    const headerEl =
      stickyHeader &&
      stickyHeader.contains(tablist || tab) &&
      !stickyHeader.querySelector('[role="article"]')
        ? stickyHeader
        : null;

    if (headerEl) {
      desired.add(headerEl);
    } else if (tablist) {
      desired.add(tablist);
    } else {
      desired.add(tab);
    }

    // New X composer is a textarea (aria-label/placeholder) outside articles.
    // Keep the legacy data-testid lookup as a fallback.
    const composerInputs = [];
    const legacyInput = primary.querySelector('[data-testid="tweetTextarea_0"]');
    if (legacyInput) composerInputs.push(legacyInput);

    const candidates = primary.querySelectorAll(
      'textarea, [contenteditable="true"][role="textbox"], [role="textbox"]'
    );
    for (const input of candidates) {
      if (composerInputs.includes(input)) continue;
      if (input.closest('[role="article"]')) continue;
      if (input.closest('[role="dialog"], [role="alertdialog"]')) continue;
      if (headerEl && headerEl.contains(input)) continue;
      composerInputs.push(input);
    }

    let composerFound = false;
    for (const input of composerInputs) {
      const container = findComposerContainer(input, primary, tablist, tab);
      if (container) {
        desired.add(container);
        composerFound = true;
      }
    }

    // Fallback for the new composer row when its textarea is collapsed/not rendered yet.
    if (!composerFound) {
      const composerRows = primary.querySelectorAll('[data-compose-post-id]');
      for (const row of composerRows) {
        if (row.closest('[role="article"]') || row.closest('[role="dialog"], [role="alertdialog"]')) continue;
        if (headerEl && headerEl.contains(row)) continue;
        const container = findComposerContainer(row, primary, tablist, tab);
        if (container) desired.add(container);
      }
    }

    // Mobile-only top chrome (e.g. main > div.sticky.sm:hidden) is not useful in the iframe.
    const chrome = tablist || tab;
    for (const child of Array.from(primary.children)) {
      if (child === headerEl || child.contains(headerEl) || child.contains(chrome)) continue;
      if (child.querySelector('[role="article"]')) continue;
      const cls = typeof child.className === 'string' ? child.className : '';
      if (cls.includes('sm:hidden') || child.matches?.('header')) desired.add(child);
    }

    for (const el of primary.querySelectorAll('[data-bx-embedded-hidden]')) {
      if (!desired.has(el)) el.removeAttribute('data-bx-embedded-hidden');
    }
    for (const el of desired) {
      if (el && el !== primary) el.setAttribute('data-bx-embedded-hidden', '1');
    }
  }

  function getEmbeddedTabTarget(desiredTabIndex) {
    const primary = getPrimaryColumn();
    const tabs = getHomeTabs(primary);
    return tabs.length > desiredTabIndex ? tabs[desiredTabIndex] : null;
  }

  function markEmbeddedLayout() {
    const primary = getPrimaryColumn();
    if (!primary) return;
    primary.setAttribute('data-bx-embedded-primary', '1');
    if (primary.parentElement) primary.parentElement.setAttribute('data-bx-embedded-host', '1');
    const sidebar = getRightSidebar(primary);
    if (sidebar) {
      sidebar.setAttribute('data-bx-embedded-sidebar', '1');
      sidebar.setAttribute('data-bx-right-sidebar', '1');
    }
  }

  function initEmbeddedMode() {
    document.documentElement?.setAttribute('data-bx-embedded', '1');
    let desiredTabIndex = null;
    let lastAppliedTabIndex = null;

    const m = location.hash.match(/bx-tab=(\d+)/);
    if (m) desiredTabIndex = parseInt(m[1], 10);

    const tickEmbedded = () => {
      st.syncTheme();
      markEmbeddedLayout();
      window.__BetterXFeatures.newAccountDim.applyNewAccountDimming();
      window.__BetterXFeatures.videoDownload.applyVideoDownload();

      hideEmbeddedHomeHeader();

      if (location.pathname === '/home' && desiredTabIndex !== null && lastAppliedTabIndex !== desiredTabIndex) {
        const target = getEmbeddedTabTarget(desiredTabIndex);
        if (target) {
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
      let scheduledTick = false;
      const scheduleTick = () => {
        if (scheduledTick) return;
        scheduledTick = true;
        requestAnimationFrame(() => {
          scheduledTick = false;
          tickEmbedded();
        });
      };
      new MutationObserver(scheduleTick).observe(document.documentElement, {
        childList: true,
        subtree: true,
      });
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
      start();
    }
  }

  function scanHomeTimelineTabs() {
    if (location.pathname !== '/home') return;
    const primary = getPrimaryColumn();
    if (!primary) return;
    const tabEls = getHomeTabs(primary);
    if (tabEls.length < 2) return;
    homeTab = tabEls[0];
    const tabs = tabEls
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
        const frame = pane.querySelector('iframe');
        if (frame) frame.dataset.bxTabIndex = '';
        st.saveSettings({ ...st.state.settings, secondTimelineTabIndex: tab.index });
      });
      bar.insertBefore(chip, reloadBtn);
    }
  }

  function detectDualShell(hostParent) {
    const cls = typeof hostParent.className === 'string' ? hostParent.className : '';
    if (cls.includes('grid-cols-subgrid') || cls.includes('col-start-3')) return 'xds';
    try {
      if (getComputedStyle(hostParent).display === 'grid') return 'classic';
    } catch {}
    if (cls.split(/\s+/).includes('grid')) return 'classic';
    return 'flex';
  }

  function applyDualAttributes(hostParent, sidebar, pane) {
    const root = document.documentElement;
    if (lastDualHost && lastDualHost !== hostParent) lastDualHost.removeAttribute('data-bx-dual-host');
    if (lastDualSidebar && lastDualSidebar !== sidebar) lastDualSidebar.removeAttribute('data-bx-dual-sidebar');

    lastDualHost = hostParent;
    lastDualSidebar = sidebar || null;

    hostParent.setAttribute('data-bx-dual-host', '1');
    if (sidebar) {
      sidebar.setAttribute('data-bx-dual-sidebar', '1');
      sidebar.setAttribute('data-bx-right-sidebar', '1');
    }
    if (pane) {
      pane.setAttribute('data-bx-dual-pane', '1');
      // The pane is another timeline, not the page's right sidebar. A slow
      // first render must not let the generic sidebar fallback tag it hidden.
      pane.removeAttribute('data-bx-right-sidebar');
    }

    const shell = detectDualShell(hostParent);
    if (root.getAttribute('data-bx-dual-shell') !== shell) root.setAttribute('data-bx-dual-shell', shell);
    root.setAttribute('data-bx-dual-active', '1');
  }

  function clearDualAttributes() {
    const root = document.documentElement;
    root?.removeAttribute('data-bx-dual-active');
    root?.removeAttribute('data-bx-dual-shell');
    if (lastDualHost?.isConnected) lastDualHost.removeAttribute('data-bx-dual-host');
    if (lastDualSidebar?.isConnected) lastDualSidebar.removeAttribute('data-bx-dual-sidebar');
    lastDualHost = null;
    lastDualSidebar = null;
    for (const el of document.querySelectorAll('[data-bx-dual-pane]')) el.removeAttribute('data-bx-dual-pane');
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
      clearDualAttributes();
      return;
    }

    const primary = getPrimaryColumn();
    const sidebar = getRightSidebar(primary);
    const hostParent = primary?.parentElement || sidebar?.parentElement;
    if (!hostParent) return;

    const tabIndex = s.secondTimelineTabIndex ?? 1;
    const targetUrl = `${location.origin}/home?lang=${encodeURIComponent(cfg.getPageLang() || '')}#bx-tab=${tabIndex}`;
    const tabs = getAvailableHomeTabs();

    if (existing) {
      if (existing.parentElement !== hostParent) hostParent.appendChild(existing);
      const iframe = existing.querySelector('iframe');
      if (iframe && iframe.dataset.bxTabIndex !== String(tabIndex)) {
        iframe.dataset.bxTabIndex = String(tabIndex);
        selectFrameTab(iframe, tabIndex);
      }
      renderChips(existing, tabs, tabIndex);
      applyDualAttributes(hostParent, sidebar, existing);
      return;
    }

    const pane = document.createElement('aside');
    pane.id = 'betterx-second-timeline';

    const bar = document.createElement('div');
    bar.className = 'bx-deck-bar';

    const reloadBtn = document.createElement('button');
    reloadBtn.type = 'button';
    reloadBtn.className = 'bx-deck-reload';
    reloadBtn.title = cfg.t('reloadSecondTimeline');
    reloadBtn.setAttribute('aria-label', cfg.t('reloadSecondTimeline'));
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
      const raw = iframe.dataset.bxTabIndex;
      if (raw === '' || raw == null) return;
      const current = Number(raw);
      if (Number.isNaN(current) || current === tabIndex) return;
      selectFrameTab(iframe, current);
    });
    iframe.src = targetUrl;

    pane.appendChild(bar);
    pane.appendChild(iframe);
    hostParent.appendChild(pane);
    renderChips(pane, tabs, tabIndex);
    applyDualAttributes(hostParent, sidebar, pane);
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.dualTimeline = {
    initEmbeddedMode,
    scanHomeTimelineTabs,
    getAvailableHomeTabs,
    ensureSecondTimelinePane,
    getRightSidebar,
  };
})();
