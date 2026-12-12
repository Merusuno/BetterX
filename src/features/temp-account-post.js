(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;
  let draftRestored = false;
  let navigatedToReturnPath = false;

  function closePopover() {
    const existing = document.getElementById('betterx-account-popover');
    if (existing) existing.remove();
  }

  function saveComposerDraft(textareaEl) {
    if (!textareaEl) return;
    const text = (textareaEl.innerText || '').trim();
    const isReplyModal = Boolean(textareaEl.closest('[role="dialog"], [aria-modal="true"]'));
    let returnPath = location.pathname + location.search;

    if (isReplyModal) {
      const dialog = textareaEl.closest('[role="dialog"], [aria-modal="true"]');
      const statusLink = dialog?.querySelector('article a[href*="/status/"]');
      if (statusLink) {
        const href = statusLink.getAttribute('href') || '';
        const m = href.match(/^(\/[^/]+\/status\/\d+)/);
        if (m) returnPath = m[1];
      }
    }

    const payload = {
      text,
      returnPath,
      isReply: isReplyModal || /\/status\/\d+/.test(returnPath),
      ts: Date.now(),
    };
    try {
      sessionStorage.setItem(cfg.DRAFT_RESTORE_KEY, JSON.stringify(payload));
    } catch {}
  }

  function tryRestoreComposerDraft() {
    if (draftRestored) return;
    let payload = null;
    try {
      const raw = sessionStorage.getItem(cfg.DRAFT_RESTORE_KEY);
      if (!raw) {
        draftRestored = true;
        return;
      }
      payload = JSON.parse(raw);
    } catch {
      draftRestored = true;
      return;
    }

    if (!payload || Date.now() - (payload.ts || 0) > 60000) {
      draftRestored = true;
      try {
        sessionStorage.removeItem(cfg.DRAFT_RESTORE_KEY);
      } catch {}
      return;
    }

    const wantPath = payload.returnPath || '/home';
    const currentPath = location.pathname + location.search;

    if (payload.isReply && wantPath !== '/home' && !currentPath.startsWith(wantPath)) {
      if (!navigatedToReturnPath) {
        navigatedToReturnPath = true;
        st.spaNavigate(wantPath);
      }
      return;
    }

    const ta = document.querySelector('[data-testid="tweetTextarea_0"]');
    if (!ta) return;

    draftRestored = true;
    try {
      sessionStorage.removeItem(cfg.DRAFT_RESTORE_KEY);
    } catch {}

    if (payload.text) {
      ta.focus();
      const dt = new DataTransfer();
      dt.setData('text/plain', payload.text);
      ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    }
  }

  function triggerSafeNativeSwitch(targetHandle, textareaEl) {
    closePopover();
    const currentUser = (st.getUsername() || '').toLowerCase();
    if (currentUser === targetHandle.toLowerCase()) return;

    saveComposerDraft(textareaEl);

    const switcherBtn = document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]');
    if (!switcherBtn) return;
    switcherBtn.click();

    let attempts = 0;
    const tryClickTarget = () => {
      attempts++;
      const layers = document.getElementById('layers');
      const cells = layers ? Array.from(layers.querySelectorAll('[data-testid="UserCell"]')) : [];
      const targetCell = cells.find((c) => {
        const m = (c.innerText || '').match(/@([A-Za-z0-9_]+)/);
        return m && m[1].toLowerCase() === targetHandle.toLowerCase();
      });
      if (targetCell) {
        targetCell.click();
        return;
      }
      if (attempts < 15) setTimeout(tryClickTarget, 80);
    };
    setTimeout(tryClickTarget, 80);
  }

  function openPopover(composerRef) {
    closePopover();

    const anchorEl = composerRef.avatar;
    const rect = anchorEl.getBoundingClientRect();
    const popover = document.createElement('div');
    popover.id = 'betterx-account-popover';
    popover.className = 'bx-account-popover';

    const top = Math.min(rect.bottom + 8, window.innerHeight - 240);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - 296));
    popover.style.top = `${top}px`;
    popover.style.left = `${left}px`;

    const header = document.createElement('div');
    header.className = 'bx-account-popover-header';
    header.textContent = cfg.t('switchAccountTitle');
    popover.appendChild(header);

    const body = document.createElement('div');
    popover.appendChild(body);

    const accounts = st.state.cachedAccounts;
    if (!accounts || accounts.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'bx-account-popover-empty';
      empty.textContent = cfg.t('noOtherAccounts');
      body.appendChild(empty);
    } else {
      const currentHandle = (st.getUsername() || '').toLowerCase();
      for (const acc of accounts) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bx-account-popover-item';

        const img = document.createElement('img');
        img.className = 'bx-account-popover-avatar';
        img.src = acc.avatar || '';
        img.alt = `@${acc.handle}`;

        const meta = document.createElement('div');
        meta.className = 'bx-account-popover-meta';

        const nameEl = document.createElement('span');
        nameEl.className = 'bx-account-popover-name';
        nameEl.textContent = acc.name;

        const handleEl = document.createElement('span');
        handleEl.className = 'bx-account-popover-handle';
        handleEl.textContent = `@${acc.handle}`;

        meta.appendChild(nameEl);
        meta.appendChild(handleEl);

        btn.appendChild(img);
        btn.appendChild(meta);

        if (acc.handle.toLowerCase() === currentHandle) {
          btn.appendChild(cfg.createUiIcon('check', 'bx-account-popover-check'));
        }

        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          triggerSafeNativeSwitch(acc.handle, composerRef.textarea);
        });

        body.appendChild(btn);
      }
    }

    document.body.appendChild(popover);

    const onOutsideClick = (e) => {
      if (!popover.contains(e.target) && !anchorEl.contains(e.target)) {
        closePopover();
        document.removeEventListener('mousedown', onOutsideClick, true);
      }
    };
    setTimeout(() => document.addEventListener('mousedown', onOutsideClick, true), 0);
  }

  function enhanceComposerAvatars() {
    tryRestoreComposerDraft();
    if (!st.state.settings.composerAccountSwitcher) return;
    const currentUser = (st.getUsername() || '').toLowerCase();
    if (!currentUser) return;

    const textareas = document.querySelectorAll('[data-testid="tweetTextarea_0"]');
    for (const ta of textareas) {
      let container = ta.parentElement;
      let avatar = null;
      for (let depth = 0; depth < 40 && container; depth++) {
        if (container === document.body || container.getAttribute('data-testid') === 'primaryColumn') {
          break;
        }
        for (const cand of container.querySelectorAll('[data-testid^="UserAvatar-Container-"]')) {
          if (cand.closest('article[data-testid="tweet"]')) continue;
          if ((cand.getAttribute('data-testid') || '').toLowerCase() === `useravatar-container-${currentUser}`) {
            avatar = cand;
            break;
          }
        }
        if (avatar) break;
        container = container.parentElement;
      }
      if (!avatar || avatar.dataset.bxSwitcherBound === '1') continue;

      avatar.dataset.bxSwitcherBound = '1';
      avatar.classList.add('bx-composer-avatar-switchable');
      avatar.title = cfg.t('switchAccountTooltip');

      const ref = { avatar, textarea: ta };
      const clickTarget = avatar.closest('a') || avatar;
      clickTarget.addEventListener(
        'click',
        (event) => {
          if (!st.state.settings.composerAccountSwitcher) return;
          event.preventDefault();
          event.stopPropagation();
          openPopover(ref);
        },
        true
      );
    }
  }

  window.addEventListener('bx:accounts', (event) => {
    if (Array.isArray(event.detail) && event.detail.length > 0) {
      st.state.cachedAccounts = event.detail;
      st.persistAccountsCache();
    }
  });

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.tempAccountPost = { enhanceComposerAvatars };
})();
