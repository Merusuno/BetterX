(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;

  let dragState = { itemId: null, fromZone: null };

  function clearDropIndicators(panel) {
    if (!panel) return;
    for (const el of panel.querySelectorAll('.is-drop-before, .is-drop-after, .is-dragover-empty')) {
      el.classList.remove('is-drop-before', 'is-drop-after', 'is-dragover-empty');
    }
  }

  function moveNavItem(itemId, targetZone, targetIndex, onRerender) {
    if (!cfg.NAV_ITEM_MAP[itemId]) return;
    const s = st.state.settings;
    const nextSidebar = s.sidebarOrder.filter((id) => id !== itemId);
    const nextMore = s.moreOrder.filter((id) => id !== itemId);
    const list = targetZone === 'sidebar' ? nextSidebar : nextMore;

    const clampedIndex = Math.max(0, Math.min(targetIndex, list.length));
    list.splice(clampedIndex, 0, itemId);

    st.saveSettings({
      ...s,
      sidebarOrder: nextSidebar,
      moreOrder: nextMore,
    });
    onRerender();
  }

  function buildEditorItemRow(itemId, zone, panel, onRerender) {
    const sidebarFeature = window.__BetterXFeatures.sidebar;
    const item = cfg.NAV_ITEM_MAP[itemId];
    const s = st.state.settings;
    const isHidden = Boolean(s.hiddenNav[itemId]) && !item.lockedVisible;
    const displayLabel = sidebarFeature.getItemDisplayLabel(itemId);

    const row = document.createElement('div');
    row.className = `bx-editor-item${isHidden ? ' is-hidden' : ''}`;
    row.setAttribute('draggable', 'true');
    row.setAttribute('data-bx-item-id', itemId);
    row.setAttribute('data-bx-zone', zone);

    const grip = document.createElement('span');
    grip.className = 'bx-editor-grip';
    grip.appendChild(cfg.createUiIcon('grip'));

    const iconWrap = document.createElement('span');
    iconWrap.className = 'bx-editor-item-icon';
    iconWrap.appendChild(sidebarFeature.buildNavIconElement(itemId));

    const textWrap = document.createElement('div');
    textWrap.className = 'bx-editor-item-text';

    const label = document.createElement('span');
    label.className = 'bx-editor-item-label';
    label.textContent = displayLabel;
    textWrap.appendChild(label);

    if (item.onlyWhenNativePresent) {
      const sub = document.createElement('span');
      sub.className = 'bx-editor-item-sub';
      sub.textContent = cfg.t('onlyWhenRequestsHint');
      textWrap.appendChild(sub);
    }

    row.appendChild(grip);
    row.appendChild(iconWrap);
    row.appendChild(textWrap);

    const eyeBtn = document.createElement('button');
    eyeBtn.type = 'button';
    if (item.lockedVisible) {
      eyeBtn.className = 'bx-eye-btn is-locked';
      eyeBtn.title = cfg.t('settingsLockedToast');
      eyeBtn.setAttribute('aria-label', displayLabel);
      eyeBtn.appendChild(cfg.createUiIcon('lock'));
      eyeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        st.showToast(cfg.t('settingsLockedToast'));
      });
    } else {
      eyeBtn.className = `bx-eye-btn${isHidden ? ' is-off' : ''}`;
      eyeBtn.setAttribute('aria-label', displayLabel);
      eyeBtn.setAttribute('data-bx-eye', itemId);
      eyeBtn.appendChild(cfg.createUiIcon(isHidden ? 'eye_off' : 'eye_open'));
      eyeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        st.saveSettings({
          ...st.state.settings,
          hiddenNav: {
            ...st.state.settings.hiddenNav,
            [itemId]: !isHidden,
          },
        });
        onRerender();
      });
    }
    row.appendChild(eyeBtn);

    row.addEventListener('dragstart', (e) => {
      dragState = { itemId, fromZone: zone };
      row.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', itemId);
      }
    });

    row.addEventListener('dragend', () => {
      row.classList.remove('is-dragging');
      dragState = { itemId: null, fromZone: null };
      clearDropIndicators(panel);
    });

    row.addEventListener('dragover', (e) => {
      if (!dragState.itemId || dragState.itemId === itemId) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';

      clearDropIndicators(panel);
      const rect = row.getBoundingClientRect();
      const isAfter = e.clientY > rect.top + rect.height / 2;
      row.classList.add(isAfter ? 'is-drop-after' : 'is-drop-before');
    });

    row.addEventListener('drop', (e) => {
      if (!dragState.itemId || dragState.itemId === itemId) return;
      e.preventDefault();
      e.stopPropagation();

      const rect = row.getBoundingClientRect();
      const isAfter = e.clientY > rect.top + rect.height / 2;
      const listWithoutDragged = (
        zone === 'sidebar' ? st.state.settings.sidebarOrder : st.state.settings.moreOrder
      ).filter((id) => id !== dragState.itemId);

      const targetIdx = listWithoutDragged.indexOf(itemId);
      const insertIdx = targetIdx === -1 ? listWithoutDragged.length : targetIdx + (isAfter ? 1 : 0);

      clearDropIndicators(panel);
      moveNavItem(dragState.itemId, zone, insertIdx, onRerender);
    });

    return row;
  }

  function buildEditorSection(zone, titleText, iconKey, allItemIds, panel, onRerender) {
    const sidebarFeature = window.__BetterXFeatures.sidebar;
    const itemIds = allItemIds.filter((id) => sidebarFeature.isItemAvailableForCurrentAccount(id));

    const section = document.createElement('div');
    section.className = 'bx-editor-section';

    const header = document.createElement('div');
    header.className = 'bx-editor-section-header';

    const heading = document.createElement('div');
    heading.className = 'bx-editor-section-heading';
    heading.appendChild(cfg.createUiIcon(iconKey));

    const title = document.createElement('h3');
    title.className = 'bx-editor-section-title';
    title.textContent = titleText;
    heading.appendChild(title);

    const visibleCount = itemIds.filter(
      (id) => !st.state.settings.hiddenNav[id] || cfg.NAV_ITEM_MAP[id]?.lockedVisible
    ).length;
    const count = document.createElement('span');
    count.className = 'bx-editor-section-count';
    count.textContent = cfg.t('visibleCount', visibleCount, itemIds.length);

    header.appendChild(heading);
    header.appendChild(count);
    section.appendChild(header);

    const dropzone = document.createElement('div');
    dropzone.className = 'bx-dropzone';
    dropzone.setAttribute('data-bx-dropzone', zone);

    if (itemIds.length === 0) {
      const hint = document.createElement('div');
      hint.className = 'bx-dropzone-empty-hint';
      hint.textContent = cfg.t('dropHint');
      dropzone.appendChild(hint);
    } else {
      for (const id of itemIds) {
        dropzone.appendChild(buildEditorItemRow(id, zone, panel, onRerender));
      }
    }

    dropzone.addEventListener('dragover', (e) => {
      if (!dragState.itemId) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      if (itemIds.length === 0) dropzone.classList.add('is-dragover-empty');
    });

    dropzone.addEventListener('dragleave', (e) => {
      if (!dropzone.contains(e.relatedTarget)) {
        dropzone.classList.remove('is-dragover-empty');
      }
    });

    dropzone.addEventListener('drop', (e) => {
      if (!dragState.itemId) return;
      e.preventDefault();
      clearDropIndicators(panel);
      const list = zone === 'sidebar' ? st.state.settings.sidebarOrder : st.state.settings.moreOrder;
      moveNavItem(dragState.itemId, zone, list.length, onRerender);
    });

    section.appendChild(dropzone);
    return section;
  }

  window.__BetterXUI = window.__BetterXUI || {};
  window.__BetterXUI.sidebarEditor = { buildEditorSection };
})();
