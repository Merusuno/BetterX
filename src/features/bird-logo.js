(() => {
  const cfg = window.__BetterXConfig;
  const st = window.__BetterXState;

  function applyBirdLogo() {
    const logoLink = document.querySelector('header[role="banner"] h1[role="heading"] a[href="/home"]');
    if (!logoLink) return;

    const existingBird = logoLink.querySelector('svg[data-bx-bird="1"]');
    const nativeSvg = Array.from(logoLink.querySelectorAll('svg')).find(
      (s) => !s.hasAttribute('data-bx-bird')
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
