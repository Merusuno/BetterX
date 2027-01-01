(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;
  const D = window.__BetterXD;

  function getNav() {
    return D?.getNav?.() || document.querySelector('header[role="banner"] nav[role="navigation"]');
  }

  function getRowLink(row) {
    if (D?.getRowLink) return D.getRowLink(row);
    if (!row) return null;
    if (row.tagName === 'A') return row;
    return row.querySelector('a[href]');
  }

  function getRowMoreButton(row) {
    if (D?.getRowMoreButton) return D.getRowMoreButton(row);
    if (!row) return null;
    if (row.getAttribute?.('data-testid') === 'AppTabBar_More_Menu') return row;
    return row.querySelector?.('button[aria-haspopup="menu"], [data-testid="AppTabBar_More_Menu"]') || null;
  }

  function getNavChildFor(nav, el) {
    if (D?.getRowForChild) return D.getRowForChild(nav, el);
    let row = el;
    while (row && row.parentElement && row.parentElement !== nav) row = row.parentElement;
    return row && row.parentElement === nav ? row : null;
  }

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
    const uses = Array.from(svg.querySelectorAll('use'))
      .map((u) => u.getAttribute('href') || u.getAttribute('xlink:href'))
      .filter(Boolean);
    if (paths.length === 0 && uses.length === 0) return null;
    return { viewBox, paths, uses };
  }

  function getLiveIcon(id) {
    const disc = st.getAccountDiscovery();
    const sharedIcons = st.state.discoveryByAccount.__shared__?.icons || {};
    return disc.icons?.[id] || sharedIcons[id] || null;
  }

  function buildNavIconElement(id, className) {
    const cached = getLiveIcon(id);
    if (
      cached &&
      ((Array.isArray(cached.paths) && cached.paths.length > 0) ||
        (Array.isArray(cached.uses) && cached.uses.length > 0))
    ) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', cached.viewBox || '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      if (className) svg.setAttribute('class', className);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      for (const d of cached.paths || []) {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', d);
        g.appendChild(p);
      }
      for (const href of cached.uses || []) {
        const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        u.setAttribute('href', href);
        g.appendChild(u);
      }
      svg.appendChild(g);
      return svg;
    }
    const item = cfg.NAV_ITEM_MAP[id];
    return cfg.createUiIcon(item?.fallbackIcon || 'dot', className);
  }

  function replaceRowIcons(link, id) {
    if (!link) return;
    const svgs = Array.from(link.querySelectorAll('svg'));
    if (svgs.length === 0) return;
    const host = svgs[0].parentElement;
    const iconClass = svgs[0].getAttribute('class') || '';
    for (const svg of svgs) svg.remove();
    if (!host) return;
    host.style.opacity = '1';
    host.classList.remove('opacity-0');
    host.appendChild(buildNavIconElement(id, iconClass));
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
    const link = el.matches?.('a[href]') ? el : el.querySelector?.('a[href]') || el;
    if (link.getAttribute('data-testid') === 'AppTabBar_More_Menu') return null;
    const customId =
      link.getAttribute('data-bx-custom-nav') ||
      link.getAttribute('data-bx-custom-more') ||
      link.parentElement?.getAttribute('data-bx-custom-nav') ||
      link.parentElement?.getAttribute('data-bx-custom-more');
    if (customId) return customId;
    for (const item of cfg.NAV_ITEMS) {
      if (item.match(link)) return item.id;
    }
    return null;
  }

  function isNavHrefActive(href) {
    if (!href || !href.startsWith('/')) return false;
    return location.pathname === href || location.pathname.startsWith(`${href}/`);
  }

  function clearBadges(link) {
    for (const badge of link.querySelectorAll(
      '[aria-live], [data-testid="unreadBadge"], span[aria-label*="unread"], span[aria-label*="未読"]'
    )) {
      badge.remove();
    }
    for (const span of Array.from(link.querySelectorAll('span'))) {
      if (span.children.length === 0 && /^\d+\+?$/.test((span.textContent || '').trim())) {
        span.remove();
      }
    }
  }

  function setRowLabel(link, labelText, templateLabel) {
    const dataLabel = link.querySelector('[data-label]');
    if (dataLabel) {
      dataLabel.textContent = labelText;
      dataLabel.setAttribute('data-label', labelText);
      return;
    }
    if (templateLabel) {
      const leaves = Array.from(link.querySelectorAll('span, div')).filter(
        (el) =>
          el.children.length === 0 &&
          !el.closest('svg') &&
          (el.textContent || '').trim() === templateLabel
      );
      if (leaves.length > 0) {
        leaves[0].textContent = labelText;
        return;
      }
    }
    const spans = link.querySelectorAll('span');
    if (spans.length > 0) {
      const labelSpan = Array.from(spans).find((s) => (s.textContent || '').trim().length > 0) || spans[0];
      labelSpan.textContent = labelText;
      for (const span of spans) {
        if (span !== labelSpan && span.children.length === 0) span.textContent = '';
      }
      return;
    }
    const leaf = Array.from(link.querySelectorAll('div, span')).find(
      (el) => el.children.length === 0 && !el.closest('svg') && (el.textContent || '').trim().length > 0
    );
    if (leaf) leaf.textContent = labelText;
  }

  function buildCustomSidebarLink(item, templateRow) {
    const row = templateRow.cloneNode(true);
    const link = getRowLink(row);
    if (!link) return row;
    const labelText = getItemDisplayLabel(item.id);
    const href = st.resolveHref(item);

    row.removeAttribute('data-bx-hidden');
    row.removeAttribute('data-testid');
    row.setAttribute('data-bx-custom-nav', item.id);
    link.removeAttribute('data-testid');
    link.removeAttribute('data-bx-hidden');
    link.setAttribute('data-bx-custom-nav', item.id);
    row.setAttribute('data-bx-tpl-cls', link.className);
    row.setAttribute('data-bx-tpl-compact', link.querySelector('span') ? '0' : '1');
    row.setAttribute('data-bx-icon-live', getLiveIcon(item.id) ? '1' : '0');
    link.setAttribute('href', href);
    link.setAttribute('aria-label', labelText);
    if (isNavHrefActive(href)) {
      link.setAttribute('data-bx-nav-active', '1');
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('data-bx-nav-active');
      link.removeAttribute('aria-current');
    }

    if (item.external) {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    } else {
      link.removeAttribute('target');
      link.removeAttribute('rel');
    }

    replaceRowIcons(link, item.id);
    clearBadges(link);
    setRowLabel(link, labelText);

    if (!item.external) {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        st.spaNavigate(st.resolveHref(item));
      });
    }

    return row;
  }

  function buildCustomMoreRow(item, templateRow, nativeSidebarEl) {
    const row = templateRow.cloneNode(true);
    const a = getRowLink(row);
    if (!a) return row;
    const labelText = getItemDisplayLabel(item.id);
    const href = st.resolveHref(item);
    const templateLabel = extractCleanLabel(templateRow);

    row.removeAttribute('data-bx-hidden');
    row.setAttribute('data-bx-custom-more', item.id);
    a.removeAttribute('data-testid');
    a.setAttribute('data-bx-custom-more', item.id);
    a.setAttribute('href', href);
    a.setAttribute('aria-label', labelText);

    if (item.external) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    } else {
      a.removeAttribute('target');
      a.removeAttribute('rel');
    }

    replaceRowIcons(a, item.id);
    clearBadges(a);
    setRowLabel(a, labelText, templateLabel);

    if (!item.external) {
      a.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        if (nativeSidebarEl) nativeSidebarEl.click();
        else st.spaNavigate(st.resolveHref(item));
      });
    }

    return row;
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
      'a[href^="/i/premium-business"]',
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
    const nav = getNav();
    if (!nav) return;

    const s = st.state.settings;
    const sidebarIndexMap = new Map(s.sidebarOrder.map((id, idx) => [id, idx]));
    const nativeById = new Map();
    const customById = new Map();
    let templateRow = null;
    let templateLink = null;
    let moreRow = null;
    const disc = st.getAccountDiscovery();
    let discChanged = false;
    const currentNativeIds = [];

    for (const child of Array.from(nav.children)) {
      const moreBtn = getRowMoreButton(child);
      if (moreBtn) {
        moreRow = child;
        continue;
      }
      const link = getRowLink(child);
      if (!link) continue;
      const customId = child.getAttribute('data-bx-custom-nav') || link.getAttribute('data-bx-custom-nav');
      if (customId) {
        customById.set(customId, child);
        continue;
      }

      const id = identifyNavElement(link);
      if (id) {
        nativeById.set(id, child);
        currentNativeIds.push(id);

        const cleanLabel = extractCleanLabel(child);
        if (cleanLabel && disc.labels[id] !== cleanLabel) {
          disc.labels[id] = cleanLabel;
          discChanged = true;
        }
        const liveSvg = captureLiveSvg(child);
        if (liveSvg && (!disc.icons[id] || disc.icons[id].paths?.[0] !== liveSvg.paths[0] || disc.icons[id].uses?.[0] !== liveSvg.uses?.[0])) {
          disc.icons[id] = liveSvg;
          saveSharedIcon(id, liveSvg);
          discChanged = true;
        }

        if (
          !templateRow &&
          link.tagName === 'A' &&
          !isNavHrefActive(link.getAttribute('href') || '') &&
          (id === 'explore' || id === 'notifications' || id === 'profile' || id === 'home')
        ) {
          templateRow = child;
          templateLink = link;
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
    if (discChanged) st.persistLocal(cfg.DISCOVERY_KEY, st.state.discoveryByAccount);

    if (!templateRow) {
      templateLink = nav.querySelector('a[role="link"], a[href]');
      templateRow = templateLink ? getNavChildFor(nav, templateLink) : null;
    }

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
      const customLink = getRowLink(customEl);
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
        if (needsLiveIconUpgrade && customLink) {
          replaceRowIcons(customLink, id);
          customEl.setAttribute('data-bx-icon-live', '1');
        }
        if (customLink) {
          const href = st.resolveHref(item);
          if (customLink.getAttribute('href') !== href) customLink.setAttribute('href', href);
          if (isNavHrefActive(href)) {
            customLink.setAttribute('data-bx-nav-active', '1');
            customLink.setAttribute('aria-current', 'page');
          } else {
            customLink.removeAttribute('data-bx-nav-active');
            customLink.removeAttribute('aria-current');
          }
        }
      }
    }

    const moreBtn = getRowMoreButton(nav) || nav.querySelector('button[aria-haspopup="menu"], [data-testid="AppTabBar_More_Menu"]');
    if (moreBtn && !moreRow) moreRow = getNavChildFor(nav, moreBtn);

    if (templateRow) {
      for (const id of s.sidebarOrder) {
        const item = cfg.NAV_ITEM_MAP[id];
        if (!item || item.onlyWhenNativePresent || !isItemAvailableForCurrentAccount(id)) continue;
        const isHidden = Boolean(s.hiddenNav[id]) && !item.lockedVisible;
        if (isHidden || nativeById.has(id)) continue;

        let customRow = customById.get(id);
        if (!customRow) {
          customRow = buildCustomSidebarLink(item, templateRow);
          if (moreRow && moreRow.parentElement === nav) nav.insertBefore(customRow, moreRow);
          else nav.appendChild(customRow);
          customById.set(id, customRow);
        }
        const targetOrder = String(sidebarIndexMap.get(id));
        if (customRow.style.order !== targetOrder) customRow.style.order = targetOrder;
      }
    }

    if (moreRow) {
      if (countVisibleMoreItems(nativeById) === 0) {
        moreRow.setAttribute('data-bx-hidden', '1');
      } else {
        moreRow.removeAttribute('data-bx-hidden');
      }
    }
  }

  function applyMoreMenuLayout() {
    const dropdowns = document.querySelectorAll(
      '[role="menu"][data-slot="xds-menu-content"], [data-slot="xds-menu-content"], [data-testid="Dropdown"]'
    );
    const nav = getNav();
    const nativeSidebarMap = new Map();
    if (nav) {
      for (const c of Array.from(nav.children)) {
        const moreBtn = getRowMoreButton(c);
        if (moreBtn) continue;
        const link = getRowLink(c);
        if (!link) continue;
        if (c.hasAttribute('data-bx-custom-nav') || link.hasAttribute('data-bx-custom-nav')) continue;
        const id = identifyNavElement(link);
        if (id) nativeSidebarMap.set(id, link);
      }
    }

    const s = st.state.settings;
    const moreIndexMap = new Map(s.moreOrder.map((id, idx) => [id, idx]));

    for (const dropdown of dropdowns) {
      if (!isMoreDropdown(dropdown)) continue;

      const templateLink =
        dropdown.querySelector('a[href="/settings"]') ||
        dropdown.querySelector('a[data-testid="settings"]') ||
        dropdown.querySelector('a[role="menuitem"][href]') ||
        dropdown.querySelector('a[role="link"]') ||
        dropdown.querySelector('a[href]');
      if (!templateLink) continue;

      const listContainer = findMoreList(dropdown, templateLink);
      if (!listContainer) continue;

      let templateRow = templateLink;
      while (templateRow.parentElement && templateRow.parentElement !== listContainer) {
        templateRow = templateRow.parentElement;
      }
      if (templateRow.parentElement !== listContainer) {
        templateRow = Array.from(listContainer.children).find((c) => c.contains(templateLink)) || null;
      }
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
        const customId = child.getAttribute('data-bx-custom-more') || link.getAttribute('data-bx-custom-more');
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
          if (
            liveSvg &&
            (!disc.icons[id] ||
              disc.icons[id].paths?.[0] !== liveSvg.paths[0] ||
              disc.icons[id].uses?.[0] !== liveSvg.uses?.[0] ||
              !sharedCur)
          ) {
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
        st.persistLocal(cfg.DISCOVERY_KEY, st.state.discoveryByAccount);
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
