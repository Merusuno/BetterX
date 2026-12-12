(() => {
  function cleanProfileElements() {
    const primary = document.querySelector('[data-testid="primaryColumn"]');
    if (!primary) return;

    const userName = primary.querySelector('[data-testid="UserName"]');
    if (userName) {
      for (const el of userName.querySelectorAll('a, button')) {
        const href = (el.getAttribute('href') || '').toLowerCase();
        const txt = (el.innerText || '').trim().toLowerCase();
        if (
          href.startsWith('/i/premium_sign_up') ||
          href.startsWith('/i/verified-choose') ||
          txt === 'get verified' ||
          txt === '認証される' ||
          txt === '認証を受ける'
        ) {
          el.setAttribute('data-bx-profile-el', 'get-verified');
        }
      }
    }

    const candidates = primary.querySelectorAll('div[role="status"], aside, div[data-testid], div');
    for (const el of candidates) {
      if (el.hasAttribute('data-bx-profile-el')) continue;
      if (el.childElementCount > 6) continue;
      const txt = (el.innerText || '').trim();
      if (txt.length < 10 || txt.length > 260) continue;
      const lower = txt.toLowerCase();
      if (
        (lower.includes("aren't verified") ||
          lower.includes('aren’t verified') ||
          lower.includes('not verified yet') ||
          txt.includes('まだ認証されていません') ||
          txt.includes('認証されていません')) &&
        el.querySelector('a[href*="/i/premium"], a[href*="/i/verified"], button')
      ) {
        const parentHasSame = el.parentElement && (el.parentElement.innerText || '').trim() === txt;
        if (!parentHasSame) {
          el.setAttribute('data-bx-profile-el', 'not-verified-banner');
        }
      }
    }

    const moneyEls = primary.querySelectorAll(
      'a[href^="/i/money"], button[aria-label*="Money" i], button[data-testid*="money" i]'
    );
    for (const el of moneyEls) {
      el.setAttribute('data-bx-profile-el', 'xmoney');
    }
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.profileCleanup = { cleanProfileElements };
})();
