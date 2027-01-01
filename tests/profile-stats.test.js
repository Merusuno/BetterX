const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = (file) => fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8');
const plain = (value) => JSON.parse(JSON.stringify(value));
const flush = async (rounds = 4) => {
  for (let i = 0; i < rounds; i++) await new Promise((resolve) => setImmediate(resolve));
};

const LABELS = {
  profileStatLikes: 'いいね',
  profileStatLikesTitle: 'このアカウントが付けた「いいね」の数',
  profileStatMedia: 'メディア',
  profileStatMediaTitle: 'このアカウントのメディア投稿数',
  profileStatLists: 'リスト',
  profileStatListsTitle: 'このアカウントが追加されているリストの数',
  profileStatFastFollowers: 'ファストフォロワー',
  profileStatFastFollowersTitle: 'ファストフォロワー（Xの内部指標）',
  profileStatId: 'ID',
  profileStatIdTitle: 'このアカウントの数値ID',
};

function matchesFakeSelector(el, selector) {
  if (selector === 'a[href]') return el.tagName === 'A' && el.hasAttribute('href');
  if (selector === '[data-bx-profile-stat]') return el.hasAttribute('data-bx-profile-stat');
  if (selector === 'main') return el.tagName === 'MAIN';
  if (selector === 'span') return el.tagName === 'SPAN';
  throw new Error('unsupported fake selector: ' + selector);
}

class FakeElement {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.nodeType = 1;
    this.children = [];
    this.parentElement = null;
    this.attributes = new Map();
    this.style = {};
    this._text = '';
    this._title = '';
  }
  get className() {
    return this.getAttribute('class') || '';
  }
  set className(value) {
    this.setAttribute('class', value);
  }
  get title() {
    return this._title;
  }
  set title(value) {
    this._title = String(value);
  }
  get textContent() {
    if (this.children.length > 0) return this.children.map((child) => child.textContent).join('');
    return this._text;
  }
  set textContent(value) {
    this.children = [];
    this._text = String(value);
  }
  get innerText() {
    return this.textContent;
  }
  set innerText(value) {
    this.textContent = value;
  }
  getAttribute(name) {
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }
  setAttribute(name, value) {
    this.attributes.set(String(name), String(value));
  }
  hasAttribute(name) {
    return this.attributes.has(name);
  }
  removeAttribute(name) {
    this.attributes.delete(name);
  }
  appendChild(child) {
    if (child.parentElement) child.parentElement.removeChild(child);
    this.children.push(child);
    child.parentElement = this;
    return child;
  }
  removeChild(child) {
    const index = this.children.indexOf(child);
    if (index >= 0) {
      this.children.splice(index, 1);
      child.parentElement = null;
    }
    return child;
  }
  remove() {
    if (this.parentElement) this.parentElement.removeChild(this);
  }
  contains(node) {
    let current = node;
    while (current) {
      if (current === this) return true;
      current = current.parentElement;
    }
    return false;
  }
  querySelectorAll(selector) {
    const out = [];
    const walk = (el) => {
      for (const child of el.children) {
        if (matchesFakeSelector(child, selector)) out.push(child);
        walk(child);
      }
    };
    walk(this);
    return out;
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
}

function createDocument(primary) {
  const root = new FakeElement('body');
  if (primary) root.appendChild(primary);
  return {
    documentElement: { lang: 'ja' },
    cookie: '',
    createElement: (tag) => new FakeElement(tag),
    querySelectorAll: (selector) => root.querySelectorAll(selector),
    querySelector: (selector) => root.querySelector(selector),
  };
}

function buildProfile(handle = 'XcorpJP') {
  const main = new FakeElement('main');
  const row = new FakeElement('div');
  const following = new FakeElement('a');
  following.setAttribute('href', `/${handle}/following`);
  following.textContent = '14 フォロー中';
  const followers = new FakeElement('a');
  followers.setAttribute('href', `/${handle}/verified_followers`);
  followers.textContent = '193.7万 フォロワー';
  row.appendChild(following);
  row.appendChild(followers);
  main.appendChild(row);
  return { main, row, following, followers };
}

function loadFeature({ main, pathname = '/XcorpJP', settings = { showProfileStats: true }, fetchImpl, cookie = '', getComputedStyleImpl } = {}) {
  const document = createDocument(main);
  document.cookie = cookie;
  const calls = [];
  const fetchStub = async (url, init) => {
    calls.push({ url: String(url), init });
    return fetchImpl(url, init);
  };
  const window = {
    __BetterXConfig: { t: (key) => LABELS[key] ?? key, getLang: () => 'ja' },
    __BetterXState: { state: { settings } },
    __BetterXD: { getPrimaryColumn: () => main || null },
  };
  const location = { pathname, origin: 'https://x.com' };
  const context = {
    window, document, location, fetch: fetchStub, URL, setTimeout, Promise, console,
  };
  if (getComputedStyleImpl) context.getComputedStyle = getComputedStyleImpl;
  vm.runInNewContext(source('features/profile-stats.js'), context);
  return { window, feature: window.__BetterXFeatures.profileStats, calls, document, location };
}

