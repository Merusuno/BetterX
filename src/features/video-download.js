(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;
  const videoUrls = new Map();
  const MAX_VIDEO_URLS = 3000;

  // The player requests the poster as ?format=jpg&name=..., the API lists it as .jpg.
  const posterKey = (url) => url.split('?')[0].replace(/\.\w+$/, '');

  function findPlayer(video) {
    const helper = window.__BetterXD?.getVideoPlayer;
    const fromHelper = helper ? helper(video) : null;
    return (
      fromHelper ||
      video.closest('[data-press-control][role="group"]') ||
      video.closest('[data-testid="videoPlayer"]') ||
      video.closest('[data-press-control]') ||
      video.parentElement
    );
  }

  function getVideoUrl(player) {
    const videos = Array.from(player.querySelectorAll('video'));
    for (const video of videos) {
      const url = videoUrls.get(posterKey(video.poster || ''));
      if (url) return url;
    }
    return undefined;
  }

  async function download(player) {
    try {
      const started = await chrome.runtime.sendMessage({ type: 'bx:download-video', url: getVideoUrl(player) });
      if (started) return;
    } catch {}
    st.showToast(cfg.t('videoDownloadFailedToast'), 5000);
  }

  function applyVideoDownload() {
    const players = new Set();
    // New X renders both regular videos and GIFs as <video> inside a
    // [data-press-control][role="group"] player; old videoPlayer testids are gone.
    for (const video of document.querySelectorAll('video')) {
      const player = findPlayer(video);
      if (!player) continue;
      player.setAttribute('data-bx-video-player', '');
      players.add(player);
    }
    for (const player of document.querySelectorAll('[data-testid="videoPlayer"]')) {
      players.add(player);
    }

    for (const player of players) {
      const existing = player.querySelector('.bx-video-download');
      if (!st.state.settings.showVideoDownload || !getVideoUrl(player)) {
        existing?.remove();
        continue;
      }
      if (existing) continue;
      // The new player root is a static group; its child .relative is the
      // video box, so mount the absolute button there. If a future DOM changes,
      // fall back to the player itself and ensure it is a containing block.
      const relativeChild = Array.from(player.children).find((child) => {
        if (!child.querySelector?.('video')) return false;
        try {
          return getComputedStyle(child).position !== 'static';
        } catch {
          return false;
        }
      });
      let mount = relativeChild || player;
      if (mount === player) {
        try {
          if (getComputedStyle(player).position === 'static') player.style.position = 'relative';
        } catch {}
      }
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
      mount.appendChild(btn);
    }
  }

  window.addEventListener('bx:videos', (event) => {
    for (const [poster, url] of Object.entries(event.detail || {})) videoUrls.set(posterKey(poster), url);
    while (videoUrls.size > MAX_VIDEO_URLS) {
      videoUrls.delete(videoUrls.keys().next().value);
    }
    applyVideoDownload();
  });

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.videoDownload = {
    applyVideoDownload,
    getVideoUrlCount: () => videoUrls.size,
  };
})();
