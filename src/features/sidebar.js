(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;

  function extractCleanLabel(el) {
    const spans = Array.from(el.querySelectorAll('span'))
      .map((s) => (s.textContent || '').trim())
      .filter((txt) => txt.length > 0 && !/^\d+\+?$/.test(txt));
    if (spans.length > 0) return spans[spans.length - 1];
    const text = (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
    return text.replace(/^\d+\+?\s+/, '');
  }

  function captureLiveSvg(el) {
    const svg = el.querySelector('svg');
    if (!svg) return null;
    const viewBox = svg.getAttribute('viewBox') || '0 0 24 24';
    const paths = Array.from(svg.querySelectorAll('path'))
      .map((p) => p.getAttribute('d'))
      .filter(Boolean);
    if (paths.length === 0) return null;
    return { viewBox, paths };
  }

  function getLiveIcon(id) {
    const disc = st.getAccountDiscovery();
    const sharedIcons = st.state.discoveryByAccount.__shared__?.icons || {};
    return disc.icons?.[id] || sharedIcons[id] || null;
  }

  function buildNavIconElement(id, className) {
    const cached = getLiveIcon(id);
    if (cached && Array.isArray(cached.paths) && cached.paths.length > 0) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', cached.viewBox || '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      if (className) svg.setAttribute('class', className);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      for (const d of cached.paths) {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', d);
        g.appendChild(p);
      }
      svg.appendChild(g);
      return svg;
    }
    const item = cfg.NAV_ITEM_MAP[id];
    return cfg.createUiIcon(item?.fallbackIcon || 'dot', className);
  }

  function saveSharedIcon(id, liveSvg) {
    if (!st.state.discoveryByAccount.__shared__) {
      st.state.discoveryByAccount.__shared__ = { icons: {} };
    }
    if (!st.state.discoveryByAccount.__shared__.icons) {
      st.state.discoveryByAccount.__shared__.icons = {};
    }
    st.state.discoveryByAccount.__shared__.icons[id] = liveSvg;
  }

  function getItemDisplayLabel(id) {
    const disc = st.getAccountDiscovery();
    if (disc.labels && disc.labels[id]) return disc.labels[id];
    const item = cfg.NAV_ITEM_MAP[id];
    return item ? cfg.getDefaultItemLabel(item) : id;
  }

  function isItemAvailableForCurrentAccount(id) {
    const item = cfg.NAV_ITEM_MAP[id];
    if (!item) return false;
    if (item.lockedVisible || item.onlyWhenNativePresent || item.defaultZone === 'more') return true;

    const disc = st.getAccountDiscovery();
    const hasDiscoveredSidebar = disc.sidebarIds && disc.sidebarIds.length > 0;

    if (hasDiscoveredSidebar) {
      return disc.sidebarIds.includes(id) || (disc.moreIds && disc.moreIds.includes(id));
    }
    return true;
  }

  function identifyNavElement(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return null;
    if (el.getAttribute('data-testid') === 'AppTabBar_More_Menu') return null;
    const customId = el.getAttribute('data-bx-custom-nav') || el.getAttribute('data-bx-custom-more');
    if (customId) return customId;
    for (const item of cfg.NAV_ITEMS) {
      if (item.match(el)) return item.id;
    }
    return null;
  }

  function isNavHrefActive(href) {
    if (!href || !href.startsWith('/')) return false;
    return location.pathname === href || location.pathname.startsWith(`${href}/`);
  }

  function buildCustomSidebarLink(item, templateLink) {
    const a = templateLink.cloneNode(true);
    const labelText = getItemDisplayLabel(item.id);
    const href = st.resolveHref(item);
    const disc = st.getAccountDiscovery();

    a.removeAttribute('data-testid');
    a.removeAttribute('data-bx-hidden');
    a.setAttribute('data-bx-custom-nav', item.id);
    a.setAttribute('data-bx-tpl-cls', templateLink.className);
    a.setAttribute('data-bx-tpl-compact', templateLink.querySelector('span') ? '0' : '1');
    a.setAttribute('data-bx-icon-live', getLiveIcon(item.id) ? '1' : '0');
    a.setAttribute('href', href);
    a.setAttribute('aria-label', labelText);
    if (isNavHrefActive(href)) a.setAttribute('data-bx-nav-active', '1');
    else a.removeAttribute('data-bx-nav-active');

    if (item.external) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    } else {
      a.removeAttribute('target');
      a.removeAttribute('rel');
    }

    const oldSvg = a.querySelector('svg');
    if (oldSvg) {
      oldSvg.replaceWith(buildNavIconElement(item.id, oldSvg.getAttribute('class') || ''));
    }

    for (const badge of a.querySelectorAll('[aria-live], [data-testid="unreadBadge"]')) {
      badge.remove();
    }

    const spans = a.querySelectorAll('span');
    if (spans.length > 0) {
      spans[0].textContent = labelText;
      for (let i = 1; i < spans.length; i++) spans[i].textContent = '';
    }

    if (!item.external) {
      a.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        st.spaNavigate(st.resolveHref(item));
      });
    }

    return a;
  }

  function buildCustomMoreRow(item, templateRow, nativeSidebarEl) {
    const row = templateRow.cloneNode(true);
    const a = getRowLink(row);
    const labelText = getItemDisplayLabel(item.id);
    const href = st.resolveHref(item);

    row.removeAttribute('data-bx-hidden');
    a.removeAttribute('data-testid');
    a.setAttribute('data-bx-custom-more', item.id);
    a.setAttribute('href', href);

    if (item.external) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    } else {
      a.removeAttribute('target');
      a.removeAttribute('rel');
    }

    const oldSvg = a.querySelector('svg');
    if (oldSvg) {
      oldSvg.replaceWith(buildNavIconElement(item.id, oldSvg.getAttribute('class') || ''));
    }

    const spans = a.querySelectorAll('span');
    if (spans.length > 0) {
      spans[0].textContent = labelText;
      for (let i = 1; i < spans.length; i++) spans[i].textContent = '';
    }

    if (!item.external) {
      a.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        if (nativeSidebarEl) nativeSidebarEl.click();
        else st.spaNavigate(st.resolveHref(item));
      });
    }

    return row;
  }

  function getRowLink(row) {
    if (row.tagName === 'A') return row;
    return row.querySelector('a[href]');
  }

  function findMoreList(dropdown, anchorLink) {
    for (let el = anchorLink.parentElement; el && dropdown.contains(el); el = el.parentElement) {
      const ids = new Set();
      for (const link of el.querySelectorAll('a[href]')) {
        const id = identifyNavElement(link);
        if (id) ids.add(id);
      }
      if (ids.size >= 2) return el;
    }
    return anchorLink.parentElement;
  }

  function isMoreDropdown(dropdown) {
    if (dropdown.querySelector('a[data-testid="settings"], a[href="/settings"]')) return true;
    const markers = [
      'a[href="/i/spaces/start"]',
      'a[href^="/i/jf/creators"]',
      'a[href^="/i/verified-orgs-signup"]',
      'a[href^="https://ads.x.com"]',
      'a[href^="/compose/articles"]',
    ];
    let hits = 0;
    for (const sel of markers) if (dropdown.querySelector(sel)) hits++;
    return hits >= 2;
  }

  function countVisibleMoreItems(nativeNavIds) {
    const s = st.state.settings;
    let count = 0;
    for (const id of s.moreOrder) {
      const item = cfg.NAV_ITEM_MAP[id];
      if (!item || !isItemAvailableForCurrentAccount(id)) continue;
      if (item.onlyWhenNativePresent && !nativeNavIds.has(id)) continue;
      const isHidden = Boolean(s.hiddenNav[id]) && !item.lockedVisible;
      if (!isHidden) count++;
    }
    return count;
  }

  function applyNavLayout() {
    const nav = document.querySelector('header[role="banner"] nav[role="navigation"]');
    if (!nav) return;

    const s = st.state.settings;
    const sidebarIndexMap = new Map(s.sidebarOrder.map((id, idx) => [id, idx]));
    const nativeById = new Map();
    const customById = new Map();
    let templateLink = null;
    const disc = st.getAccountDiscovery();
    let discChanged = false;
    const currentNativeIds = [];

    for (const child of Array.from(nav.children)) {
      if (child.getAttribute('data-testid') === 'AppTabBar_More_Menu') continue;

      const customId = child.getAttribute('data-bx-custom-nav');
      if (customId) {
        customById.set(customId, child);
        continue;
      }

      const id = identifyNavElement(child);
      if (id) {
        nativeById.set(id, child);
        currentNativeIds.push(id);

        const cleanLabel = extractCleanLabel(child);
        if (cleanLabel && disc.labels[id] !== cleanLabel) {
          disc.labels[id] = cleanLabel;
          discChanged = true;
        }
        const liveSvg = captureLiveSvg(child);
        if (liveSvg && (!disc.icons[id] || disc.icons[id].paths[0] !== liveSvg.paths[0])) {
          disc.icons[id] = liveSvg;
          saveSharedIcon(id, liveSvg);
          discChanged = true;
        }

        if (
          !templateLink &&
          child.tagName === 'A' &&
          !isNavHrefActive(child.getAttribute('href') || '') &&
          (id === 'explore' || id === 'notifications' || id === 'profile' || id === 'home')
        ) {
          templateLink = child;
        }
      }
    }

    if (currentNativeIds.length >= 3) {
      const nextIds = Array.from(new Set(currentNativeIds));
      if (nextIds.join(',') !== disc.sidebarIds.join(',')) {
        disc.sidebarIds = nextIds;
        discChanged = true;
      }
    }
    if (discChanged) st.persistDiscovery();

    if (!templateLink) templateLink = nav.querySelector('a[role="link"]');

    for (const [id, el] of nativeById.entries()) {
      const inSidebar = sidebarIndexMap.has(id);
      const isHidden = Boolean(s.hiddenNav[id]) && !cfg.NAV_ITEM_MAP[id]?.lockedVisible;
      if (inSidebar && !isHidden) {
        el.removeAttribute('data-bx-hidden');
        const targetOrder = String(sidebarIndexMap.get(id));
        if (el.style.order !== targetOrder) el.style.order = targetOrder;
      } else {
        el.setAttribute('data-bx-hidden', '1');
      }
    }

    const tplCompact = templateLink ? (templateLink.querySelector('span') ? '0' : '1') : '0';
    const tplCls = templateLink ? templateLink.className : '';

    for (const [id, customEl] of customById.entries()) {
      const item = cfg.NAV_ITEM_MAP[id];
      const shouldExist =
        item &&
        !item.onlyWhenNativePresent &&
        isItemAvailableForCurrentAccount(id) &&
        sidebarIndexMap.has(id) &&
        !nativeById.has(id) &&
        (!s.hiddenNav[id] || item.lockedVisible);
      const layoutChanged =
        templateLink &&
        (customEl.getAttribute('data-bx-tpl-compact') !== tplCompact ||
          customEl.getAttribute('data-bx-tpl-cls') !== tplCls);
      const needsLiveIconUpgrade =
        customEl.getAttribute('data-bx-icon-live') !== '1' && Boolean(getLiveIcon(id));

      if (!shouldExist || layoutChanged) {
        customEl.remove();
        customById.delete(id);
      } else {
        if (needsLiveIconUpgrade) {
          const oldSvg = customEl.querySelector('svg');
          if (oldSvg) {
            oldSvg.replaceWith(buildNavIconElement(id, oldSvg.getAttribute('class') || ''));
            customEl.setAttribute('data-bx-icon-live', '1');
          }
        }
        const href = st.resolveHref(item);
        if (isNavHrefActive(href)) customEl.setAttribute('data-bx-nav-active', '1');
        else customEl.removeAttribute('data-bx-nav-active');
      }
    }

    const moreBtn = nav.querySelector('[data-testid="AppTabBar_More_Menu"]');
    if (templateLink) {
      for (const id of s.sidebarOrder) {
        const item = cfg.NAV_ITEM_MAP[id];
        if (!item || item.onlyWhenNativePresent || !isItemAvailableForCurrentAccount(id)) continue;
        const isHidden = Boolean(s.hiddenNav[id]) && !item.lockedVisible;
        if (isHidden || nativeById.has(id)) continue;

        let customEl = customById.get(id);
        if (!customEl) {
          customEl = buildCustomSidebarLink(item, templateLink);
          if (moreBtn && moreBtn.parentElement === nav) nav.insertBefore(customEl, moreBtn);
          else nav.appendChild(customEl);
          customById.set(id, customEl);
        }
        const targetOrder = String(sidebarIndexMap.get(id));
        if (customEl.style.order !== targetOrder) customEl.style.order = targetOrder;
      }
    }

    if (moreBtn) {
      const hasMissingMoreIcon = s.sidebarOrder.some(
        (id) => cfg.NAV_ITEM_MAP[id]?.defaultZone === 'more' && !getLiveIcon(id)
      );
      if (countVisibleMoreItems(nativeById) === 0 && !hasMissingMoreIcon) {
        moreBtn.setAttribute('data-bx-hidden', '1');
      } else {
        moreBtn.removeAttribute('data-bx-hidden');
      }
    }
  }

  function applyMoreMenuLayout() {
    const dropdowns = document.querySelectorAll('[data-testid="Dropdown"]');
    const nav = document.querySelector('header[role="banner"] nav[role="navigation"]');
    const nativeSidebarMap = new Map();
    if (nav) {
      for (const c of Array.from(nav.children)) {
        if (!c.hasAttribute('data-bx-custom-nav')) {
          const id = identifyNavElement(c);
          if (id) nativeSidebarMap.set(id, c);
        }
      }
    }

    const s = st.state.settings;
    const moreIndexMap = new Map(s.moreOrder.map((id, idx) => [id, idx]));

    for (const dropdown of dropdowns) {
      if (!isMoreDropdown(dropdown)) continue;

      const templateLink =
        dropdown.querySelector('a[data-testid="settings"]') ||
        dropdown.querySelector('a[href="/settings"]') ||
        dropdown.querySelector('a[role="link"]');
      if (!templateLink) continue;

      const listContainer = findMoreList(dropdown, templateLink);
      if (!listContainer) continue;
      const templateRow = Array.from(listContainer.children).find((c) => c.contains(templateLink));
      if (!templateRow) continue;
      listContainer.setAttribute('data-bx-more-list', '1');

      const nativeById = new Map();
      const customById = new Map();
      const disc = st.getAccountDiscovery();
      let discChanged = false;
      const currentMoreIds = [];

      for (const child of Array.from(listContainer.children)) {
        const link = getRowLink(child);
        if (!link) continue;
        const customId = link.getAttribute('data-bx-custom-more');
        if (customId) {
          customById.set(customId, child);
          continue;
        }
        const id = identifyNavElement(link);
        if (id) {
          nativeById.set(id, child);
          currentMoreIds.push(id);
          const cleanLabel = extractCleanLabel(child);
          if (cleanLabel && disc.labels[id] !== cleanLabel) {
            disc.labels[id] = cleanLabel;
            discChanged = true;
          }
          const liveSvg = captureLiveSvg(child);
          const sharedCur = st.state.discoveryByAccount.__shared__?.icons?.[id];
          if (liveSvg && (!disc.icons[id] || disc.icons[id].paths[0] !== liveSvg.paths[0] || !sharedCur)) {
            disc.icons[id] = liveSvg;
            saveSharedIcon(id, liveSvg);
            discChanged = true;
          }
        }
      }

      if (currentMoreIds.length > 0) {
        const merged = Array.from(new Set([...(disc.moreIds || []), ...currentMoreIds]));
        if (merged.join(',') !== (disc.moreIds || []).join(',')) {
          disc.moreIds = merged;
          discChanged = true;
        }
      }
      if (discChanged) {
        st.persistDiscovery();
        applyNavLayout();
      }

      for (const [id, el] of nativeById.entries()) {
        const inMore = moreIndexMap.has(id);
        const isHidden = Boolean(s.hiddenNav[id]) && !cfg.NAV_ITEM_MAP[id]?.lockedVisible;
        if (inMore && !isHidden) {
          el.removeAttribute('data-bx-hidden');
          const targetOrder = String(moreIndexMap.get(id));
          if (el.style.order !== targetOrder) el.style.order = targetOrder;
        } else {
          el.setAttribute('data-bx-hidden', '1');
        }
      }

      for (const [id, customEl] of customById.entries()) {
        const item = cfg.NAV_ITEM_MAP[id];
        const shouldExist =
          item &&
          moreIndexMap.has(id) &&
          !nativeById.has(id) &&
          isItemAvailableForCurrentAccount(id) &&
          (!item.onlyWhenNativePresent || nativeSidebarMap.has(id)) &&
          (!s.hiddenNav[id] || item.lockedVisible);
        if (!shouldExist) {
          customEl.remove();
          customById.delete(id);
        }
      }

      for (const id of s.moreOrder) {
        const item = cfg.NAV_ITEM_MAP[id];
        if (!item || !isItemAvailableForCurrentAccount(id)) continue;
        if (item.onlyWhenNativePresent && !nativeSidebarMap.has(id)) continue;
        const isHidden = Boolean(s.hiddenNav[id]) && !item.lockedVisible;
        if (isHidden || nativeById.has(id)) continue;

        let customEl = customById.get(id);
        if (!customEl) {
          customEl = buildCustomMoreRow(item, templateRow, nativeSidebarMap.get(id) || null);
          listContainer.appendChild(customEl);
          customById.set(id, customEl);
        }
        const targetOrder = String(moreIndexMap.get(id));
        if (customEl.style.order !== targetOrder) customEl.style.order = targetOrder;
      }
    }
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.sidebar = {
    applyNavLayout,
    applyMoreMenuLayout,
    buildNavIconElement,
    getItemDisplayLabel,
    isItemAvailableForCurrentAccount,
  };
})();