function legacyPayload(overrides = {}) {
  return {
    data: {
      user: {
        result: {
          rest_id: '783214',
          legacy: {
            screen_name: 'XcorpJP',
            favourites_count: 1312,
            media_count: 1241,
            listed_count: 13727,
            fast_followers_count: 0,
            ...overrides,
          },
        },
      },
    },
  };
}

function statNodes(row) {
  return Array.from(row.children).filter((el) => el.hasAttribute('data-bx-profile-stat'));
}

test('legacy profile stats are read from old UserByScreenName payloads', () => {
  const { feature } = loadFeature({ fetchImpl: async () => ({ ok: true, json: async () => ({}) }) });
  assert.deepEqual(plain(feature.parseLegacyProfileStats(legacyPayload())), {
    likes: 1312,
    media: 1241,
    lists: 13727,
    fastFollowers: 0,
    userId: '783214',
    screenName: 'XcorpJP',
  });

  const alternate = {
    data: {
      user_result_by_screen_name: {
        result: {
          rest_id: '42',
          legacy: { screen_name: 'Example', favourites_count: 7, media_count: 0 },
          core: { screen_name: 'Example' },
        },
      },
    },
  };
  assert.equal(feature.parseLegacyProfileStats(alternate).likes, 7);
  assert.equal(feature.parseLegacyProfileStats(alternate).screenName, 'Example');
  assert.equal(feature.parseLegacyProfileStats({ data: { user: { result: { rest_id: '1' } } } }), null);
  assert.equal(feature.parseLegacyProfileStats(null), null);
});

test('profile stats fetch calls the legacy query with a bearer and only sends csrf when a ct0 cookie exists', async () => {
  const payload = legacyPayload();
  const withoutCsrf = loadFeature({
    fetchImpl: async () => ({ ok: true, json: async () => payload }),
  });
  const stats = await withoutCsrf.feature.fetchProfileStats('XcorpJP');
  assert.equal(stats.likes, 1312);
  assert.equal(withoutCsrf.calls.length, 1);
  const call = withoutCsrf.calls[0];
  assert.ok(call.url.startsWith('https://api.x.com/graphql/G3KGOASz96M-Qu0nwmGXNg/UserByScreenName?'));
  const vars = JSON.parse(decodeURIComponent(new URL(call.url).searchParams.get('variables')));
  assert.deepEqual(vars, { screen_name: 'XcorpJP', withSafetyModeUserFields: true });
  assert.equal(call.init.credentials, 'include');
  assert.ok(call.init.headers.authorization.startsWith('Bearer '));
  assert.equal(call.init.headers['x-twitter-active-user'], 'yes');
  assert.equal(call.init.headers['x-csrf-token'], undefined);
  assert.equal(call.init.headers['x-twitter-auth-type'], undefined);

  const withCsrf = loadFeature({
    cookie: 'ct0=csrf-token-123',
    fetchImpl: async () => ({ ok: true, json: async () => payload }),
  });
  await withCsrf.feature.fetchProfileStats('XcorpJP');
  const headers = withCsrf.calls[0].init.headers;
  assert.equal(headers['x-csrf-token'], 'csrf-token-123');
  assert.equal(headers['x-twitter-auth-type'], 'OAuth2Session');
});

test('profile stats fetch falls back to the next legacy query id when one fails', async () => {
  let call = 0;
  const { feature, calls } = loadFeature({
    fetchImpl: async () => {
      call += 1;
      if (call === 1) return { ok: false, json: async () => ({}) };
      return { ok: true, json: async () => legacyPayload() };
    },
  });
  const stats = await feature.fetchProfileStats('XcorpJP');
  assert.equal(stats.likes, 1312);
  assert.equal(calls.length, 2);
  assert.ok(calls[0].url.includes('/G3KGOASz96M-Qu0nwmGXNg/'));
  assert.ok(calls[1].url.includes('/xc8f1g7BYqr6VTzTbvNlGw/'));
});

test('profile stats reject a mismatched screen name and unavailable responses', async () => {
  const mismatched = legacyPayload({ screen_name: 'SomebodyElse' });
  const { feature } = loadFeature({
    fetchImpl: async () => ({ ok: true, json: async () => mismatched }),
  });
  assert.equal(await feature.fetchProfileStats('XcorpJP'), null);

  const failed = loadFeature({ fetchImpl: async () => ({ ok: false }) });
  assert.equal(await failed.feature.fetchProfileStats('XcorpJP'), null);
});

