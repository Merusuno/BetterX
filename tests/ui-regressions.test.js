const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = (file) => fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8');

function loadDom(document) {
  const window = {};
  vm.runInNewContext(source('dom.js'), { window, document });
  return window.__BetterXD;
}

test('username falls back to the account-switcher avatar when X no longer renders a profile link', () => {
  const nav = { querySelectorAll: () => [], querySelector: () => null };
  const avatar = {
    getAttribute: (name) => (name === 'data-testid' ? 'UserAvatar-Container-ARXVORNK' : null),
  };
  const document = {
    querySelector(selector) {
      if (selector.includes('SideNav_AccountSwitcher_Button') && selector.includes('UserAvatar-Container')) {
        return avatar;
      }
      if (selector.endsWith(' nav') || selector === 'nav[role="navigation"]') return nav;
      return null;
    },
  };
  assert.equal(loadDom(document).getUsername(), 'ARXVORNK');
});

test('username still prefers an explicit profile link when the legacy navigation is present', () => {
  const nav = { querySelectorAll: () => [], querySelector: () => null };
  const profileLink = { getAttribute: (name) => (name === 'href' ? '/legacy_user' : null) };
  const document = {
    querySelector(selector) {
      if (selector === 'a[data-testid="AppTabBar_Profile_Link"]') return profileLink;
      if (selector.endsWith(' nav') || selector === 'nav[role="navigation"]') return nav;
      return null;
    },
  };
  assert.equal(loadDom(document).getUsername(), 'legacy_user');
});

test('the injected second-timeline pane is never returned as the right sidebar', () => {
  const pane = {
    tagName: 'ASIDE',
    id: 'betterx-second-timeline',
    matches: (selector) => selector.includes('#betterx-second-timeline'),
  };
  const header = { tagName: 'HEADER', matches: () => false };
  const primary = { tagName: 'MAIN', matches: () => false };
  primary.parentElement = { children: [header, primary, pane] };
  const legacySidebar = { tagName: 'DIV' };
  const document = {
    querySelector: (selector) => (selector === 'main' ? primary : selector === '[data-testid="sidebarColumn"]' ? legacySidebar : null),
    querySelectorAll: () => [],
  };
  assert.equal(loadDom(document).getRightSidebar(), legacySidebar);
});

test('the generic aside fallback skips the injected pane and finds the real sidebar', () => {
  const pane = {
    tagName: 'ASIDE',
    id: 'betterx-second-timeline',
    matches: (selector) => selector.includes('betterx-second-timeline'),
  };
  const realAside = {
    tagName: 'ASIDE',
    matches: () => false,
    querySelector: (selector) => (selector.includes('input') ? {} : null),
  };
  const primary = { tagName: 'MAIN', matches: () => false, parentElement: { children: [] } };
  const document = {
    querySelector: (selector) => (selector === 'main' ? primary : selector === '[data-testid="sidebarColumn"]' ? null : null),
    querySelectorAll: (selector) => (selector === 'aside' ? [pane, realAside] : []),
  };
  assert.equal(loadDom(document).getRightSidebar(), realAside);
});

test('right-sidebar fallback ignores the injected second timeline', () => {
  const pane = { tagName: 'ASIDE', id: 'betterx-second-timeline' };
  const realAside = { tagName: 'ASIDE' };
  const window = { __BetterXD: { getRightSidebar: () => null } };
  const document = {
    querySelector(selector) {
      if (selector === '[data-testid="sidebarColumn"]') return null;
      if (selector === 'main ~ aside') return pane; // the old, unsafe fallback
      if (selector.startsWith('main ~ aside:not(')) return realAside;
      return null;
    },
  };
  vm.runInNewContext(source('features/right-sidebar.js'), { window, document });
  assert.equal(window.__BetterXFeatures.rightSidebar.getSidebar(), realAside);
});

test('verification cleanup keeps the innermost promo block, not the whole profile header wrapper', () => {
  const window = {};
  vm.runInNewContext(source('features/profile-cleanup.js'), { window });
  const { innermostBlocks } = window.__BetterXFeatures.profileCleanup;
  const inner = { id: 'promo', contains: (node) => node === inner };
  const sibling = { id: 'other-promo', contains: (node) => node === sibling };
  const outer = { id: 'profile-header', contains: (node) => node === outer || node === inner || node === sibling };
  assert.deepEqual(
    Array.from(innermostBlocks([outer, inner, sibling]), (node) => node.id),
    ['promo', 'other-promo']
  );
});

test('new X right-sidebar cards are hidden individually without broad legacy ancestor selectors', () => {
  const css = source('styles.css');
  for (const href of ['/i/premium_sign_up', '/i/connect_people']) {
    assert.equal(css.includes(`[data-testid="sidebarColumn"] div:has(> aside a[href^="${href}"])`), false, href);
  }
  assert.equal(css.includes('[data-testid="sidebarColumn"] div:has(> nav a[href*="x.com/tos"])'), false);
  assert.equal(css.includes('[data-testid="sidebarColumn"] div:has(> div > section [data-testid="trend"])'), false);
  assert.ok(css.includes('html[data-bx-hide-right-premium="1"] [data-testid="sidebarColumn"] [data-bx-right-card="premium"]'));
  assert.ok(css.includes('html[data-bx-hide-right-sidebar-all="1"][data-bx-right-mode="expand"][data-bx-page="other"] [data-bx-main-layout] > main'));
  assert.ok(css.includes('grid-template-columns: auto minmax(0, 1fr) !important;'));
  assert.ok(css.includes('grid-template-columns: auto minmax(0, 600px) minmax(0, 600px) !important;'));
});

test('wide expand and dual layouts shrink-wrap and center the whole header plus timeline group', () => {
  const css = source('styles.css');
  const expand = css.match(/\[data-bx-right-mode="expand"\]\[data-bx-page="other"\] \[data-bx-main-layout\] \{([^}]+)\}/);
  assert.ok(expand);
  for (const declaration of ['width: fit-content !important;', 'max-width: 100% !important;', 'margin-inline: auto !important;']) {
    assert.ok(expand[1].includes(declaration), 'expand: ' + declaration);
  }
  assert.ok(expand[1].includes('grid-template-columns: auto minmax(0, 1fr) !important;'));
  const dual = css.match(/\[data-bx-dual-active="1"\] \[data-bx-dual-host="1"\] \{([^}]+)\}/);
  assert.ok(dual);
  for (const declaration of ['width: fit-content !important;', 'max-width: 100% !important;', 'margin-inline: auto !important;']) {
    assert.ok(dual[1].includes(declaration), 'dual: ' + declaration);
  }
  assert.ok(dual[1].includes('grid-template-columns: auto minmax(0, 600px) minmax(0, 600px) !important;'));
});

test('long labels moved from More to the native sidebar are not shrunk into an ellipsis', () => {
  const css = source('styles.css');
  const rule = css.match(/a\[data-bx-custom-nav\] > div > div\[dir="ltr"\] \{([^}]+)\}/);
  assert.ok(rule);
  for (const declaration of ['flex: 0 0 auto !important;', 'max-width: none !important;', 'overflow: visible !important;', 'text-overflow: clip !important;']) {
    assert.ok(rule[1].includes(declaration), declaration);
  }
});
