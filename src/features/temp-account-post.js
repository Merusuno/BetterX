(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;

  function closePopover() {
    const existing = document.getElementById('betterx-account-popover');
    if (existing) existing.remove();
  }

  function setAvatarVisual(avatarEl, imageUrl) {
    if (!avatarEl) return;
    const img = avatarEl.querySelector('img');
    if (img) {
      if (!img.dataset.bxOrigSrc) img.dataset.bxOrigSrc = img.src;
      img.src = imageUrl || img.dataset.bxOrigSrc;
    }
    const bgDiv = avatarEl.querySelector('div[style*="background-image"]');
    if (bgDiv) {
      if (!bgDiv.dataset.bxOrigBg) bgDiv.dataset.bxOrigBg = bgDiv.style.backgroundImage;
      bgDiv.style.backgroundImage = imageUrl ? `url("${imageUrl}")` : bgDiv.dataset.bxOrigBg;
    }
  }

  function restoreAvatarVisual(avatarEl) {
    if (!avatarEl) return;
    avatarEl.classList.remove('is-temp-active');
    const img = avatarEl.querySelector('img');
    if (img && img.dataset.bxOrigSrc) img.src = img.dataset.bxOrigSrc;
    const bgDiv = avatarEl.querySelector('div[style*="background-image"]');
    if (bgDiv && bgDiv.dataset.bxOrigBg) bgDiv.style.backgroundImage = bgDiv.dataset.bxOrigBg;
  }

  function clearTempAccountSelection(notifyHook = true) {
    st.state.activeTempAccount = null;
    if (notifyHook) {
      window.dispatchEvent(new CustomEvent('bx:set-temp-account', { detail: null }));
    }
    for (const ref of st.state.composerRefs) {
      restoreAvatarVisual(ref.avatar);
      if (ref.pill && ref.pill.parentElement) ref.pill.remove();
      ref.pill = null;
    }
  }

  function applyTempAccountSelection(account, composerRef) {
    const currentUser = (st.getUsername() || '').toLowerCase();
    const originalAccount = st.state.cachedAccounts.find(
      (a) => a.handle.toLowerCase() === currentUser
    );

    if (!account || account.handle.toLowerCase() === currentUser) {
      clearTempAccountSelection(true);
      return;
    }

    clearTempAccountSelection(false);
    st.state.activeTempAccount = {
      targetUserId: account.userId,
      originalUserId: originalAccount?.userId || '',
      handle: account.handle,
      name: account.name,
      avatar: account.avatar,
    };

    window.dispatchEvent(
      new CustomEvent('bx:set-temp-account', {
        detail: {
          targetUserId: st.state.activeTempAccount.targetUserId,
          originalUserId: st.state.activeTempAccount.originalUserId,
        },
      })
    );

    setAvatarVisual(composerRef.avatar, account.avatar);
    composerRef.avatar.classList.add('is-temp-active');

    const pill = document.createElement('div');
    pill.className = 'bx-temp-account-pill';

    const txt = document.createElement('span');
    txt.textContent = cfg.t('tempPostingAs', account.handle);

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'bx-temp-account-clear';
    clearBtn.appendChild(cfg.createUiIcon('close'));
    clearBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      clearTempAccountSelection(true);
    });

    pill.appendChild(txt);
    pill.appendChild(clearBtn);

    const host = composerRef.avatar?.parentElement || composerRef.textarea?.parentElement;
    if (host) {
      host.appendChild(pill);
      composerRef.pill = pill;
    }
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

    const renderList = (accounts) => {
      body.textContent = '';
      if (!accounts || accounts.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'bx-account-popover-empty';
        empty.textContent = cfg.t('noOtherAccounts');
        body.appendChild(empty);
        return;
      }

      const selectedHandle = (
        st.state.activeTempAccount?.handle ||
        st.getUsername() ||
        ''
      ).toLowerCase();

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

        if (acc.handle.toLowerCase() === selectedHandle) {
          btn.appendChild(cfg.createUiIcon('check', 'bx-account-popover-check'));
        }

        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          closePopover();
          applyTempAccountSelection(acc, composerRef);
        });

        body.appendChild(btn);
      }
    };

    document.body.appendChild(popover);

    if (st.state.cachedAccounts.length > 0) {
      renderList(st.state.cachedAccounts);
    } else {
      const loading = document.createElement('div');
      loading.className = 'bx-account-popover-empty';
      loading.textContent = cfg.t('loadingAccounts');
      body.appendChild(loading);

      const onLoaded = () => {
        if (document.getElementById('betterx-account-popover')) {
          renderList(st.state.cachedAccounts);
        }
        window.removeEventListener('bx:accounts', onLoaded);
      };
      window.addEventListener('bx:accounts', onLoaded);
      window.dispatchEvent(new CustomEvent('bx:request-accounts'));
      setTimeout(() => {
        window.removeEventListener('bx:accounts', onLoaded);
        if (document.getElementById('betterx-account-popover') && st.state.cachedAccounts.length === 0) {
          renderList([]);
        }
      }, 2500);
    }

    const onOutsideClick = (e) => {
      if (!popover.contains(e.target) && !anchorEl.contains(e.target)) {
        closePopover();
        document.removeEventListener('mousedown', onOutsideClick, true);
      }
    };
    setTimeout(() => document.addEventListener('mousedown', onOutsideClick, true), 0);
  }

  function enhanceComposerAvatars() {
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

      const ref = { avatar, textarea: ta, pill: null };
      st.state.composerRefs.add(ref);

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

  window.addEventListener('bx:temp-account-cleared', () => {
    clearTempAccountSelection(false);
  });

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.tempAccountPost = {
    enhanceComposerAvatars,
    clearTempAccountSelection,
  };
})();