test('applyProfileStats inserts likes/media/lists/id into the profile stats row and stays idempotent', async () => {
  const { main, row } = buildProfile('XcorpJP');
  const { feature } = loadFeature({
    main,
    fetchImpl: async () => ({ ok: true, json: async () => legacyPayload() }),
  });
  feature.applyProfileStats();
  await flush();

  const nodes = statNodes(row);
  assert.deepEqual(nodes.map((el) => el.getAttribute('data-bx-profile-stat')), ['likes', 'media', 'lists', 'id']);
  const byKey = Object.fromEntries(nodes.map((el) => [el.getAttribute('data-bx-profile-stat'), el]));
  assert.equal(byKey.likes.textContent, '1,312 いいね');
  assert.equal(byKey.media.textContent, '1,241 メディア');
  assert.equal(byKey.lists.textContent, '13,727 リスト');
  assert.equal(byKey.id.textContent, '783214 ID');
  assert.equal(byKey.likes.title, LABELS.profileStatLikesTitle);

  const before = nodes.slice();
  feature.applyProfileStats();
  await flush();
  const after = statNodes(row);
  assert.deepEqual(after, before);
  assert.equal(after.length, 4);
});

test('applyProfileStats shows zero likes but hides optional zero counts and fast followers only when positive', async () => {
  const { main, row } = buildProfile('XcorpJP');
  const payload = legacyPayload({ favourites_count: 0, media_count: 0, listed_count: 9, fast_followers_count: 4 });
  const { feature } = loadFeature({ main, fetchImpl: async () => ({ ok: true, json: async () => payload }) });
  feature.applyProfileStats();
  await flush();
  const nodes = statNodes(row);
  assert.deepEqual(nodes.map((el) => el.getAttribute('data-bx-profile-stat')), ['likes', 'lists', 'fastFollowers', 'id']);
  assert.equal(nodes[0].textContent, '0 いいね');
  assert.equal(nodes[2].textContent, '4 ファストフォロワー');
});

test('turning showProfileStats off removes the stat nodes and turning it on reuses the cache', async () => {
  const { main, row } = buildProfile('XcorpJP');
  const { feature, calls, window } = loadFeature({
    main,
    fetchImpl: async () => ({ ok: true, json: async () => legacyPayload() }),
  });
  feature.applyProfileStats();
  await flush();
  assert.equal(statNodes(row).length, 4);
  assert.equal(calls.length, 1);

  window.__BetterXState.state.settings.showProfileStats = false;
  feature.applyProfileStats();
  assert.equal(statNodes(row).length, 0);

  window.__BetterXState.state.settings.showProfileStats = true;
  feature.applyProfileStats();
  await flush();
  assert.equal(statNodes(row).length, 4);
  assert.equal(calls.length, 1);
});

test('disabled profile stats never fetch the API', async () => {
  const { main, row } = buildProfile('XcorpJP');
  const { feature, calls } = loadFeature({
    main,
    settings: { showProfileStats: false },
    fetchImpl: async () => ({ ok: true, json: async () => legacyPayload() }),
  });
  feature.applyProfileStats();
  await flush();
  assert.equal(calls.length, 0);
  assert.equal(statNodes(row).length, 0);
});

test('profile stats only apply on strict profile routes', () => {
  const { feature, location } = loadFeature({
    pathname: '/XcorpJP',
    fetchImpl: async () => ({ ok: true, json: async () => legacyPayload() }),
  });
  const cases = [
    ['/XcorpJP', 'XcorpJP'],
    ['/XcorpJP/with_replies', 'XcorpJP'],
    ['/XcorpJP/reposts', 'XcorpJP'],
    ['/XcorpJP/media', 'XcorpJP'],
    ['/home', null],
    ['/XcorpJP/status/12345', null],
    ['/XcorpJP/followers', null],
    ['/settings/profile', null],
    ['/i/lists', null],
    ['/XcorpJP/unknown', null],
    ['/toolonghandle12345', null],
  ];
  for (const [pathname, expected] of cases) {
    location.pathname = pathname;
    assert.equal(feature.getProfileHandle(), expected, pathname);
  }
});

test('profile stats row lookup also handles old UI wrappers around following/followers links', () => {
  const main = new FakeElement('main');
  const outer = new FakeElement('div');
  const wrapper1 = new FakeElement('div');
  const following = new FakeElement('a');
  following.setAttribute('href', '/OldUser/following');
  wrapper1.appendChild(following);
  const wrapper2 = new FakeElement('div');
  const followers = new FakeElement('a');
  followers.setAttribute('href', '/OldUser/followers');
  wrapper2.appendChild(followers);
  outer.appendChild(wrapper1);
  outer.appendChild(wrapper2);
  main.appendChild(outer);
  const { feature } = loadFeature({ main, pathname: '/OldUser', fetchImpl: async () => ({ ok: true, json: async () => ({}) }) });
  assert.equal(feature.findStatsRow(main, 'OldUser'), outer);
});

