(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;
  let draftRestored = false;
  let navigatedToReturnPath = false;
  let switching = false;
  let skipLeavePromptUntil = 0;
  let popoverCleanup = null;
  let popoverOpenTimer = null;
  const switchHandlers = new WeakMap();

  window.addEventListener(
    'beforeunload',
    (event) => {
      if (Date.now() < skipLeavePromptUntil) event.stopImmediatePropagation();
    },
    true
  );

  function closePopover() {
    if (popoverOpenTimer) {
      clearTimeout(popoverOpenTimer);
      popoverOpenTimer = null;
    }
    const existing = document.getElementById('betterx-account-popover');
    if (existing) existing.remove();
    if (popoverCleanup) {
      popoverCleanup();
      popoverCleanup = null;
    }
  }

  const SUBMIT_LABEL_RE = /^(post|reply|post all|schedule|update|ポスト|投稿|返信|すべてポスト|すべて投稿|予約|更新|ポストする|投稿する|返信する|予約する|更新する)$/i;

  function isVisible(el) {
    if (!el) return false;
    if (el.getClientRects && el.getClientRects().length === 0) return false;
    try {
      const style = getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden';
    } catch {
      return true;
    }
  }

  function isSubmitButton(el) {
    if (!el) return false;
    if (el.matches?.('[data-testid="tweetButton"], [data-testid="tweetButtonInline"]')) return true;
    if (el.tagName !== 'BUTTON' && el.getAttribute?.('data-slot') !== 'xds-button') return false;
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    return SUBMIT_LABEL_RE.test(text);
  }

  function findSubmitButton(root) {
    if (!root) return null;
    const legacy = root.querySelector?.('[data-testid="tweetButton"], [data-testid="tweetButtonInline"]');
    if (legacy) return legacy;
    const buttons = Array.from(root.querySelectorAll?.('button') || []).filter(isSubmitButton);
    return buttons[buttons.length - 1] || null;
  }

  function findComposerRoot(textareaEl) {
    let el = textareaEl?.parentElement;
    let fallback = null;
    for (let d = 0; d < 30 && el && el !== document.documentElement; d++) {
      // 2026 X: the modal composer surface carries data-composer="v1"/"v2".
      if (el.hasAttribute?.('data-composer')) return el;
      if (el.getAttribute?.('role') === 'dialog' || el.getAttribute?.('aria-modal') === 'true') return el;
      if (!fallback && findSubmitButton(el)) fallback = el;
      if (el === document.body) break;
      el = el.parentElement;
    }
    return (
      fallback ||
      textareaEl?.closest?.('[data-composer], [role="dialog"], [aria-modal="true"]') ||
      textareaEl?.closest?.('[data-compose-post-id]') ||
      document.body
    );
  }

  function detectQuoteUrl(composerRoot) {
    if (!composerRoot) return null;
    const isArticle = (a) => Boolean(a.closest?.('article, [role="article"], [data-testid="tweet"]'));
    const quoteCard =
      composerRoot.querySelector('[data-testid="attachments"] a[href*="/status/"]') ||
      composerRoot.querySelector('[data-compose-post-id] a[href*="/status/"]');
    if (quoteCard) {
      const m = (quoteCard.getAttribute('href') || '').match(/^(\/[^/]+\/status\/\d+)/);
      if (m) return `https://x.com${m[1]}`;
    }
    const dialogLinks = composerRoot.querySelectorAll('div[role="link"] a[href*="/status/"], a[href*="/status/"]');
    for (const a of dialogLinks) {
      if (isArticle(a)) continue;
      const m = (a.getAttribute('href') || '').match(/^(\/[^/]+\/status\/\d+)/);
      if (m) return `https://x.com${m[1]}`;
    }
    return null;
  }

  function saveDraftPayload(payload) {
    try {
      st.persistLocal(cfg.DRAFT_RESTORE_KEY, payload);
    } catch {}
    try {
      sessionStorage.setItem(cfg.DRAFT_RESTORE_KEY, JSON.stringify(payload));
    } catch {}
  }

  function clearDraftPayload() {
    try {
      sessionStorage.removeItem(cfg.DRAFT_RESTORE_KEY);
    } catch {}
    try {
      chrome.storage?.local.remove(cfg.DRAFT_RESTORE_KEY);
    } catch {}
  }

  async function loadDraftPayload() {
    try {
      const stored = await chrome.storage.local.get(cfg.DRAFT_RESTORE_KEY);
      if (stored[cfg.DRAFT_RESTORE_KEY]) return stored[cfg.DRAFT_RESTORE_KEY];
    } catch {}
    try {
      return JSON.parse(sessionStorage.getItem(cfg.DRAFT_RESTORE_KEY));
    } catch {
      return null;
    }
  }

  async function saveComposerDraft(textareaEl) {
    if (!textareaEl) return;
    const composerRoot = findComposerRoot(textareaEl);
    const text = (textareaEl.value || textareaEl.innerText || '').trim();
    const isDialog = Boolean(textareaEl.closest('[role="dialog"], [aria-modal="true"], [data-composer]'));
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
    const legacy =
      document.querySelector('[role="dialog"] [data-testid="tweetTextarea_0"]') ||
      document.querySelector('[data-testid="tweetTextarea_0"]');
    if (legacy) return legacy;
    const selectors = [
      '[data-composer] textarea[aria-autocomplete="list"]',
      '[data-compose-post-id] textarea[aria-autocomplete="list"]',
      '[role="dialog"] textarea[aria-autocomplete="list"]',
      '[data-composer] textarea[placeholder]',
      '[data-compose-post-id] textarea[placeholder]',
      '[role="dialog"] textarea[placeholder]',
      '[data-composer] textarea',
      '[data-compose-post-id] textarea',
      '[role="dialog"] textarea',
    ];
    for (const selector of selectors) {
      const found = Array.from(document.querySelectorAll(selector)).find(
        (el) => !el.closest('[data-grok-composer]') && isVisible(el)
      );
      if (found) return found;
    }
    return null;
  }

  let dialogWaitStart = 0;
  function findRestoreTextarea(payload) {
    const ta = findComposerTextarea();
    if (!ta) return null;
    const expectsDialog = Boolean(payload.quoteUrl) || (payload.returnPath || '').startsWith('/compose/');
    if (expectsDialog && !ta.closest('[role="dialog"], [aria-modal="true"], [data-composer]')) {
      if (!dialogWaitStart) {
        dialogWaitStart = Date.now();
        setTimeout(tryRestoreComposerDraft, 5100);
      }
      if (Date.now() - dialogWaitStart < 5000) return null;
    }
    return ta;
  }

  async function restoreText(text, initialTextarea, isPrefilled) {
    const compact = (value) => (value || '').replace(/\s+/g, '');
    const readValue = (ta) => (ta ? `${ta.value ?? ''}\n${ta.innerText ?? ''}` : '');
    const readText = () => compact(readValue(findComposerTextarea()));
    const isRestored = () => readText().includes(compact(text));
    if (isPrefilled && (await st.waitFor(isRestored, 3000))) return true;
    for (let attempt = 0; attempt < 3; attempt++) {
      const ta = findComposerTextarea() || initialTextarea;
      if (!ta) return false;
      if ((attempt === 0 && !isPrefilled) || !readText()) {
        ta.focus();
        const dt = new DataTransfer();
        dt.setData('text/plain', text);
        ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      }
      if (await st.waitFor(isRestored, 900)) return true;
      if (ta.tagName === 'TEXTAREA') {
        try {
          const proto = ta instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          Object.getOwnPropertyDescriptor(proto, 'value').set.call(ta, text);
          ta.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
          if (await st.waitFor(isRestored, 500)) return true;
        } catch {}
      }
    }
    return false;
  }

  async function applyDraft(payload, ta) {
    const getRoot = () => {
      const current = findComposerTextarea();
      return current ? findComposerRoot(current) : document.body;
    };

    const textRestored = !payload.text || (await restoreText(payload.text, ta, Boolean(payload.quoteUrl)));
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
  let pendingDraft = null;
  let fallbackTimer = null;

  async function tryRestoreComposerDraft() {
    if (draftRestored || checkingRestore) return;
    if (!pendingDraft) {
      checkingRestore = true;
      const payload = await loadDraftPayload();
      checkingRestore = false;
      if (!payload || Date.now() - (payload.ts || 0) > 60000) {
        draftRestored = true;
        if (payload) {
          clearDraftPayload();
          window.__BetterXFeatures.composerMedia.take();
        }
        return;
      }
      pendingDraft = payload;
    }
    if (!fallbackTimer && st.getUsername()) fallbackTimer = setTimeout(restoreInPlainComposer, 10000);
    restorePendingDraft(pendingDraft);
  }

  function restorePendingDraft(payload) {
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
  }

  // The new account may not be able to open the original post, so its reply box never appears.
  function restoreInPlainComposer() {
    if (draftRestored) return;
    const lost = [];
    if (pendingDraft.quoteUrl) lost.push('quote');
    else if (/\/status\/\d+/.test(pendingDraft.returnPath || '')) lost.push('replyTarget');
    pendingDraft = {
      ...pendingDraft,
      quoteUrl: null,
      isReply: false,
      returnPath: '/compose/post',
      mediaFailed: [...(pendingDraft.mediaFailed || []), ...lost],
    };
    dialogWaitStart = 0;
    st.spaNavigate('/compose/post');
    tryRestoreComposerDraft();
  }

  function abortSwitch(menuOpened = false) {
    switching = false;
    clearDraftPayload();
    window.__BetterXFeatures.composerMedia.take();
    st.showToast(cfg.t('switchFailedToast'), 5000);
    // Failed or timed-out switches can leave the account menu open.
    if (!menuOpened || !hasOpenAccountMenu()) return;
    let tries = 0;
    const closeMenu = () => {
      if (tries >= 3 || !hasOpenAccountMenu()) return;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      tries++;
      if (tries < 3) setTimeout(closeMenu, 80);
    };
    closeMenu();
  }

  function findAccountSwitcherButton() {
    const legacy = document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]');
    if (legacy) return legacy;
    const nav =
      window.__BetterXD?.getNav?.() ||
      document.querySelector('[data-app-frame-nav] nav, nav[aria-label="Primary"], header[role="banner"] nav, nav[role="navigation"]');
    const scope = nav || document;
    const buttons = Array.from(scope.querySelectorAll('button[aria-label], button[aria-haspopup="menu"]')).filter(isVisible);
    let found = buttons.find((b) =>
      /^(account menu|アカウントメニュー|アカウント切替|アカウント)$/i.test((b.getAttribute('aria-label') || '').trim())
    );
    if (found) return found;
    found = buttons.find((b) => {
      const label = (b.getAttribute('aria-label') || '').trim();
      if (/^(more|もっと見る|その他)$/i.test(label)) return false;
      return Boolean(b.querySelector('[data-post-avatar], img'));
    });
    if (found) return found;
    return (
      buttons.find((b) => /@[A-Za-z0-9_]+/.test(b.innerText || '') && b.querySelector('img')) || null
    );
  }

  function getAccountMenuCells() {
    const selectors = [
      '[role="menu"] [role="menuitemradio"]',
      '[data-slot="xds-menu-content"] [data-slot="xds-menu-radio-item"]',
      '[data-slot="xds-menu-radio-item"]',
      '[data-testid="UserCell"]',
    ];
    const cells = Array.from(document.querySelectorAll(selectors.join(', '))).filter(isVisible);
    // Legacy #layers fallback is covered by the testid selector above, but keep
    // the explicit query for older DOM where the menu lived in #layers.
    const legacy = Array.from(document.querySelectorAll('#layers [data-testid="UserCell"]')).filter(isVisible);
    for (const c of legacy) {
      if (!cells.includes(c)) cells.push(c);
    }
    return cells;
  }

  function hasOpenAccountMenu() {
    if (getAccountMenuCells().length > 0) return true;
    return Array.from(
      document.querySelectorAll('[role="menu"], [data-slot="xds-menu-content"]')
    ).some(isVisible);
  }

  async function triggerSafeNativeSwitch(targetHandle, textareaEl) {
    closePopover();
    const currentUser = (st.getUsername() || '').toLowerCase();
    if (switching || currentUser === targetHandle.toLowerCase()) return;
    if (findComposerRoot(textareaEl).querySelector('[data-testid="tweetTextarea_1"]')) {
      st.showToast(cfg.t('threadSwitchToast'), 5000);
      return;
    }

    if (!textareaEl || !textareaEl.isConnected) textareaEl = findComposerTextarea();
    switching = true;
    try {
      await saveComposerDraft(textareaEl);
    } catch {
      abortSwitch();
      return;
    }

    const switcherBtn = findAccountSwitcherButton();
    if (!switcherBtn) {
      abortSwitch();
      return;
    }
    switcherBtn.click();

    let attempts = 0;
    const tryClickTarget = () => {
      attempts++;
      const cells = getAccountMenuCells();
      const targetCell = cells.find((c) => {
        const m = (c.innerText || '').match(/@([A-Za-z0-9_]+)/);
        return m && m[1].toLowerCase() === targetHandle.toLowerCase();
      });
      if (targetCell) {
        switching = false;
        skipLeavePromptUntil = Date.now() + 15000;
        targetCell.click();
        return;
      }
      if (attempts < 35) setTimeout(tryClickTarget, 100);
      else abortSwitch(true);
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

    const top = Math.max(12, Math.min(rect.bottom + 8, window.innerHeight - 240));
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
          const textarea =
            composerRef.textarea && composerRef.textarea.isConnected
              ? composerRef.textarea
              : findComposerTextarea();
          triggerSafeNativeSwitch(acc.handle, textarea);
        });

        body.appendChild(btn);
      }
    }

    document.body.appendChild(popover);

    const onOutsideClick = (e) => {
      if (!popover.isConnected) {
        closePopover();
        return;
      }
      if (!popover.contains(e.target) && !anchorEl.contains(e.target)) {
        closePopover();
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closePopover();
    };
    popoverCleanup = () => {
      document.removeEventListener('mousedown', onOutsideClick, true);
      document.removeEventListener('keydown', onKeyDown, true);
    };
    popoverOpenTimer = setTimeout(() => {
      popoverOpenTimer = null;
      if (!popover.isConnected) return;
      document.addEventListener('mousedown', onOutsideClick, true);
      document.addEventListener('keydown', onKeyDown, true);
    }, 0);
  }

  function normalizeAvatarSrc(src) {
    if (!src) return '';
    try {
      return new URL(src, location.href).pathname;
    } catch {
      return String(src).split('?')[0];
    }
  }

  function getCurrentAvatarKey() {
    const btn = findAccountSwitcherButton();
    const img = btn?.querySelector('img');
    return normalizeAvatarSrc(img?.currentSrc || img?.src || '');
  }

  function findComposerAvatar(textareaEl, currentUser) {
    // Legacy DOM: [data-testid="UserAvatar-Container-<handle>"].
    let container = textareaEl.parentElement;
    for (let depth = 0; depth < 40 && container; depth++) {
      if (container === document.body || container.getAttribute('data-testid') === 'primaryColumn') break;
      for (const cand of container.querySelectorAll('[data-testid^="UserAvatar-Container-"]')) {
        if (cand.closest('article[data-testid="tweet"], article, [role="article"]')) continue;
        if ((cand.getAttribute('data-testid') || '').toLowerCase() === `useravatar-container-${currentUser}`) {
          return { avatar: cand, clickTarget: cand.closest('a') || cand };
        }
      }
      container = container.parentElement;
    }

    // 2026 X: composer avatar lives in the avatar column of
    // [data-compose-post-id]; modal composers wrap it in [data-composer].
    const postRoot = textareaEl.closest('[data-compose-post-id]');
    const scope =
      postRoot ||
      textareaEl.closest('[data-composer], [role="dialog"], [aria-modal="true"]') ||
      textareaEl.parentElement;
    if (!scope) return null;
    const ignored = 'article, [role="article"], [data-testid="attachments"], [data-media-tile], [data-tile-slot], [role="menu"], [data-slot^="xds-menu"]';
    const currentKey = getCurrentAvatarKey();
    const avatars = Array.from(scope.querySelectorAll('[data-post-avatar]')).filter((el) => !el.closest(ignored));
    const images = Array.from(scope.querySelectorAll('img')).filter((img) => !img.closest(ignored));
    let avatar = null;
    if (currentKey) {
      avatar = images.find((img) => normalizeAvatarSrc(img.currentSrc || img.src) === currentKey) || null;
    }
    if (!avatar && avatars.length > 0) {
      avatar = avatars[0].querySelector('img') || avatars[0];
    }
    if (!avatar && postRoot) {
      const avatarColumn = postRoot.firstElementChild;
      const cand = avatarColumn?.querySelector?.('img');
      if (cand && !cand.closest(ignored)) avatar = cand;
    }
    if (!avatar && images.length > 0 && !postRoot) avatar = images[0];
    if (!avatar) return null;
    const clickTarget = avatar.closest('button, a, [data-post-avatar]') || avatar;
    return { avatar, clickTarget };
  }

  function getComposerTextareasForAvatars() {
    const found = new Set();
    for (const ta of document.querySelectorAll('[data-testid="tweetTextarea_0"]')) found.add(ta);
    const selectors = [
      '[data-composer] textarea[aria-autocomplete="list"]',
      '[data-compose-post-id] textarea[aria-autocomplete="list"]',
      '[data-composer] textarea[placeholder]',
      '[data-compose-post-id] textarea[placeholder]',
      '[role="dialog"] textarea[aria-autocomplete="list"]',
    ];
    for (const selector of selectors) {
      for (const ta of document.querySelectorAll(selector)) {
        if (ta.closest('[data-grok-composer]')) continue;
        if (!isVisible(ta)) continue;
        found.add(ta);
      }
    }
    return Array.from(found);
  }

  function applySwitchTitle(el) {
    if (!el || typeof el.setAttribute !== 'function') return;
    if (!el.hasAttribute('data-bx-orig-title')) {
      el.setAttribute('data-bx-orig-title', el.getAttribute('title') ?? '');
    }
    el.title = cfg.t('switchAccountTooltip');
  }

  function clearComposerAvatarSwitchers() {
    for (const el of document.querySelectorAll('.bx-composer-avatar-switchable')) {
      el.classList.remove('bx-composer-avatar-switchable');
    }
    for (const el of document.querySelectorAll('[data-bx-orig-title]')) {
      const original = el.getAttribute('data-bx-orig-title');
      if (original) el.setAttribute('title', original);
      else el.removeAttribute('title');
      el.removeAttribute('data-bx-orig-title');
    }
    for (const el of document.querySelectorAll('[data-bx-switcher-bound="1"]')) {
      const handler = switchHandlers.get(el);
      if (handler) el.removeEventListener('click', handler, true);
      switchHandlers.delete(el);
      el.removeAttribute('data-bx-switcher-bound');
    }
  }

  function enhanceComposerAvatars() {
    tryRestoreComposerDraft();
    if (!st.state.settings.composerAccountSwitcher) {
      closePopover();
      if (document.querySelector('.bx-composer-avatar-switchable, [data-bx-switcher-bound="1"]')) {
        clearComposerAvatarSwitchers();
      }
      return;
    }
    const currentUser = (st.getUsername() || '').toLowerCase();
    if (!currentUser) return;

    for (const ta of getComposerTextareasForAvatars()) {
      const found = findComposerAvatar(ta, currentUser);
      if (!found) continue;
      const { avatar, clickTarget } = found;
      if (clickTarget.dataset.bxSwitcherBound === '1') continue;

      clickTarget.dataset.bxSwitcherBound = '1';
      clickTarget.classList.add('bx-composer-avatar-switchable');
      applySwitchTitle(clickTarget);
      if (avatar !== clickTarget) applySwitchTitle(avatar);

      const ref = { avatar, textarea: ta };
      const onSwitchClick = (event) => {
        if (!st.state.settings.composerAccountSwitcher) return;
        event.preventDefault();
        event.stopPropagation();
        if (!ref.textarea || !ref.textarea.isConnected) {
          ref.textarea = findComposerTextarea();
        }
        openPopover(ref);
      };
      switchHandlers.set(clickTarget, onSwitchClick);
      clickTarget.addEventListener('click', onSwitchClick, true);
    }
  }
  window.addEventListener('bx:accounts', (event) => {
    if (Array.isArray(event.detail) && event.detail.length > 0) {
      st.state.cachedAccounts = event.detail;
      st.persistLocal(cfg.ACCOUNTS_CACHE_KEY, st.state.cachedAccounts);
    }
  });

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.tempAccountPost = { enhanceComposerAvatars };
})();
