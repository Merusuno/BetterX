(() => {
  const DB_NAME = 'betterx_draft_media';
  const STORE = 'drafts';
  const MAX_RECENT = 12;
  const SUBMIT_LABEL_RE =
    /^(post|reply|post all|ポスト|投稿|返信|すべてポスト|すべて投稿|ポストする|投稿する|返信する)$/i;

  const { waitFor } = window.__BetterXState;

  let recentFiles = [];

  function rememberFiles(list) {
    const files = Array.from(list || []).filter((f) => /^(image|video)\//.test(f.type));
    if (files.length > 0) recentFiles = [...recentFiles, ...files].slice(-MAX_RECENT);
  }

  document.addEventListener(
    'change',
    (e) => {
      if (e.target?.tagName === 'INPUT' && e.target.type === 'file') rememberFiles(e.target.files);
    },
    true
  );
  document.addEventListener('paste', (e) => rememberFiles(e.clipboardData?.files), true);
  document.addEventListener('drop', (e) => rememberFiles(e.dataTransfer?.files), true);

  function isSubmitButtonClick(target) {
    const btn = target?.closest?.(
      'button, [role="button"], [data-testid="tweetButton"], [data-testid="tweetButtonInline"]'
    );
    if (!btn) return false;
    if (btn.matches?.('[data-testid="tweetButton"], [data-testid="tweetButtonInline"]')) return true;
    if (btn.tagName !== 'BUTTON' && btn.getAttribute?.('data-slot') !== 'xds-button') return false;
    const text = (btn.textContent || '').replace(/\s+/g, ' ').trim();
    const aria = (btn.getAttribute('aria-label') || '').trim();
    return SUBMIT_LABEL_RE.test(text) || SUBMIT_LABEL_RE.test(aria);
  }

  document.addEventListener(
    'click',
    (e) => {
      if (isSubmitButtonClick(e.target)) recentFiles = [];
    },
    true
  );

  function withStore(mode, run) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open(DB_NAME, 1);
      open.onupgradeneeded = () => open.result.createObjectStore(STORE);
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction(STORE, mode);
        const request = run(tx.objectStore(STORE));
        tx.oncomplete = () => {
          db.close();
          resolve(request?.result);
        };
        tx.onerror = tx.onabort = () => {
          db.close();
          reject(tx.error);
        };
      };
    });
  }

  const sourceOf = (el) => el.currentSrc || el.src || '';

  function toFile(blob, index) {
    const mime = String(blob.type || '').split(';')[0].trim();
    const ext = (mime.split('/')[1] || 'png').replace('jpeg', 'jpg').replace('quicktime', 'mov');
    return new File([blob], `media-${index + 1}.${ext}`, { type: mime });
  }

  async function fetchBlob(url) {
    try {
      const res = await fetch(url, { credentials: 'omit', signal: AbortSignal.timeout(10000) });
      const blob = await res.blob();
      return res.ok && /^(image|video)\//.test(blob.type) ? blob : null;
    } catch {
      return null;
    }
  }

  function getMediaElements(root) {
    if (!root) return [];
    const selector = [
      '[data-testid="attachments"] img',
      '[data-testid="attachments"] video',
      // 2026 composer media tiles (data-media-tile / data-tile-slot li wrappers).
      '[data-media-tile] img',
      '[data-media-tile] video',
      '[data-tile-slot] img',
      '[data-tile-slot] video',
    ].join(', ');
    const all = Array.from(root.querySelectorAll(selector)).filter(
      (el) =>
        !el.closest('article, div[role="link"], [role="menu"], [data-slot^="xds-menu"]') &&
        !(el.tagName === 'IMG' && /^https:\/\/[^/]*twimg\.com\//.test(sourceOf(el)))
    );
    return all.filter((el) => {
      if (el.tagName === 'VIDEO') return true;
      const group = el.closest('[role="group"], li[data-media-tile], li[data-tile-slot]');
      return !group?.querySelector('video');
    });
  }

  function getPollInputs(root) {
    if (!root) return [];
    const legacy = Array.from(root.querySelectorAll('input[name^="Choice"]'));
    if (legacy.length > 0) return legacy;
    return Array.from(root.querySelectorAll('input[type="text"][maxlength="25"]')).filter(
      (el) => !el.closest('[data-grok-composer], [role="menu"]')
    );
  }

  function findPlayButton(img) {
    const box = img.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const scope =
      img.closest('[role="group"]') ||
      img.closest('[data-testid="attachments"]') ||
      img.closest('[data-media-tile], [data-tile-slot]') ||
      img.parentElement;
    if (!scope) return null;
    return Array.from(scope.querySelectorAll('button')).find((b) => {
      const r = b.getBoundingClientRect();
      return r.left <= x && x <= r.right && r.top <= y && y <= r.bottom;
    });
  }

  async function getSource(root, index) {
    const el = getMediaElements(root)[index];
    if (!el) return { url: '', isStill: false };
    const before = sourceOf(el);
    const play = el.tagName === 'IMG' && !before.startsWith('blob:') ? findPlayButton(el) : null;
    if (!play) return { url: before, isStill: false };
    play.click();
    const played = await waitFor(() => {
      const now = getMediaElements(root)[index];
      return now && sourceOf(now) && sourceOf(now) !== before ? sourceOf(now) : null;
    }, 5000);
    return { url: played || before, isStill: !played };
  }

  function getPollRow(input) {
    let row = input;
    while (row.parentElement && getPollInputs(row.parentElement).length === 1) {
      row = row.parentElement;
    }
    return row;
  }

  async function save(root) {
    const failed = [];
    const draft = { files: [], pollFiles: [] };
    const choices = getPollInputs(root);

    if (choices.length > 0) {
      for (let i = 0; i < choices.length; i++) {
        const img = getPollRow(choices[i]).querySelector('img');
        if (!img) continue;
        const blob = await fetchBlob(sourceOf(img));
        if (blob) draft.pollFiles.push({ index: i, file: toFile(blob, i) });
        else if (!failed.includes('pollMedia')) failed.push('pollMedia');
      }
    } else {
      const count = getMediaElements(root).length;
      const spareVideos = recentFiles.filter((f) => f.type.startsWith('video/'));
      for (let i = 0; i < count; i++) {
        const isVideo = getMediaElements(root)[i]?.tagName === 'VIDEO';
        const { url, isStill } = await getSource(root, i);
        const blob = await fetchBlob(url);
        if (isStill) failed.push('media');
        if (blob) draft.files.push(toFile(blob, i));
        else if (isVideo && !url.startsWith('https:') && spareVideos.length > 0) {
          draft.files.push(spareVideos.pop());
          failed.push('mediaGuess');
        } else if (!failed.includes('media')) failed.push('media');
      }
    }

    const hasFiles = draft.files.length > 0 || draft.pollFiles.length > 0;
    try {
      await withStore('readwrite', (store) => (hasFiles ? store.put(draft, 'current') : store.clear()));
    } catch {
      if (hasFiles) failed.push(draft.files.length > 0 ? 'media' : 'pollMedia');
    }
    return Array.from(new Set(failed));
  }

  async function take() {
    try {
      const draft = await withStore('readonly', (store) => store.get('current'));
      await withStore('readwrite', (store) => store.clear());
      return draft || null;
    } catch {
      return null;
    }
  }

  function setInputFiles(input, files) {
    const dt = new DataTransfer();
    for (const file of files) dt.items.add(file);
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  async function restoreFiles(getRoot, files) {
    const findFileInput = () => {
      const root = getRoot();
      if (!root) return null;
      const legacy = root.querySelector('input[data-testid="fileInput"]:not([disabled])');
      if (legacy) return legacy;
      const current = root.querySelector('input[type="file"][multiple]:not([disabled])');
      if (current) return current;
      // Inline/modal roots can contain several post editors; prefer the one
      // under the active [data-compose-post-id].
      const post = root.querySelector('[data-compose-post-id]');
      return post?.querySelector('input[type="file"]:not([accept*=".srt"]):not([disabled])') || null;
    };
    const input = await waitFor(findFileInput, 4000);
    if (!input) return false;
    setInputFiles(input, files);
    return Boolean(await waitFor(() => getMediaElements(getRoot()).length >= files.length, 10000));
  }

  async function restorePollFiles(getRoot, pollFiles) {
    const getRow = (index) => {
      const choice = getPollInputs(getRoot())[index];
      return choice ? getPollRow(choice) : null;
    };
    let ok = true;
    for (const { index, file } of pollFiles) {
      const input = getRow(index)?.querySelector('input[type="file"]');
      if (!input) {
        ok = false;
        continue;
      }
      setInputFiles(input, [file]);
      if (!(await waitFor(() => getRow(index)?.querySelector('img'), 8000))) ok = false;
    }
    return ok;
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.composerMedia = { save, take, restoreFiles, restorePollFiles };
})();
