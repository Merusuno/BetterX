(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;

  function parseViewFromHash() {
    if (location.hash === '#betterx') return 'home';
    if (location.hash === '#betterx/sidebar') return 'sidebar';
    if (location.hash === '#betterx/right') return 'right';
    if (location.hash === '#betterx/profile') return 'profile';
    return null;
  }

  function hashForView(view) {
    if (view === 'home') return '#betterx';
    if (view === 'sidebar') return '#betterx/sidebar';
    if (view === 'right') return '#betterx/right';
    if (view === 'profile') return '#betterx/profile';
    return '';
  }

  function buildPanelHeader(titleText, options = {}) {
    const header = document.createElement('div');
    header.className = 'bx-panel-header';

    const left = document.createElement('div');
    left.className = 'bx-panel-header-left';

    if (options.showBack) {
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'bx-icon-btn';
      backBtn.setAttribute('aria-label', cfg.t('back'));
      backBtn.appendChild(cfg.createUiIcon('back'));
      backBtn.addEventListener('click', options.onBack);
      left.appendChild(backBtn);
    }

    const title = document.createElement('h2');
    title.className = 'bx-panel-title';
    title.textContent = titleText;
    left.appendChild(title);

    header.appendChild(left);

    if (options.onReset) {
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'bx-reset-btn';
      resetBtn.textContent = cfg.t('resetDefault');
      resetBtn.addEventListener('click', options.onReset);
      header.appendChild(resetBtn);
    }

    return header;
  }

  function buildToggleRow(labelText, descText, checked, dataAttrName, dataAttrVal, onChange) {
    const row = document.createElement('label');
    row.className = 'bx-setting-row';

    const textWrap = document.createElement('div');
    textWrap.className = 'bx-setting-text';

    const labelEl = document.createElement('span');
    labelEl.className = 'bx-setting-label';
    labelEl.textContent = labelText;

    const descEl = document.createElement('span');
    descEl.className = 'bx-setting-desc';
    descEl.textContent = descText;

    textWrap.appendChild(labelEl);
    textWrap.appendChild(descEl);

    const switchWrap = document.createElement('span');
    switchWrap.className = 'bx-switch';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = Boolean(checked);
    if (dataAttrName) input.setAttribute(dataAttrName, dataAttrVal);
    input.addEventListener('change', () => onChange(input.checked));

    const track = document.createElement('span');
    track.className = 'bx-switch-track';

    switchWrap.appendChild(input);
    switchWrap.appendChild(track);

    row.appendChild(textWrap);
    row.appendChild(switchWrap);
    return row;
  }

  function buildHomeView(isSingleColumn) {
    const frag = document.createDocumentFragment();
    frag.appendChild(
      buildPanelHeader('Better X', {
        showBack: isSingleColumn,
        onBack: () => closePanel(true),
      })
    );

    const intro = document.createElement('div');
    intro.className = 'bx-panel-intro';
    intro.textContent = cfg.t('homeIntro');
    frag.appendChild(intro);

    const list = document.createElement('div');
    list.className = 'bx-pivot-list';

    const pivots = [
      { id: 'sidebar', icon: 'sidebar_customize', title: cfg.t('pivotSidebarTitle'), desc: cfg.t('pivotSidebarDesc') },
      { id: 'right', icon: 'right_panel', title: cfg.t('pivotRightTitle'), desc: cfg.t('pivotRightDesc') },
      { id: 'profile', icon: 'profile_clean', title: cfg.t('pivotProfileTitle'), desc: cfg.t('pivotProfileDesc') },
    ];

    for (const p of pivots) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'bx-pivot-row';
      row.setAttribute('data-bx-pivot', p.id);

      const iconWrap = document.createElement('div');
      iconWrap.className = 'bx-pivot-icon';
      iconWrap.appendChild(cfg.createUiIcon(p.icon));

      const body = document.createElement('div');
      body.className = 'bx-pivot-body';

      const title = document.createElement('div');
      title.className = 'bx-pivot-title';
      title.textContent = p.title;

      const desc = document.createElement('div');
      desc.className = 'bx-pivot-desc';
      desc.textContent = p.desc;

      body.appendChild(title);
      body.appendChild(desc);

      row.appendChild(iconWrap);
      row.appendChild(body);
      row.appendChild(cfg.createUiIcon('chevron_right', 'bx-pivot-chevron'));
      row.addEventListener('click', () => openView(p.id, true));
      list.appendChild(row);
    }

    frag.appendChild(list);
    return frag;
  }

  function buildSidebarEditorView(panel) {
    const frag = document.createDocumentFragment();
    const editor = window.__BetterXUI.sidebarEditor;
    const s = st.state.settings;

    frag.appendChild(
      buildPanelHeader(cfg.t('pivotSidebarTitle'), {
        showBack: true,
        onBack: () => openView('home', true),
        onReset: () => {
          const def = cfg.createDefaultSettings();
          st.saveSettings({
            ...st.state.settings,
            sidebarOrder: def.sidebarOrder,
            moreOrder: def.moreOrder,
            hiddenNav: def.hiddenNav,
          });
          rerenderIfOpen();
          st.showToast(cfg.t('sidebarResetToast'));
        },
      })
    );

    const intro = document.createElement('div');
    intro.className = 'bx-panel-intro';
    intro.textContent = cfg.t('sidebarIntro');
    frag.appendChild(intro);

    frag.appendChild(
      editor.buildEditorSection('sidebar', cfg.t('sectionSidebar'), 'sidebar_customize', s.sidebarOrder, panel, rerenderIfOpen)
    );
    frag.appendChild(
      editor.buildEditorSection('more', cfg.t('sectionMore'), 'more', s.moreOrder, panel, rerenderIfOpen)
    );

    return frag;
  }

  function buildRightSidebarView() {
    const frag = document.createDocumentFragment();
    const s = st.state.settings;
    const dual = window.__BetterXFeatures.dualTimeline;

    frag.appendChild(
      buildPanelHeader(cfg.t('pivotRightTitle'), {
        showBack: true,
        onBack: () => openView('home', true),
        onReset: () => {
          const def = cfg.createDefaultSettings();
          st.saveSettings({
            ...st.state.settings,
            right: def.right,
            rightHiddenMode: def.rightHiddenMode,
            secondTimelineTabIndex: def.secondTimelineTabIndex,
            newAccountDimDays: def.newAccountDimDays,
          });
          rerenderIfOpen();
          st.showToast(cfg.t('rightResetToast'));
        },
      })
    );

    const intro = document.createElement('div');
    intro.className = 'bx-panel-intro';
    intro.textContent = cfg.t('rightIntro');
    frag.appendChild(intro);

    const newAccSec = document.createElement('div');
    newAccSec.className = 'bx-section';
    const nHead = document.createElement('div');
    nHead.className = 'bx-section-header';
    nHead.innerHTML = `<h3 class="bx-section-title">${cfg.t('newAccSectionTitle')}</h3><p class="bx-section-desc">${cfg.t('newAccSectionDesc')}</p>`;
    newAccSec.appendChild(nHead);

    const nCfg = document.createElement('div');
    nCfg.className = 'bx-second-config';

    const dayChips = document.createElement('div');
    dayChips.className = 'bx-preset-chips';
    for (const d of [0, 7, 30, 90, 180, 365]) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `bx-deck-chip${s.newAccountDimDays === d ? ' is-active' : ''}`;
      chip.textContent = d === 0 ? cfg.t('newAccOff') : cfg.t('newAccDays', d);
      chip.addEventListener('click', () => {
        st.saveSettings({ ...st.state.settings, newAccountDimDays: d });
        rerenderIfOpen();
      });
      dayChips.appendChild(chip);
    }
    nCfg.appendChild(dayChips);

    const dayInputRow = document.createElement('div');
    dayInputRow.className = 'bx-custom-url-row';
    const dayInput = document.createElement('input');
    dayInput.type = 'number';
    dayInput.min = '0';
    dayInput.className = 'bx-text-input';
    dayInput.value = String(s.newAccountDimDays || 0);
    dayInput.placeholder = cfg.t('newAccCustomPlaceholder');
    const dayApply = document.createElement('button');
    dayApply.type = 'button';
    dayApply.className = 'bx-primary-btn';
    dayApply.textContent = cfg.t('applyBtn');
    dayApply.addEventListener('click', () => {
      const val = Math.max(0, parseInt(dayInput.value, 10) || 0);
      st.saveSettings({ ...st.state.settings, newAccountDimDays: val });
      rerenderIfOpen();
    });
    dayInputRow.appendChild(dayInput);
    dayInputRow.appendChild(dayApply);
    nCfg.appendChild(dayInputRow);
    newAccSec.appendChild(nCfg);
    frag.appendChild(newAccSec);

    const rightSec = document.createElement('div');
    rightSec.className = 'bx-section';
    const rHead = document.createElement('div');
    rHead.className = 'bx-section-header';
    rHead.innerHTML = `<h3 class="bx-section-title">${cfg.t('rightSectionTitle')}</h3><p class="bx-section-desc">${cfg.t('rightSectionDesc')}</p>`;
    rightSec.appendChild(rHead);

    for (const item of cfg.RIGHT_ITEMS.filter((i) => i.section === 'right')) {
      const [label, desc] = cfg.t(item.key);
      rightSec.appendChild(
        buildToggleRow(label, desc, s.right[item.key], 'data-bx-right-key', item.key, (checked) => {
          st.saveSettings({
            ...st.state.settings,
            right: { ...st.state.settings.right, [item.key]: checked },
          });
          if (item.key === 'hideRightSidebarAll') rerenderIfOpen();
        })
      );
    }
    frag.appendChild(rightSec);

    const layoutSec = document.createElement('div');
    layoutSec.className = 'bx-section';
    const lHead = document.createElement('div');
    lHead.className = 'bx-section-header';
    lHead.innerHTML = `<h3 class="bx-section-title">${cfg.t('rightLayoutTitle')}</h3><p class="bx-section-desc">${cfg.t('rightLayoutDesc')}</p>`;
    layoutSec.appendChild(lHead);

    const radioGroup = document.createElement('div');
    radioGroup.className = 'bx-radio-group';

    for (const m of [
      { value: 'default', label: cfg.t('layoutDefault') },
      { value: 'expand', label: cfg.t('layoutExpand') },
      { value: 'second_timeline', label: cfg.t('layoutSecond') },
    ]) {
      const row = document.createElement('label');
      row.className = 'bx-radio-row';

      const text = document.createElement('span');
      text.className = 'bx-setting-label';
      text.textContent = m.label;

      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'bx-right-mode';
      radio.value = m.value;
      radio.checked = s.rightHiddenMode === m.value;
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        st.saveSettings({
          ...st.state.settings,
          rightHiddenMode: m.value,
          right:
            m.value !== 'default'
              ? { ...st.state.settings.right, hideRightSidebarAll: true }
              : st.state.settings.right,
        });
        rerenderIfOpen();
      });

      row.appendChild(text);
      row.appendChild(radio);
      radioGroup.appendChild(row);
    }
    layoutSec.appendChild(radioGroup);

    if (s.rightHiddenMode === 'second_timeline') {
      const secondCfg = document.createElement('div');
      secondCfg.className = 'bx-second-config';

      const lbl = document.createElement('div');
      lbl.className = 'bx-setting-desc';
      lbl.textContent = cfg.t('secondTimelineLabel');
      secondCfg.appendChild(lbl);

      const chips = document.createElement('div');
      chips.className = 'bx-preset-chips';
      for (const tab of dual.getAvailableHomeTabs()) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `bx-deck-chip${s.secondTimelineTabIndex === tab.index ? ' is-active' : ''}`;
        chip.textContent = tab.label;
        chip.addEventListener('click', () => {
          st.saveSettings({ ...st.state.settings, secondTimelineTabIndex: tab.index });
          rerenderIfOpen();
        });
        chips.appendChild(chip);
      }
      secondCfg.appendChild(chips);
      layoutSec.appendChild(secondCfg);
    }
    frag.appendChild(layoutSec);

    const floatSec = document.createElement('div');
    floatSec.className = 'bx-section';
    const fHead = document.createElement('div');
    fHead.className = 'bx-section-header';
    fHead.innerHTML = `<h3 class="bx-section-title">${cfg.t('floatingSectionTitle')}</h3><p class="bx-section-desc">${cfg.t('floatingSectionDesc')}</p>`;
    floatSec.appendChild(fHead);

    for (const item of cfg.RIGHT_ITEMS.filter((i) => i.section === 'floating')) {
      const [label, desc] = cfg.t(item.key);
      floatSec.appendChild(
        buildToggleRow(label, desc, s.right[item.key], 'data-bx-right-key', item.key, (checked) => {
          st.saveSettings({
            ...st.state.settings,
            right: { ...st.state.settings.right, [item.key]: checked },
          });
        })
      );
    }
    frag.appendChild(floatSec);

    return frag;
  }

  function buildProfileView() {
    const frag = document.createDocumentFragment();
    const s = st.state.settings;

    frag.appendChild(
      buildPanelHeader(cfg.t('pivotProfileTitle'), {
        showBack: true,
        onBack: () => openView('home', true),
        onReset: () => {
          const def = cfg.createDefaultSettings();
          st.saveSettings({
            ...st.state.settings,
            profile: def.profile,
            composerAccountSwitcher: def.composerAccountSwitcher,
          });
          rerenderIfOpen();
          st.showToast(cfg.t('profileResetToast'));
        },
      })
    );

    const intro = document.createElement('div');
    intro.className = 'bx-panel-intro';
    intro.textContent = cfg.t('profileIntro');
    frag.appendChild(intro);

    const profSec = document.createElement('div');
    profSec.className = 'bx-section';
    const pHead = document.createElement('div');
    pHead.className = 'bx-section-header';
    pHead.innerHTML = `<h3 class="bx-section-title">${cfg.t('profileSectionTitle')}</h3><p class="bx-section-desc">${cfg.t('profileSectionDesc')}</p>`;
    profSec.appendChild(pHead);

    for (const item of cfg.PROFILE_ITEMS) {
      const [label, desc] = cfg.t(item.key);
      profSec.appendChild(
        buildToggleRow(label, desc, s.profile[item.key], 'data-bx-profile-key', item.key, (checked) => {
          st.saveSettings({
            ...st.state.settings,
            profile: { ...st.state.settings.profile, [item.key]: checked },
          });
        })
      );
    }
    frag.appendChild(profSec);

    const compSec = document.createElement('div');
    compSec.className = 'bx-section';
    const cHead = document.createElement('div');
    cHead.className = 'bx-section-header';
    cHead.innerHTML = `<h3 class="bx-section-title">${cfg.t('composerSectionTitle')}</h3><p class="bx-section-desc">${cfg.t('composerSectionDesc')}</p>`;
    compSec.appendChild(cHead);

    compSec.appendChild(
      buildToggleRow(
        cfg.t('composerSwitchLabel'),
        cfg.t('composerSwitchDesc'),
        s.composerAccountSwitcher,
        'data-bx-account-key',
        'composerAccountSwitcher',
        (checked) => st.saveSettings({ ...st.state.settings, composerAccountSwitcher: checked })
      )
    );
    frag.appendChild(compSec);

    return frag;
  }

  function restoreHiddenNativeElements() {
    for (const el of document.querySelectorAll('.bx-hidden-native')) {
      el.classList.remove('bx-hidden-native');
    }
  }

  function openView(view, updateHash = true) {
    st.state.activeView = view;
    if (updateHash) {
      const nextHash = hashForView(view);
      if (location.hash !== nextHash) {
        history.replaceState(history.state, '', `${location.pathname}${location.search}${nextHash}`);
      }
    }
    renderPanelState(true);
  }

  function closePanel(clearHash = true) {
    st.state.activeView = null;
    if (clearHash && location.hash.startsWith('#betterx')) {
      history.replaceState(history.state, '', `${location.pathname}${location.search}`);
    }
    const existing = document.getElementById('betterx-settings-panel');
    if (existing) existing.remove();
    restoreHiddenNativeElements();

    const navSection = document.querySelector('section[aria-labelledby="root-header"]');
    if (navSection) navSection.classList.remove('bx-active-override');

    const tabWrap = document.getElementById('betterx-settings-tab-wrap');
    if (tabWrap) {
      tabWrap.classList.remove('is-active');
      const btn = tabWrap.querySelector('button');
      if (btn) btn.setAttribute('aria-selected', 'false');
    }
  }

  function rerenderIfOpen() {
    if (st.state.activeView) renderPanelState(true);
  }

  function renderPanelState(forceRebuild = false) {
    const navSection = document.querySelector('section[aria-labelledby="root-header"]');
    const detailSection = document.querySelector('section[aria-labelledby="detail-header"]');
    const tabWrap = document.getElementById('betterx-settings-tab-wrap');
    const view = st.state.activeView;

    if (!view) {
      closePanel(false);
      return;
    }

    if (navSection) navSection.classList.add('bx-active-override');
    if (tabWrap) {
      tabWrap.classList.add('is-active');
      const btn = tabWrap.querySelector('button');
      if (btn) btn.setAttribute('aria-selected', 'true');
    }

    const targetHost = detailSection || navSection;
    if (!targetHost) return;
    const isSingleColumn = !detailSection;

    for (const child of Array.from(targetHost.children)) {
      if (child.id === 'betterx-settings-panel') continue;
      child.classList.add('bx-hidden-native');
    }

    let panel = document.getElementById('betterx-settings-panel');
    if (panel && panel.parentElement !== targetHost) {
      panel.remove();
      panel = null;
    }

    const needsBuild = !panel || forceRebuild || panel.dataset.bxView !== view;
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'betterx-settings-panel';
      targetHost.appendChild(panel);
    }

    if (needsBuild) {
      panel.dataset.bxView = view;
      panel.textContent = '';
      if (view === 'home') panel.appendChild(buildHomeView(isSingleColumn));
      else if (view === 'sidebar') panel.appendChild(buildSidebarEditorView(panel));
      else if (view === 'right') panel.appendChild(buildRightSidebarView());
      else if (view === 'profile') panel.appendChild(buildProfileView());
    }
  }

  function ensureSettingsTab() {
    if (!st.isSettingsPage()) {
      if (st.state.activeView) closePanel(false);
      return;
    }

    const navSection = document.querySelector('section[aria-labelledby="root-header"]');
    const tablist = navSection?.querySelector('[role="tablist"]');
    if (!tablist) return;

    if (!tablist.dataset.bxBound) {
      tablist.dataset.bxBound = '1';
      tablist.addEventListener(
        'click',
        (event) => {
          if (event.target?.closest?.('#betterx-settings-tab-wrap')) return;
          if (event.target?.closest?.('[role="tab"], a') && st.state.activeView) {
            closePanel(true);
          }
        },
        true
      );
    }

    if (!document.getElementById('betterx-settings-tab-wrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'betterx-settings-tab-wrap';
      wrap.className = 'bx-settings-tab-wrap';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bx-settings-tab';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', st.state.activeView ? 'true' : 'false');

      const titleSpan = document.createElement('span');
      titleSpan.textContent = 'Better X';

      btn.appendChild(titleSpan);
      btn.appendChild(cfg.createUiIcon('chevron_right', 'bx-settings-tab-chevron'));
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        openView('home', true);
      });

      wrap.appendChild(btn);

      const helpCenterLink = tablist.querySelector('a[href*="support.x.com"]');
      if (helpCenterLink && helpCenterLink.parentElement === tablist) {
        tablist.insertBefore(wrap, helpCenterLink);
      } else {
        tablist.appendChild(wrap);
      }
    }

    const hashView = parseViewFromHash();
    if (hashView && !st.state.activeView) st.state.activeView = hashView;
    if (st.state.activeView) renderPanelState(false);
  }

  window.__BetterXUI = window.__BetterXUI || {};
  window.__BetterXUI.settings = {
    parseViewFromHash,
    openView,
    closePanel,
    rerenderIfOpen,
    ensureSettingsTab,
  };
})();
