(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;
  let draftRestored = false;
  let navigatedToReturnPath = false;
  let switching = false;
  let skipLeavePromptUntil = 0;

  window.addEventListener(
    'beforeunload',
    (event) => {
      if (Date.now() < skipLeavePromptUntil) event.stopImmediatePropagation();
    },
    true
  );

  function closePopover() {
    const existing = document.getElementById('betterx-account-popover');
    if (existing) existing.remove();
  }

  function findComposerRoot(textareaEl) {
    let el = textareaEl?.parentElement;
    for (let d = 0; d < 25 && el; d++) {
      if (el.getAttribute('role') === 'dialog' || el.getAttribute('aria-modal') === 'true') return el;
      if (el.querySelector('[data-testid="tweetButton"], [data-testid="tweetButtonInline"]')) return el;
      el = el.parentElement;
    }
    return textareaEl?.closest('[role="dialog"], [aria-modal="true"]') || document.body;
  }

  function detectQuoteUrl(composerRoot) {
    if (!composerRoot) return null;
    const quoteCard = composerRoot.querySelector('[data-testid="attachments"] a[href*="/status/"]');
    if (quoteCard) {
      const m = (quoteCard.getAttribute('href') || '').match(/^(\/[^/]+\/status\/\d+)/);
      if (m) return `https://x.com${m[1]}`;
    }
    const dialogLinks = composerRoot.querySelectorAll('div[role="link"] a[href*="/status/"], a[href*="/status/"]');
    for (const a of dialogLinks) {
      if (a.closest('article[data-testid="tweet"]')) continue;
      const m = (a.getAttribute('href') || '').match(/^(\/[^/]+\/status\/\d+)/);
      if (m) return `https://x.com${m[1]}`;
    }
    return null;
  }

  function saveDraftPayload(payload) {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage?.local) {
        chrome.storage.local.set({ [cfg.DRAFT_RESTORE_KEY]: payload });
      }
    } catch {}
    try {
      sessionStorage.setItem(
        cfg.DRAFT_RESTORE_KEY,
        JSON.stringify(payload)
      );
    } catch {}
  }

  function clearDraftPayload() {
    try {
      sessionStorage.removeItem(cfg.DRAFT_RESTORE_KEY);
    } catch {}
    try {
      if (typeof chrome !== 'undefined' && chrome.storage?.local) {
        chrome.storage.local.remove(cfg.DRAFT_RESTORE_KEY);
      }
    } catch {}
  }

  function loadDraftPayload(callback) {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.get(cfg.DRAFT_RESTORE_KEY, (res) => {
        if (!chrome.runtime?.lastError && res?.[cfg.DRAFT_RESTORE_KEY]) {
          callback(res[cfg.DRAFT_RESTORE_KEY]);
          return;
        }
        try {
          const raw = sessionStorage.getItem(cfg.DRAFT_RESTORE_KEY);
          callback(raw ? JSON.parse(raw) : null);
        } catch {
          callback(null);
        }
      });
      return;
    }
    try {
      const raw = sessionStorage.getItem(cfg.DRAFT_RESTORE_KEY);
      callback(raw ? JSON.parse(raw) : null);
    } catch {
      callback(null);
    }
  }

  async function saveComposerDraft(textareaEl) {
    if (!textareaEl) return;
    const composerRoot = findComposerRoot(textareaEl);
    const text = (textareaEl.innerText || '').trim();
    const isDialog = Boolean(textareaEl.closest('[role="dialog"], [aria-modal="true"]'));
    let returnPath = location.pathname + location.search;

    const quoteUrl = detectQuoteUrl(composerRoot);
    const extras = window.__BetterXFeatures.composerExtras.capture(composerRoot);

    if (isDialog && !quoteUrl) {
      const statusLink = composerRoot?.querySelector('article a[href*="/status/"]');
      if (statusLink) {
        const m = (statusLink.getAttribute('href') || '').match(/^(\/[^/]+\/status\/\d+)/);
        if (m) returnPath = m[1];
      }
    }

    const payload = {
      text,
      returnPath,
      quoteUrl,
      extras,
      isReply: !quoteUrl && (isDialog || /\/status\/\d+/.test(returnPath)),
      mediaFailed: await window.__BetterXFeatures.composerMedia.save(composerRoot),
      ts: Date.now(),
    };
    saveDraftPayload(payload);
  }

  function findComposerTextarea() {
    return (
      document.querySelector('[role="dialog"] [data-testid="tweetTextarea_0"]') ||
      document.querySelector('[data-testid="tweetTextarea_0"]')
    );
  }

  let dialogWaitStart = 0;
  function findRestoreTextarea(payload) {
    const ta = findComposerTextarea();
    if (!ta) return null;
    const expectsDialog = Boolean(payload.quoteUrl) || (payload.returnPath || '').startsWith('/compose/');
    if (expectsDialog && !ta.closest('[role="dialog"]')) {
      if (!dialogWaitStart) {
        dialogWaitStart = Date.now();
        setTimeout(tryRestoreComposerDraft, 5100);
      }
      if (Date.now() - dialogWaitStart < 5000) return null;
    }
    return ta;
  }

  async function restoreText(text, initialTextarea) {
    const compact = (value) => (value || '').replace(/\s+/g, '');
    const readText = () => compact(findComposerTextarea()?.innerText);
    for (let attempt = 0; attempt < 3; attempt++) {
      const ta = findComposerTextarea() || initialTextarea;
      if (attempt === 0 || !readText()) {
        ta.focus();
        const dt = new DataTransfer();
        dt.setData('text/plain', text);
        ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      }
      if (await st.waitFor(() => readText().includes(compact(text)), 1000)) return true;
    }
    return false;
  }

  async function applyDraft(payload, ta) {
    const getRoot = () => {
      const current = findComposerTextarea();
      return current ? findComposerRoot(current) : document.body;
    };

    const textRestored = !payload.text || Boolean(payload.quoteUrl) || (await restoreText(payload.text, ta));
    if (textRestored) clearDraftPayload();
    await st.sleep(300);

    const { composerMedia, composerExtras } = window.__BetterXFeatures;
    const draftMedia = await composerMedia.take();
    const failed = [...(textRestored ? [] : ['text']), ...(payload.mediaFailed || [])];
    if (draftMedia?.files.length > 0 && !(await composerMedia.restoreFiles(getRoot, draftMedia.files))) {
      failed.push('media');
    }
    failed.push(...(await composerExtras.restore(getRoot, payload.extras)));
    if (
      draftMedia?.pollFiles.length > 0 &&
      !(await composerMedia.restorePollFiles(getRoot, draftMedia.pollFiles))
    ) {
      failed.push('pollMedia');
    }

    if (failed.length > 0) {
      const names = Array.from(new Set(failed))
        .map((key) => cfg.t(`draftPart_${key}`))
        .join(cfg.getLang() === 'ja' ? '・' : ', ');
      st.showToast(cfg.t('draftPartialToast', names), 7000);
    }
  }

  let checkingRestore = false;
  function tryRestoreComposerDraft() {
    if (draftRestored || checkingRestore) return;
    checkingRestore = true;

    loadDraftPayload((payload) => {
      checkingRestore = false;
      if (!payload || Date.now() - (payload.ts || 0) > 60000) {
        draftRestored = true;
        if (payload) {
          clearDraftPayload();
          window.__BetterXFeatures.composerMedia.take();
        }
        return;
      }

      if (payload.quoteUrl) {
        const intentPath = `/intent/post?url=${encodeURIComponent(payload.quoteUrl)}${
          payload.text ? `&text=${encodeURIComponent(payload.text)}` : ''
        }`;
        if (!location.pathname.startsWith('/intent/post') && !location.pathname.startsWith('/compose/post')) {
          if (!navigatedToReturnPath) {
            navigatedToReturnPath = true;
            st.spaNavigate(intentPath);
          }
          return;
        }
      } else if (payload.isReply) {
        const wantPath = payload.returnPath || '/home';
        const currentPath = location.pathname + location.search;
        if (wantPath !== '/home' && !currentPath.startsWith(wantPath)) {
          if (!navigatedToReturnPath) {
            navigatedToReturnPath = true;
            st.spaNavigate(wantPath);
          }
          return;
        }
      }

      const ta = findRestoreTextarea(payload);
      if (!ta) return;

      draftRestored = true;
      applyDraft(payload, ta);
    });
  }

  function abortSwitch() {
    clearDraftPayload();
    window.__BetterXFeatures.composerMedia.take();
    st.showToast(cfg.t('switchFailedToast'), 5000);
  }

  async function triggerSafeNativeSwitch(targetHandle, textareaEl) {
    closePopover();
    const currentUser = (st.getUsername() || '').toLowerCase();
    if (switching || currentUser === targetHandle.toLowerCase()) return;

    switching = true;
    try {
      await saveComposerDraft(textareaEl);
    } catch {
      abortSwitch();
      return;
    } finally {
      switching = false;
    }

    const switcherBtn = document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]');
    if (!switcherBtn) {
      abortSwitch();
      return;
    }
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
        skipLeavePromptUntil = Date.now() + 15000;
        targetCell.click();
        return;
      }
      if (attempts < 15) setTimeout(tryClickTarget, 80);
      else abortSwitch();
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
