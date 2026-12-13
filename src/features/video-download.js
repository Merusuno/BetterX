(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;
  const videoUrls = new Map();

  // The player requests the poster as ?format=jpg&name=..., the API lists it as .jpg.
  const posterKey = (url) => url.split('?')[0].replace(/\.\w+$/, '');

  const getVideoUrl = (player) => videoUrls.get(posterKey(player.querySelector('video')?.poster || ''));

  async function download(player) {
    try {
      const started = await chrome.runtime.sendMessage({ type: 'bx:download-video', url: getVideoUrl(player) });
      if (started) return;
    } catch {}
    st.showToast(cfg.t('videoDownloadFailedToast'), 5000);
  }

  function applyVideoDownload() {
    for (const player of document.querySelectorAll('[data-testid="videoPlayer"]')) {
      const existing = player.querySelector('.bx-video-download');
      if (!st.state.settings.showVideoDownload || !getVideoUrl(player)) {
        existing?.remove();
        continue;
      }
      if (existing) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bx-video-download';
      btn.title = cfg.t('downloadVideo');
      btn.setAttribute('aria-label', btn.title);
      btn.appendChild(cfg.createUiIcon('download'));
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        download(player);
      });
      // Keep Enter and Space from reaching X's player shortcuts.
      btn.addEventListener('keydown', (event) => event.stopPropagation());
      player.appendChild(btn);
    }
  }

  window.addEventListener('bx:videos', (event) => {
    for (const [poster, url] of Object.entries(event.detail || {})) videoUrls.set(posterKey(poster), url);
    applyVideoDownload();
  });

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.videoDownload = { applyVideoDownload };
})();