test('showProfileStats is enabled by default and normalized only from booleans', () => {
  const window = {};
  vm.runInNewContext(source('config.js'), { window, document: {}, navigator: {} });
  const cfg = window.__BetterXConfig;
  assert.equal(cfg.createDefaultSettings().showProfileStats, true);
  assert.equal(cfg.normalizeSettings({}).showProfileStats, true);
  assert.equal(cfg.normalizeSettings({ showProfileStats: false }).showProfileStats, false);
  assert.equal(cfg.normalizeSettings({ showProfileStats: 'no' }).showProfileStats, true);
  assert.equal(Array.isArray(cfg.t('showProfileStats')), true);
});

function buildStylableProfile({ tailwind = false } = {}) {
  const main = new FakeElement('main');
  const row = new FakeElement('div');
  row.__computed = { columnGap: tailwind ? '20px' : 'normal' };
  const natives = [];
  for (const [href, value, label] of [
    ['/XcorpJP/following', '14', 'フォロー中'],
    ['/XcorpJP/verified_followers', '193.7万', 'フォロワー'],
  ]) {
    const wrapper = new FakeElement('div');
    wrapper.__computed = { marginRight: !tailwind && natives.length === 0 ? '20px' : '0px' };
    const anchor = new FakeElement('a');
    anchor.setAttribute('href', href);
    const valueEl = new FakeElement('span');
    valueEl.textContent = value;
    valueEl.__computed = { fontFamily: 'X', fontSize: '14px', fontWeight: '700', lineHeight: '19px', color: 'rgb(231, 233, 234)' };
    const labelEl = new FakeElement('span');
    labelEl.textContent = label;
    labelEl.__computed = { fontFamily: 'X', fontSize: '14px', fontWeight: '400', lineHeight: '19px', color: 'rgb(113, 118, 123)' };
    anchor.appendChild(valueEl);
    anchor.appendChild(labelEl);
    wrapper.appendChild(anchor);
    row.appendChild(wrapper);
    natives.push(wrapper);
  }
  main.appendChild(row);
  return { main, row, natives };
}

test('profile stats mirror the native gap and typography in the css-* profile layout', async () => {
  const { main, row } = buildStylableProfile();
  const getComputedStyleImpl = (el) => {
    if (el === row && row.getAttribute('data-bx-profile-stat-row') === '1') {
      return { ...el.__computed, columnGap: '20px' };
    }
    return el.__computed || {};
  };
  const { feature, window } = loadFeature({
    main,
    fetchImpl: async () => ({ ok: true, json: async () => legacyPayload() }),
    getComputedStyleImpl,
  });
  feature.applyProfileStats();
  await flush();
  const nodes = statNodes(row);
  assert.equal(nodes.length, 4);
  assert.equal(row.getAttribute('data-bx-profile-stat-row'), '1');
  assert.equal(nodes[0].children[0].style.fontWeight, '700');
  assert.equal(nodes[0].children[0].style.fontSize, '14px');
  assert.equal(nodes[0].children[0].style.lineHeight, '19px');
  assert.equal(nodes[0].children[1].style.fontWeight, '400');
  assert.equal(nodes[0].children[1].style.color, 'rgb(113, 118, 123)');

  feature.applyProfileStats();
  assert.equal(row.getAttribute('data-bx-profile-stat-row'), '1', 'the injected gap must not be mistaken for X\'s own gap');

  window.__BetterXState.state.settings.showProfileStats = false;
  feature.applyProfileStats();
  assert.equal(statNodes(row).length, 0);
  assert.equal(row.getAttribute('data-bx-profile-stat-row'), null);

  window.__BetterXState.state.settings.showProfileStats = true;
  feature.applyProfileStats();
  await flush();
  assert.equal(row.getAttribute('data-bx-profile-stat-row'), '1');
});

test('profile stats leave a native Tailwind gap-x-5 row alone and copy its text styles', async () => {
  const { main, row } = buildStylableProfile({ tailwind: true });
  const { feature } = loadFeature({
    main,
    fetchImpl: async () => ({ ok: true, json: async () => legacyPayload() }),
    getComputedStyleImpl: (el) => el.__computed || {},
  });
  feature.applyProfileStats();
  await flush();
  const nodes = statNodes(row);
  assert.equal(nodes.length, 4);
  assert.equal(row.getAttribute('data-bx-profile-stat-row'), null);
  assert.equal(nodes[0].children[0].style.fontWeight, '700');
  assert.equal(nodes[0].children[1].style.color, 'rgb(113, 118, 123)');
});
