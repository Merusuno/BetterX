(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;

  const PRESET_DAYS = [0, 7, 30, 90, 180, 365];

  function parseViewFromHash() {
    if (location.hash === '#betterx') return 'home';
    if (location.hash === '#betterx/sidebar') return 'sidebar';
    if (location.hash === '#betterx/right') return 'right';
    if (location.hash === '#betterx/notifications') return 'notifications';
    if (location.hash === '#betterx/profile') return 'profile';
    return null;
  }

  function hashForView(view) {
    if (view === 'home') return '#betterx';
    if (view === 'sidebar') return '#betterx/sidebar';
    if (view === 'right') return '#betterx/right';
    if (view === 'notifications') return '#betterx/notifications';
    if (view === 'profile') return '#betterx/profile';
    return '';
  }

  function buildSectionHeader(titleText, descText) {
    const head = document.createElement('div');
    head.className = 'bx-section-header';
    const h3 = document.createElement('h3');
    h3.className = 'bx-section-title';
    h3.textContent = titleText;
    const p = document.createElement('p');
    p.className = 'bx-section-desc';
    p.textContent = descText;
    head.appendChild(h3);
    head.appendChild(p);
    return head;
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
    row.className = 'css-g5y9jx r-1loqt21 bx-setting-row';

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

    const nativeWrap = document.createElement('div');
    nativeWrap.className = 'css-g5y9jx r-lrvibr bx-checkbox';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.className = 'r-1p0dtai r-1pi2tsx r-1d2f490 r-crgep1 r-orgf3d r-t60dpp r-u8s1d r-zchlnj r-ipm5af r-13qz1uu r-1ei5mc7';
    input.checked = Boolean(checked);
    if (dataAttrName) input.setAttribute(dataAttrName, dataAttrVal);
    input.addEventListener('change', () => onChange(input.checked));

    const box = document.createElement('div');
    box.className = 'css-g5y9jx r-1awozwy r-z2wwpe r-1phboty r-1777fci bx-checkbox-box';
    box.appendChild(cfg.createUiIcon('check'));

    nativeWrap.appendChild(input);
    nativeWrap.appendChild(box);

    row.appendChild(textWrap);
    row.appendChild(nativeWrap);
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
      { id: 'notifications', icon: 'notifications_filter', title: cfg.t('pivotNotifTitle'), desc: cfg.t('pivotNotifDesc') },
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
            useBirdLogo: def.useBirdLogo,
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

    const logoSec = document.createElement('div');
    logoSec.className = 'bx-section';
    logoSec.appendChild(
      buildToggleRow(
        cfg.t('useBirdLogoLabel'),
        cfg.t('useBirdLogoDesc'),
        s.useBirdLogo,
        'data-bx-bird-logo',
        '1',
        (checked) => st.saveSettings({ ...st.state.settings, useBirdLogo: checked })
      )
    );
    frag.appendChild(logoSec);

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
            newAccountAction: def.newAccountAction,
            newAccountExcludeFollowing: def.newAccountExcludeFollowing,
            newAccountExcludeFollowers: def.newAccountExcludeFollowers,
            newAccountKeywords: def.newAccountKeywords,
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
    newAccSec.appendChild(buildSectionHeader(cfg.t('newAccSectionTitle'), cfg.t('newAccSectionDesc')));

    const selectRow = document.createElement('div');
    selectRow.className = 'bx-select-row';

    const select = document.createElement('select');
    select.className = 'bx-select';
    select.setAttribute('data-bx-new-acc-select', '1');

    const currentDays = s.newAccountDimDays || 0;
    const isCustom = !PRESET_DAYS.includes(currentDays);

    for (const d of PRESET_DAYS) {
      const opt = document.createElement('option');
      opt.value = String(d);
      opt.textContent = d === 0 ? cfg.t('newAccOff') : cfg.t('newAccDays', d);
      if (!isCustom && currentDays === d) opt.selected = true;
      select.appendChild(opt);
    }

    const customOpt = document.createElement('option');
    customOpt.value = 'custom';
    customOpt.textContent = cfg.t('newAccCustom');
    if (isCustom) customOpt.selected = true;
    select.appendChild(customOpt);

    const customWrap = document.createElement('div');
    customWrap.className = 'bx-days-input-wrap';
    customWrap.style.display = isCustom ? 'flex' : 'none';

    const dayInput = document.createElement('input');
    dayInput.type = 'number';
    dayInput.min = '1';
    dayInput.className = 'bx-text-input';
    dayInput.value = String(isCustom ? currentDays : 14);
    dayInput.addEventListener('input', () => {
      const val = Math.max(0, parseInt(dayInput.value, 10) || 0);
      st.saveSettings({ ...st.state.settings, newAccountDimDays: val });
    });

    const unit = document.createElement('span');
    unit.className = 'bx-days-unit';
    unit.textContent = cfg.t('newAccDaysUnit');

    customWrap.appendChild(dayInput);
    customWrap.appendChild(unit);

    select.addEventListener('change', () => {
      if (select.value === 'custom') {
        customWrap.style.display = 'flex';
        const val = Math.max(1, parseInt(dayInput.value, 10) || 14);
        dayInput.value = String(val);
        st.saveSettings({ ...st.state.settings, newAccountDimDays: val });
        rerenderIfOpen();
      } else {
        customWrap.style.display = 'none';
        st.saveSettings({ ...st.state.settings, newAccountDimDays: parseInt(select.value, 10) || 0 });
        rerenderIfOpen();
      }
    });

    selectRow.appendChild(select);
    selectRow.appendChild(customWrap);
    newAccSec.appendChild(selectRow);

    if (currentDays > 0) {
      const actionRow = document.createElement('div');
      actionRow.className = 'bx-select-row';
      const actionSelect = document.createElement('select');
      actionSelect.className = 'bx-select';
      actionSelect.setAttribute('data-bx-new-acc-action', '1');
      for (const act of [
        { val: 'dim', label: cfg.t('newAccActionDim') },
        { val: 'hide', label: cfg.t('newAccActionHide') },
      ]) {
        const opt = document.createElement('option');
        opt.value = act.val;
        opt.textContent = act.label;
        if (s.newAccountAction === act.val) opt.selected = true;
        actionSelect.appendChild(opt);
      }
      actionSelect.addEventListener('change', () => {
        st.saveSettings({ ...st.state.settings, newAccountAction: actionSelect.value });
      });
      actionRow.appendChild(actionSelect);
      newAccSec.appendChild(actionRow);

      const [efLabel, efDesc] = cfg.t('newAccExcludeFollowing');
      newAccSec.appendChild(
        buildToggleRow(efLabel, efDesc, s.newAccountExcludeFollowing, 'data-bx-ef', '1', (checked) => {
          st.saveSettings({ ...st.state.settings, newAccountExcludeFollowing: checked });
        })
      );

      const [erLabel, erDesc] = cfg.t('newAccExcludeFollowers');
      newAccSec.appendChild(
        buildToggleRow(erLabel, erDesc, s.newAccountExcludeFollowers, 'data-bx-er', '1', (checked) => {
          st.saveSettings({ ...st.state.settings, newAccountExcludeFollowers: checked });
        })
      );

      const kwBlock = document.createElement('div');
      kwBlock.className = 'bx-input-block';
      const kwLabel = document.createElement('span');
      kwLabel.className = 'bx-setting-desc';
      kwLabel.textContent = cfg.t('newAccKeywordsLabel');
      const kwInput = document.createElement('input');
      kwInput.type = 'text';
      kwInput.className = 'bx-text-input';
      kwInput.value = s.newAccountKeywords || '';
      kwInput.placeholder = cfg.t('newAccKeywordsPlaceholder');
      kwInput.addEventListener('input', () => {
        st.saveSettings({ ...st.state.settings, newAccountKeywords: kwInput.value });
      });
      kwBlock.appendChild(kwLabel);
      kwBlock.appendChild(kwInput);
      newAccSec.appendChild(kwBlock);
    }

    frag.appendChild(newAccSec);

    const rightSec = document.createElement('div');
    rightSec.className = 'bx-section';
    rightSec.appendChild(buildSectionHeader(cfg.t('rightSectionTitle'), cfg.t('rightSectionDesc')));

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
    layoutSec.appendChild(buildSectionHeader(cfg.t('rightLayoutTitle'), cfg.t('rightLayoutDesc')));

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

      const radioWrap = document.createElement('span');
      radioWrap.className = 'bx-radio';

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

      const circle = document.createElement('span');
      circle.className = 'bx-radio-circle';
      circle.appendChild(cfg.createUiIcon('check'));

      radioWrap.appendChild(radio);
      radioWrap.appendChild(circle);

      row.appendChild(text);
      row.appendChild(radioWrap);
      radioGroup.appendChild(row);
    }
    layoutSec.appendChild(radioGroup);

    if (s.rightHiddenMode === 'second_timeline') {
      const tabRow = document.createElement('div');
      tabRow.className = 'bx-select-row';
      const tabSelect = document.createElement('select');
      tabSelect.className = 'bx-select';
      for (const tab of dual.getAvailableHomeTabs()) {
        const opt = document.createElement('option');
        opt.value = String(tab.index);
        opt.textContent = tab.label;
        if (s.secondTimelineTabIndex === tab.index) opt.selected = true;
        tabSelect.appendChild(opt);
      }
      tabSelect.addEventListener('change', () => {
        st.saveSettings({
          ...st.state.settings,
          secondTimelineTabIndex: parseInt(tabSelect.value, 10) || 0,
        });
      });
      tabRow.appendChild(tabSelect);
      layoutSec.appendChild(tabRow);
    }
    frag.appendChild(layoutSec);

    const floatSec = document.createElement('div');
    floatSec.className = 'bx-section';
    floatSec.appendChild(buildSectionHeader(cfg.t('floatingSectionTitle'), cfg.t('floatingSectionDesc')));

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

  function buildNotificationsView() {
    const frag = document.createDocumentFragment();
    const s = st.state.settings;

    frag.appendChild(
      buildPanelHeader(cfg.t('pivotNotifTitle'), {
        showBack: true,
        onBack: () => openView('home', true),
        onReset: () => {
          const def = cfg.createDefaultSettings();
          st.saveSettings({ ...st.state.settings, notifications: def.notifications });
          rerenderIfOpen();
          st.showToast(cfg.t('notifResetToast'));
        },
      })
    );

    const intro = document.createElement('div');
    intro.className = 'bx-panel-intro';
    intro.textContent = cfg.t('notifIntro');
    frag.appendChild(intro);

    const sec = document.createElement('div');
    sec.className = 'bx-section';
    for (const item of cfg.NOTIFICATION_ITEMS) {
      const [label, desc] = cfg.t(item.key);
      sec.appendChild(
        buildToggleRow(label, desc, s.notifications[item.key], 'data-bx-notif-key', item.key, (checked) => {
          st.saveSettings({
            ...st.state.settings,
            notifications: { ...st.state.settings.notifications, [item.key]: checked },
          });
        })
      );
    }
    frag.appendChild(sec);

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
    profSec.appendChild(buildSectionHeader(cfg.t('profileSectionTitle'), cfg.t('profileSectionDesc')));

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
    compSec.appendChild(buildSectionHeader(cfg.t('composerSectionTitle'), cfg.t('composerSectionDesc')));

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

  let savedNativeTitle = null;

  function getTitleForView(view) {
    if (view === 'sidebar') return `${cfg.t('pivotSidebarTitle')} / X`;
    if (view === 'right') return `${cfg.t('pivotRightTitle')} / X`;
    if (view === 'notifications') return `${cfg.t('pivotNotifTitle')} / X`;
    if (view === 'profile') return `${cfg.t('pivotProfileTitle')} / X`;
    return 'Better X / X';
  }

  function openView(view, updateHash = true) {
    if (!st.state.activeView && savedNativeTitle === null) {
      savedNativeTitle = document.title;
    }
    st.state.activeView = view;
    document.title = getTitleForView(view);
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
    if (savedNativeTitle !== null) {
      document.title = savedNativeTitle;
      savedNativeTitle = null;
    }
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
      document.title = getTitleForView(view);
      panel.dataset.bxView = view;
      panel.textContent = '';
      if (view === 'home') panel.appendChild(buildHomeView(isSingleColumn));
      else if (view === 'sidebar') panel.appendChild(buildSidebarEditorView(panel));
      else if (view === 'right') panel.appendChild(buildRightSidebarView());
      else if (view === 'notifications') panel.appendChild(buildNotificationsView());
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
      const templateTab = tablist.querySelector('a[role="tab"]');
      const wrap = document.createElement('div');
      wrap.id = 'betterx-settings-tab-wrap';
      wrap.className = 'bx-settings-tab-wrap';

      let tabEl;
      if (templateTab) {
        tabEl = templateTab.cloneNode(true);
        tabEl.removeAttribute('href');
        tabEl.removeAttribute('data-testid');
        tabEl.setAttribute('aria-selected', st.state.activeView ? 'true' : 'false');
        tabEl.classList.add('bx-settings-tab');
        const span = tabEl.querySelector('span');
        if (span) span.textContent = 'Better X';
      } else {
        tabEl = document.createElement('button');
        tabEl.type = 'button';
        tabEl.className = 'bx-settings-tab';
        tabEl.setAttribute('role', 'tab');
        tabEl.setAttribute('aria-selected', st.state.activeView ? 'true' : 'false');
        const titleSpan = document.createElement('span');
        titleSpan.textContent = 'Better X';
        tabEl.appendChild(titleSpan);
        tabEl.appendChild(cfg.createUiIcon('chevron_right', 'bx-settings-tab-chevron'));
      }

      tabEl.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        openView('home', true);
      });

      wrap.appendChild(tabEl);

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
