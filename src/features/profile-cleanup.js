(() => {
  function isProfileSubListPage() {
    return /\/(followers|following|verified_followers|subscribers|lists|communities|topics)(\/|$)/.test(
      location.pathname
    );
  }

  function cleanProfileEditImagine() {
    if (!location.pathname.startsWith('/settings/profile')) return;
    const layers = document.getElementById('layers');
    if (!layers) return;

    for (const btn of layers.querySelectorAll('button, a, div[role="button"]')) {
      const aria = (btn.getAttribute('aria-label') || '').toLowerCase();
      if (aria.includes('imagine')) {
        btn.setAttribute('data-bx-profile-el', 'imagine');
      }
    }

    const leaf = Array.from(layers.querySelectorAll('span, div')).find((el) => {
      if (el.childElementCount > 0) return false;
      const txt = (el.innerText || '').trim();
      const lower = txt.toLowerCase();
      return txt.includes('Imagineで画像を編集') || lower.includes('edit image with imagine');
    });

    if (leaf) {
      let target = leaf;
      let p = leaf.parentElement;
      for (let i = 0; i < 6 && p && p !== layers; i++) {
        const hasProtected = !!p.querySelector(
          'button[aria-label*="プロフィール画像"], button[aria-label*="バナー"], button[aria-label*="photo" i], button[aria-label*="banner" i], input[type="file"]'
        );
        if (hasProtected) break;
        target = p;
        if (p.querySelector('button')) break;
        p = p.parentElement;
      }
      target.setAttribute('data-bx-profile-el', 'imagine');
    }
  }

  function cleanProfileElements() {
    cleanProfileEditImagine();
    const primary = document.querySelector('[data-testid="primaryColumn"]');
    if (!primary) return;

    const userName = primary.querySelector('[data-testid="UserName"]');
    if (!userName) return;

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
        el.setAttribute('data-bx-profile-el', 'verify');
      }
    }

    const candidates = primary.querySelectorAll('div[role="status"], aside, section > div > div > div');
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
          el.setAttribute('data-bx-profile-el', 'verify');
        }
      }
    }

    const moneyEls = primary.querySelectorAll(
      'a[href^="/i/money"], button[aria-label*="Money" i]:not([aria-label*="@"]), button[data-testid*="money" i]'
    );
    for (const el of moneyEls) {
      el.setAttribute('data-bx-profile-el', 'xmoney');
    }

    if (!isProfileSubListPage()) {
      const cells = Array.from(primary.querySelectorAll('[data-testid="cellInnerDiv"]'));
      let inWhoToFollow = false;
      for (const cell of cells) {
        const h2 = (cell.querySelector('h2')?.innerText || '').trim();
        const lowerH2 = h2.toLowerCase();
        const hasUserCell = !!cell.querySelector('[data-testid="UserCell"]');
        const hasConnectLink = !!cell.querySelector('a[href*="/i/connect_people"]');

        if (
          lowerH2.includes('who to follow') ||
          lowerH2.includes('you might like') ||
          h2.includes('おすすめユーザー') ||
          h2.includes('おすすめアカウント')
        ) {
          inWhoToFollow = true;
          cell.setAttribute('data-bx-profile-el', 'who-to-follow');
          continue;
        }

        if (inWhoToFollow) {
          if (hasUserCell || hasConnectLink) {
            cell.setAttribute('data-bx-profile-el', 'who-to-follow');
            if (hasConnectLink) inWhoToFollow = false;
          } else {
            inWhoToFollow = false;
          }
        } else if (hasUserCell || hasConnectLink) {
          if (!cell.querySelector('article[data-testid="tweet"]')) {
            cell.setAttribute('data-bx-profile-el', 'who-to-follow');
          }
        }
      }
    }
  }

  window.__BetterXFeatures = window.__BetterXFeatures || {};
  window.__BetterXFeatures.profileCleanup = { cleanProfileElements };
})();
