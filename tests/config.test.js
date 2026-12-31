const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadConfig() {
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'config.js'), 'utf8'), {
    window,
    document: {},
    navigator: {},
  });
  return window.__BetterXConfig;
}

const el = (attrs = {}) => ({
  getAttribute(name) {
    return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
  },
});

test('navigation items match the 2026 X hrefs without data-testid', () => {
  const { NAV_ITEMS } = loadConfig();
  const cases = [
    [{ href: '/home' }, 'home'],
    [{ href: '/explore' }, 'explore'],
    [{ href: '/notifications' }, 'notifications'],
    [{ href: '/i/connect_people' }, 'follow'],
    [{ href: '/i/chat' }, 'chat'],
    [{ href: '/messages' }, 'chat'],
    [{ href: '/i/calls' }, 'calls'],
    [{ href: '/i/grok' }, 'grok'],
    [{ href: 'https://grok.com/?build_modal=true&referrer=x_grok_build_tab' }, 'grok'],
    [{ href: '/i/money' }, 'money'],
    [{ href: '/i/history' }, 'history'],
    [{ href: '/i/bookmarks' }, 'bookmarks'],
    [{ href: '/follower_requests' }, 'follower_requests'],
    [{ href: '/some_user' }, 'profile'],
    [{ href: '/some_user/lists' }, 'lists'],
    [{ href: '/some_user/communities' }, 'communities'],
    [{ href: '/i/premium_sign_up' }, 'premium'],
    [{ href: '/i/premium' }, 'premium'],
    [{ href: '/i/jf/creators/studio' }, 'creator_studio'],
    [{ href: '/compose/articles' }, 'articles'],
    [{ href: '/i/premium-business?referring_page=primary_nav' }, 'business'],
    [{ href: 'https://ads.x.com/?ref=gl-tw-tw-twitter-ads-rweb' }, 'ads'],
    [{ href: '/i/spaces/start' }, 'spaces'],
    [{ href: '/settings' }, 'settings'],
  ];

  for (const [attrs, expected] of cases) {
    const matches = Array.from(NAV_ITEMS.filter((item) => item.match(el(attrs))).map((item) => item.id));
    assert.deepEqual(matches, [expected], JSON.stringify(attrs));
  }
});

test('profile matcher does not claim fixed root paths', () => {
  const { NAV_ITEMS } = loadConfig();
  const profile = NAV_ITEMS.find((item) => item.id === 'profile');
  for (const href of ['/home', '/explore', '/settings', '/notifications', '/logout', '/search']) {
    assert.equal(profile.match(el({ href })), false, href);
  }
  assert.equal(profile.match(el({ href: '/test_user' })), true);
});
