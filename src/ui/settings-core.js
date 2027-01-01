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

    const boxWrap = document.createElement('span');
    boxWrap.className = 'bx-checkbox';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = Boolean(checked);
    if (dataAttrName) input.setAttribute(dataAttrName, dataAttrVal);
    input.addEventListener('change', () => onChange(input.checked));

    const box = document.createElement('span');
    box.className = 'bx-checkbox-box';
    box.appendChild(cfg.createUiIcon('check'));

    boxWrap.appendChild(input);
    boxWrap.appendChild(box);

    row.appendChild(textWrap);
    row.appendChild(boxWrap);
    return row;
  }

  function buildHomeView(isSingleColumn) {
    const frag = document.createDocumentFragment();
    frag.appendChild(
      buildPanelHeader('BetterX', {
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
      editor.buildEditorSection('sidebar', cfg.t('sectionSidebar'), 'sidebar_customize', s.sidebarOrder, panel)
    );
    frag.appendChild(
      editor.buildEditorSection('more', cfg.t('sectionMore'), 'more', s.moreOrder, panel)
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
            showVideoDownload: def.showVideoDownload,
          });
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
      } else {
        customWrap.style.display = 'none';
        st.saveSettings({ ...st.state.settings, newAccountDimDays: parseInt(select.value, 10) || 0 });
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

    const videoSec = document.createElement('div');
    videoSec.className = 'bx-section';
    const [videoLabel, videoDesc] = cfg.t('showVideoDownload');
    videoSec.appendChild(
      buildToggleRow(videoLabel, videoDesc, s.showVideoDownload, 'data-bx-video-download', '1', (checked) => {
        st.saveSettings({ ...st.state.settings, showVideoDownload: checked });
      })
    );
    frag.appendChild(videoSec);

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
            showProfileStats: def.showProfileStats,
          });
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

    const statsSec = document.createElement('div');
    statsSec.className = 'bx-section';
    statsSec.appendChild(
      buildSectionHeader(cfg.t('profileStatsSectionTitle'), cfg.t('profileStatsSectionDesc'))
    );
    const [statsLabel, statsDesc] = cfg.t('showProfileStats');
    statsSec.appendChild(
      buildToggleRow(statsLabel, statsDesc, s.showProfileStats, 'data-bx-profile-stats', '1', (checked) => {
        st.saveSettings({ ...st.state.settings, showProfileStats: checked });
      })
    );
    frag.appendChild(statsSec);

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
    for (const el of document.querySelectorAll('[data-bx-settings-host]')) {
      el.removeAttribute('data-bx-settings-host');
    }
  }

  let savedNativeTitle = null;

  function getTitleForView(view) {
    if (view === 'sidebar') return `${cfg.t('pivotSidebarTitle')} / X`;
    if (view === 'right') return `${cfg.t('pivotRightTitle')} / X`;
    if (view === 'notifications') return `${cfg.t('pivotNotifTitle')} / X`;
    if (view === 'profile') return `${cfg.t('pivotProfileTitle')} / X`;
    return 'BetterX / X';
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

  function getTabWraps() {
    return Array.from(document.querySelectorAll('#betterx-settings-tab-wrap, [data-bx-settings-tab-wrap]'));
  }

  function getTabClickable(wrap) {
    if (!wrap) return null;
    if (wrap.matches?.('a, button')) return wrap;
    return wrap.querySelector('a, button') || null;
  }

  function syncTabActiveState(active) {
    const on = Boolean(active);
    for (const wrap of getTabWraps()) {
      wrap.classList.toggle('is-active', on);
      const clickable = getTabClickable(wrap);
      if (!clickable) continue;
      if (clickable.getAttribute('role') === 'tab') {
        clickable.setAttribute('aria-selected', on ? 'true' : 'false');
      } else if (on) {
        clickable.setAttribute('aria-current', 'page');
      } else {
        clickable.removeAttribute('aria-current');
      }
      if (on) clickable.setAttribute('data-bx-active', '1');
      else clickable.removeAttribute('data-bx-active');
    }
  }

  function bindTabWrapClick(wrap) {
    if (!wrap || wrap.dataset.bxClickBound === '1') return;
    wrap.dataset.bxClickBound = '1';
    wrap.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (event.stopImmediatePropagation) event.stopImmediatePropagation();
        openView('home', true);
      },
      true
    );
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

    for (const navSection of document.querySelectorAll('section[aria-labelledby="root-header"]')) {
      navSection.classList.remove('bx-active-override');
    }

    syncTabActiveState(false);
  }

  function rerenderIfOpen() {
    if (st.state.activeView) renderPanelState(true);
  }

  function isOurNode(el) {
    return Boolean(el?.closest?.('#betterx-settings-panel, #betterx-settings-tab-wrap, [data-bx-settings-tab-wrap]'));
  }

  function getLegacySections() {
    const navSection = document.querySelector('section[aria-labelledby="root-header"]');
    const detailSection = document.querySelector('section[aria-labelledby="detail-header"]');
    return { navSection, detailSection };
  }

  // New X settings navigation: <nav> with a <ul role="list"> of route links
  // (there is no role="tablist" in the settings navigation anymore).
  function findSettingsNavContainer() {
    const globalNav = window.__BetterXD?.getNav?.();
    const own = (el) => Boolean(el && (el === globalNav || globalNav?.contains(el) || isOurNode(el)));
    const linkSel = 'a[href^="/settings/"], a[href^="/i/verified/settings"]';
    const navs = Array.from(document.querySelectorAll('nav')).filter((nav) => !own(nav));

    for (const nav of navs) {
      if (nav.querySelectorAll(linkSel).length >= 2) {
        return nav.querySelector('ul[role="list"]') || nav;
      }
    }

    for (const nav of navs) {
      const list = nav.querySelector('ul[role="list"]');
      if (!list) continue;
      const items = list.querySelectorAll(':scope > li').length;
      if (items >= 4 && nav.querySelector('a[href^="/settings"], a[href^="/i/verified/settings"]')) {
        return list;
      }
    }

    for (const list of document.querySelectorAll('ul[role="list"], [role="list"]')) {
      if (own(list)) continue;
      if (list.querySelectorAll(linkSel).length >= 2) return list;
    }

    for (const nav of navs) {
      const label = (nav.getAttribute('aria-label') || '').toLowerCase();
      if (label.includes('settings') || label.includes('設定')) {
        return nav.querySelector('ul[role="list"]') || nav;
      }
    }
    return null;
  }

  // Last-resort fallback for an unknown settings layout that still exposes a tablist.
  function findGenericSettingsTablist() {
    if (!st.isSettingsPage()) return null;
    const globalNav = window.__BetterXD?.getNav?.();
    for (const tablist of document.querySelectorAll('[role="tablist"]')) {
      if (isOurNode(tablist)) continue;
      if (globalNav?.contains(tablist)) continue;
      const host = tablist.closest('main, [role="dialog"], section');
      if (host) return tablist;
    }
    return null;
  }

  function findSettingsPanelLayout() {
    const legacy = getLegacySections();
    if (legacy.navSection || legacy.detailSection) {
      const targetHost = legacy.detailSection || legacy.navSection;
      if (targetHost) {
        return {
          mode: 'legacy',
          navSection: legacy.navSection,
          targetHost,
          hostKind: legacy.detailSection ? 'legacy-detail' : 'legacy-root',
          isSingleColumn: !legacy.detailSection,
        };
      }
    }

    // New X settings frame renders screens as sibling <section data-settings-screen> elements
    // inside one relative overflow-hidden host.
    const screens = Array.from(document.querySelectorAll('section[data-settings-screen]')).filter(
      (section) => !section.closest('#betterx-settings-panel')
    );
    if (screens.length) {
      const active =
        screens.find(
          (section) =>
            section.getAttribute('aria-hidden') !== 'true' && !section.hasAttribute('inert')
        ) || screens[0];
      const targetHost = active?.parentElement;
      if (targetHost) {
        const navContainer = findSettingsNavContainer();
        const navEl = navContainer ? navContainer.closest('nav') || navContainer : null;
        return {
          mode: 'new',
          targetHost,
          hostKind: 'screens',
          isSingleColumn: Boolean(navEl && targetHost.contains(navEl)),
          navContainer,
        };
      }
    }

    // Some settings screens expose only the scroller wrapper.
    const scroller = document.querySelector('[data-settings-scroller]');
    if (scroller && !scroller.closest('#betterx-settings-panel')) {
      const navContainer = findSettingsNavContainer();
      const navEl = navContainer ? navContainer.closest('nav') || navContainer : null;
      return {
        mode: 'new',
        targetHost: scroller,
        hostKind: 'scroller',
        isSingleColumn: !navEl || scroller.contains(navEl),
        navContainer,
      };
    }

    const genericTablist = findGenericSettingsTablist();
    if (genericTablist) {
      const section = genericTablist.closest('section');
      const main = genericTablist.closest('main, [data-testid="primaryColumn"]');
      const dialog = genericTablist.closest('[role="dialog"]');
      const targetHost = section || main || dialog || genericTablist.parentElement;
      if (targetHost) {
        const navContainer = findSettingsNavContainer();
        return {
          mode: 'generic',
          targetHost,
          hostKind: 'section',
          isSingleColumn: true,
          navContainer,
          tablist: genericTablist,
        };
      }
    }

    const navContainer = findSettingsNavContainer();
    if (navContainer) {
      const navEl = navContainer.closest('nav') || navContainer;
      const main = document.querySelector('main, [data-testid="primaryColumn"]');
      const dialog = navContainer.closest('[role="dialog"]');
      const targetHost = main || dialog || navContainer.parentElement;
      if (targetHost) {
        return {
          mode: 'new',
          targetHost,
          hostKind: targetHost === main ? 'main' : 'container',
          isSingleColumn: targetHost.contains(navEl),
          navContainer,
        };
      }
    }
    return null;
  }

  function renderPanelState(forceRebuild = false) {
    const view = st.state.activeView;
    if (!view) {
      closePanel(false);
      return;
    }

    const layout = findSettingsPanelLayout();
    const legacy = getLegacySections();
    if (legacy.navSection) legacy.navSection.classList.add('bx-active-override');
    syncTabActiveState(true);

    if (!layout || !layout.targetHost) return;
    const targetHost = layout.targetHost;

    for (const el of document.querySelectorAll('[data-bx-settings-host]')) {
      if (el !== targetHost && !el.contains(targetHost) && !targetHost.contains(el)) {
        el.removeAttribute('data-bx-settings-host');
      }
    }
    targetHost.setAttribute('data-bx-settings-host', layout.hostKind || 'generic');

    // If the host changed (e.g. settings finished rendering after the panel opened),
    // restore native nodes hidden under the previous host before hiding the new one.
    for (const el of document.querySelectorAll('.bx-hidden-native')) {
      if (el.parentElement !== targetHost) el.classList.remove('bx-hidden-native');
    }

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
      if (view === 'home') panel.appendChild(buildHomeView(layout.isSingleColumn));
      else if (view === 'sidebar') panel.appendChild(buildSidebarEditorView(panel));
      else if (view === 'right') panel.appendChild(buildRightSidebarView());
      else if (view === 'notifications') panel.appendChild(buildNotificationsView());
      else if (view === 'profile') panel.appendChild(buildProfileView());
    }
  }

  function pickTemplateItem(container) {
    const items = Array.from(container.querySelectorAll('li, [role="listitem"]')).filter(
      (li) =>
        !li.matches('[role="presentation"]') &&
        !isOurNode(li) &&
        !li.querySelector('hr') &&
        li.querySelector('a[href], button')
    );
    if (items.length) {
      const preferred = [
        '/settings/notifications',
        '/settings/display',
        '/settings/accessibility',
        '/settings/privacy_and_safety',
      ];
      for (const p of preferred) {
        const hit = items.find((li) => li.querySelector(`a[href="${p}"]`));
        if (hit) return hit;
      }
      const simple = items.find((li) => {
        const a = li.querySelector('a[href]');
        if (!a) return false;
        const href = a.getAttribute('href') || '';
        return href.startsWith('/settings/') && !(li.textContent || '').includes('@');
      });
      if (simple) return simple;
      const linkItem = items.find((li) => li.querySelector('a[href]'));
      return linkItem || items[0];
    }
    const direct = Array.from(container.children).filter(
      (el) =>
        !isOurNode(el) &&
        (el.matches('a[href], button') || el.querySelector?.('a[href], button'))
    );
    return direct[0] || null;
  }

  function replaceTabLabel(root, label) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeValue && node.nodeValue.trim()) nodes.push(node);
    }
    if (!nodes.length) {
      const span = document.createElement('span');
      span.textContent = label;
      root.appendChild(span);
      return;
    }
    nodes[0].nodeValue = label;
    for (let i = 1; i < nodes.length; i++) nodes[i].nodeValue = '';
  }

  function buildLegacyTabWrap(container) {
    let tabEl;
    const templateTab = container.querySelector('a[role="tab"]');
    if (templateTab) {
      tabEl = templateTab.cloneNode(true);
      tabEl.removeAttribute('href');
      tabEl.removeAttribute('data-testid');
      tabEl.removeAttribute('aria-current');
      tabEl.setAttribute('aria-selected', st.state.activeView ? 'true' : 'false');
      tabEl.style.cursor = 'pointer';
      for (const el of tabEl.querySelectorAll('[id]')) el.removeAttribute('id');
      replaceTabLabel(tabEl, 'BetterX');
    } else {
      tabEl = document.createElement('button');
      tabEl.type = 'button';
      tabEl.className = 'bx-settings-tab';
      tabEl.setAttribute('role', 'tab');
      tabEl.setAttribute('aria-selected', st.state.activeView ? 'true' : 'false');
      const titleSpan = document.createElement('span');
      titleSpan.textContent = 'BetterX';
      tabEl.appendChild(titleSpan);
      tabEl.appendChild(cfg.createUiIcon('chevron_right', 'bx-settings-tab-chevron'));
    }

    const wrap = document.createElement('div');
    wrap.id = 'betterx-settings-tab-wrap';
    wrap.className = 'bx-settings-tab-wrap';
    wrap.dataset.bxSettingsTabWrap = '1';
    wrap.appendChild(tabEl);
    bindTabWrapClick(wrap);
    return wrap;
  }

  function buildNewTabWrap(container) {
    const template = pickTemplateItem(container);
    let wrap;
    if (template) {
      const cloned = template.cloneNode(true);
      if (cloned.matches('a, button')) {
        wrap = document.createElement('div');
        wrap.appendChild(cloned);
      } else {
        wrap = cloned;
      }
      wrap.removeAttribute('id');
      for (const el of wrap.querySelectorAll('[id]')) el.removeAttribute('id');
      for (const el of wrap.querySelectorAll('[aria-current], [aria-selected]')) {
        el.removeAttribute('aria-current');
        el.removeAttribute('aria-selected');
      }
      const clickable = getTabClickable(wrap);
      if (clickable) {
        if (clickable.tagName === 'A') {
          clickable.setAttribute('href', '#betterx');
          clickable.removeAttribute('target');
          clickable.removeAttribute('rel');
        }
        clickable.setAttribute('data-bx-settings-tab', '1');
      }
      replaceTabLabel(wrap, 'BetterX');
    } else {
      const isList = container.matches('ul, [role="list"]') || Boolean(container.querySelector('ul, [role="list"]'));
      wrap = document.createElement(isList ? 'li' : 'div');
      if (isList) wrap.className = 'mt-1 first:mt-0';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bx-settings-tab';
      btn.setAttribute('data-bx-settings-tab', '1');
      const span = document.createElement('span');
      span.textContent = 'BetterX';
      btn.appendChild(span);
      btn.appendChild(cfg.createUiIcon('chevron_right', 'bx-settings-tab-chevron'));
      wrap.appendChild(btn);
    }
    wrap.classList.add('bx-settings-tab-wrap');
    wrap.dataset.bxSettingsTabWrap = '1';
    if (!document.getElementById('betterx-settings-tab-wrap')) wrap.id = 'betterx-settings-tab-wrap';
    bindTabWrapClick(wrap);
    return wrap;
  }

  function ensureSettingsTab() {
    if (!st.isSettingsPage()) {
      if (st.state.activeView) closePanel(false);
      return;
    }

    const legacy = getLegacySections();
    let mode = null;
    let container = null;

    const legacyTablist = legacy.navSection?.querySelector('[role="tablist"]');
    if (legacyTablist) {
      mode = 'legacy';
      container = legacyTablist;
    } else {
      const navContainer = findSettingsNavContainer();
      if (navContainer) {
        mode = 'new';
        container = navContainer;
      } else {
        const generic = findGenericSettingsTablist();
        if (generic) {
          mode = 'legacy';
          container = generic;
        }
      }
    }
    if (!container) return;

    if (container.dataset.bxBound !== '1') {
      container.dataset.bxBound = '1';
      container.addEventListener(
        'click',
        (event) => {
          if (event.target?.closest?.('#betterx-settings-tab-wrap, [data-bx-settings-tab-wrap]')) return;
          if (event.target?.closest?.('[role="tab"], a, button') && st.state.activeView) {
            closePanel(true);
          }
        },
        true
      );
    }

    for (const wrap of getTabWraps()) {
      if (wrap.parentElement !== container && !container.contains(wrap)) wrap.remove();
    }

    let wrap = getTabWraps().find((w) => w.parentElement === container);
    if (!wrap) {
      wrap = mode === 'new' ? buildNewTabWrap(container) : buildLegacyTabWrap(container);
      if (!wrap) return;
      if (mode === 'new') {
        container.appendChild(wrap);
      } else {
        const helpCenterLink = container.querySelector('a[href*="support.x.com"]');
        if (helpCenterLink && helpCenterLink.parentElement === container) {
          container.insertBefore(wrap, helpCenterLink);
        } else {
          container.appendChild(wrap);
        }
      }
    }
    bindTabWrapClick(wrap);

    const hashView = parseViewFromHash();
    if (hashView && !st.state.activeView) {
      if (savedNativeTitle === null) savedNativeTitle = document.title;
      st.state.activeView = hashView;
    }
    syncTabActiveState(Boolean(st.state.activeView));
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
