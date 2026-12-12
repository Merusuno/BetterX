(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;
  let draftRestored = false;
  let navigatedToReturnPath = false;
  let pendingMediaFiles = [];

  function closePopover() {
    const existing = document.getElementById('betterx-account-popover');
    if (existing) existing.remove();
  }

  function fileToRecord(file) {
    return new Promise((resolve) => {
      if (!file || file.size > 4 * 1024 * 1024) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          name: file.name || 'image.png',
          type: file.type || 'image/png',
          dataUrl: typeof reader.result === 'string' ? reader.result : '',
        });
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  function dataUrlToFile(rec) {
    try {
      const [header, base64] = rec.dataUrl.split(',');
      const mime = rec.type || (header.match(/:(.*?);/) || [])[1] || 'application/octet-stream';
      const bin = atob(base64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new File([bytes], rec.name || 'upload.png', { type: mime });
    } catch {
      return null;
    }
  }

  function captureFilesFromList(fileList) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).slice(0, 4);
    Promise.all(files.map(fileToRecord)).then((records) => {
      const valid = records.filter((r) => r && r.dataUrl);
      if (valid.length > 0) {
        pendingMediaFiles = [...pendingMediaFiles, ...valid].slice(-4);
      }
    });
  }

  document.addEventListener(
    'change',
    (e) => {
      const target = e.target;
      if (target && target.tagName === 'INPUT' && target.type === 'file' && target.files?.length) {
        captureFilesFromList(target.files);
      }
    },
    true
  );

  document.addEventListener(
    'paste',
    (e) => {
      const files = e.clipboardData?.files;
      if (files && files.length > 0 && document.activeElement?.closest('[data-testid="tweetTextarea_0"]')) {
        captureFilesFromList(files);
      }
    },
    true
  );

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

  function detectReplyRestriction(composerRoot) {
    if (!composerRoot) return null;
    for (const btn of composerRoot.querySelectorAll('button')) {
      const txt = (btn.innerText || '').trim();
      if (
        txt.includes('返信できます') ||
        txt.includes('フォローしている') ||
        txt.includes('認証済みアカウント') ||
        txt.includes('can reply') ||
        txt.includes('Accounts you follow') ||
        txt.includes('Verified accounts') ||
        txt.includes('Only accounts you mention')
      ) {
        return txt;
      }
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
        JSON.stringify({ ...payload, media: [] })
      );
    } catch {}
  }

  function clearDraftPayload() {
    pendingMediaFiles = [];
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

  function saveComposerDraft(textareaEl) {
    if (!textareaEl) return;
    const composerRoot = findComposerRoot(textareaEl);
    const text = (textareaEl.innerText || '').trim();
    const isDialog = Boolean(textareaEl.closest('[role="dialog"], [aria-modal="true"]'));
    let returnPath = location.pathname + location.search;

    const quoteUrl = detectQuoteUrl(composerRoot);
    const replyRestriction = detectReplyRestriction(composerRoot);

    if (isDialog && !quoteUrl) {
      const statusLink = composerRoot?.querySelector('article a[href*="/status/"]');
      if (statusLink) {
        const m = (statusLink.getAttribute('href') || '').match(/^(\/[^/]+\/status\/\d+)/);
        if (m) returnPath = m[1];
      }
    }

    const hasAttachments = Boolean(
      composerRoot?.querySelector('[data-testid="attachments"] img, [data-testid="attachments"] video')
    );

    const payload = {
      text,
      returnPath,
      quoteUrl,
      replyRestriction,
      isReply: !quoteUrl && (isDialog || /\/status\/\d+/.test(returnPath)),
      media: hasAttachments ? pendingMediaFiles.slice(0, 4) : [],
      ts: Date.now(),
    };
    saveDraftPayload(payload);
  }

  function restoreMediaFiles(composerRoot, mediaRecords) {
    if (!mediaRecords || mediaRecords.length === 0) return;
    const fileInput =
      composerRoot?.querySelector('input[type="file"][data-testid="fileInput"]') ||
      composerRoot?.querySelector('input[type="file"]');
    if (!fileInput) return;

    const dt = new DataTransfer();
    for (const rec of mediaRecords) {
      const file = dataUrlToFile(rec);
      if (file) dt.items.add(file);
    }
    if (dt.files.length === 0) return;
    fileInput.files = dt.files;
    fileInput.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function restoreReplyRestriction(composerRoot, targetLabel) {
    if (!targetLabel) return;
    const lower = targetLabel.toLowerCase();
    if (lower.includes('everyone') || targetLabel.includes('全員')) return;

    const btn = Array.from(composerRoot?.querySelectorAll('button') || []).find((b) => {
      const t = (b.innerText || '').trim();
      return t.includes('返信できます') || t.toLowerCase().includes('can reply');
    });
    if (!btn) return;
    btn.click();

    setTimeout(() => {
      const items = document.querySelectorAll('#layers [role="menuitem"]');
      for (const item of items) {
        const txt = (item.innerText || '').trim();
        if (txt && (txt.includes(targetLabel) || targetLabel.includes(txt))) {
          item.click();
          return;
        }
      }
    }, 250);
  }

  let checkingRestore = false;
  function tryRestoreComposerDraft() {
    if (draftRestored || checkingRestore) return;
    checkingRestore = true;

    loadDraftPayload((payload) => {
      checkingRestore = false;
      if (!payload || Date.now() - (payload.ts || 0) > 60000) {
        draftRestored = true;
        if (payload) clearDraftPayload();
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

      const ta = document.querySelector('[data-testid="tweetTextarea_0"]');
      if (!ta) return;

      draftRestored = true;
      clearDraftPayload();

      const composerRoot = findComposerRoot(ta);

      if (payload.text && !payload.quoteUrl) {
        ta.focus();
        const dt = new DataTransfer();
        dt.setData('text/plain', payload.text);
        ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      }

      if (payload.media && payload.media.length > 0) {
        setTimeout(() => restoreMediaFiles(composerRoot, payload.media), 300);
      }

      if (payload.replyRestriction) {
        setTimeout(() => restoreReplyRestriction(composerRoot, payload.replyRestriction), 450);
      }
    });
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
