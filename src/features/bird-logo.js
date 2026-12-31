(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;

  function findLogoLink() {
    const candidates = [
      document.querySelector('[data-app-frame-nav] a[aria-label="X"][href="/home"]'),
      document.querySelector('[data-app-frame-nav] a[aria-label="X"][href="/"]'),
      document.querySelector('a[aria-label="X"][href="/home"]'),
      document.querySelector('a[aria-label="X"][href="/"]'),
      document.querySelector('header[role="banner"] h1[role="heading"] a[href="/home"]'),
      document.querySelector('a[href="/home"]:has(svg[data-icon="icon-logo-x"])'),
      document.querySelector('a[href="/"]:has(svg[data-icon="icon-logo-x"])'),
    ];
    const found = candidates.find(Boolean);
    if (found) return found;
    const logoUse = document.querySelector('a[href="/home"] use[href="#icon-logo-x"], a[href="/"] use[href="#icon-logo-x"]');
    return logoUse?.closest('a') || null;
  }

  function applyBirdLogo() {
    const logoLink = findLogoLink();
    if (!logoLink) return;

    const existingBird = logoLink.querySelector('svg[data-bx-bird="1"]');
    const nativeSvg = Array.from(logoLink.querySelectorAll('svg')).find(
      (s) => !s.hasAttribute('data-bx-bird') && !s.hasAttribute('data-bx-bird-hidden')
    );
    if (!nativeSvg) return;

    if (st.state.settings.useBirdLogo) {
      if (nativeSvg.style.display !== 'none') nativeSvg.style.display = 'none';
      if (!existingBird) {
        const bird = cfg.createUiIcon('bird', nativeSvg.getAttribute('class') || '');
        bird.setAttribute('data-bx-bird', '1');
        bird.style.width = '30px';
        bird.style.height = '30px';
        nativeSvg.parentElement?.insertBefore(bird, nativeSvg);
      }
    } else {
      if (nativeSvg.style.display === 'none') nativeSvg.style.display = '';
      if (existingBird) existingBird.remove();
    }
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.birdLogo = { applyBirdLogo };
})();
