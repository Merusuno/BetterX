const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = (file) => fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8');
const plain = (value) => JSON.parse(JSON.stringify(value));
const flush = () => new Promise((resolve) => setImmediate(resolve));
const withTimeout = (promise, ms = 2500) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });

const nextEvent = (window, name) =>
  new Promise((resolve) =>
    window.addEventListener(name, (event) => resolve(plain(event.detail)), { once: true })
  );

function loadPageHook(payload) {
  const window = new EventTarget();
  window.fetch = async () => new Response(JSON.stringify(payload));
  class XMLHttpRequest {
    constructor() {
      this.added = [];
    }
    open() {}
    send() {}
    setRequestHeader() {}
    addEventListener(type, fn, options) {
      this.added.push({ type, fn, options });
    }
  }
  vm.runInNewContext(source('page-hook.js'), {
    window,
    document: {},
    XMLHttpRequest,
    location: new URL('https://x.com/home'),
    URL,
    CustomEvent,
    setTimeout,
  });
  return { window, XMLHttpRequest };
}

test('64-bit notification sortIndex is compared as BigInt instead of Number', async () => {
  const readIndex = '1234567890123456789';
  const entry = (sortIndex, id = 'like') => ({
    sortIndex,
    content: {
      item: {
        content: { notification: { id } },
        clientEventInfo: { element: 'user_liked_your_tweet' },
      },
    },
  });
  const { window } = loadPageHook({
    timeline: {
      instructions: [
        { markEntriesUnreadGreaterThanSortIndex: { sortIndex: readIndex } },
        {
          addEntries: {
            entries: [
              entry('1234567890123456790'),
              entry('1234567890123456788'),
              entry('not-a-number'),
            ],
          },
        },
      ],
    },
    globalObjects: { notifications: { like: { icon: { id: 'heart' } } } },
  });
  await window.fetch('/i/api/graphql/Test', {
    headers: { authorization: 'Bearer test', 'x-csrf-token': 'csrf' },
  });
  const counts = nextEvent(window, 'bx:notif-counts');
  window.dispatchEvent(new CustomEvent('bx:request-notif-counts', { detail: { badge: 0 } }));
  assert.deepEqual(await withTimeout(counts), { like: 1 });
});

test('unread sortIndex 0 is treated as an unset cursor', async () => {
  for (const zero of ['0', 0]) {
    const { window } = loadPageHook({
      timeline: {
        instructions: [
          { markEntriesUnreadGreaterThanSortIndex: { sortIndex: zero } },
          {
            addEntries: {
              entries: [
                {
                  sortIndex: '1',
                  content: {
                    item: {
                      content: { notification: { id: 'like' } },
                      clientEventInfo: { element: 'user_liked_your_tweet' },
                    },
                  },
                },
              ],
            },
          },
        ],
      },
      globalObjects: { notifications: { like: { icon: { id: 'heart' } } } },
    });
    await window.fetch('/i/api/graphql/Test', {
      headers: { authorization: 'Bearer test', 'x-csrf-token': 'csrf' },
    });
    const counts = nextEvent(window, 'bx:notif-counts');
    window.dispatchEvent(new CustomEvent('bx:request-notif-counts', { detail: { badge: 3 } }));
    assert.deepEqual(await withTimeout(counts), { other: 3 }, String(zero));
  }
});

test('video sniffing skips empty and over-deep payloads without dispatching empty events', async () => {
  const { window } = loadPageHook({ data: { note: '"video_info"' } });
  const seen = [];
  window.addEventListener('bx:videos', (event) => seen.push(event.detail));
  await window.fetch('/i/api/graphql/Empty');
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(seen.length, 0);

  const leaf = {
    media_url_https: 'https://pbs.twimg.com/deep.jpg',
    video_info: {
      variants: [{ bitrate: 1, content_type: 'video/mp4', url: 'https://video.twimg.com/deep.mp4' }],
    },
  };
  let deep = leaf;
  for (let i = 0; i < 30; i++) deep = { child: deep };
  const nested = loadPageHook({ data: { note: '"video_info"', deep } });
  const nestedSeen = [];
  nested.window.addEventListener('bx:videos', (event) => nestedSeen.push(event.detail));
  await nested.window.fetch('/i/api/graphql/Deep');
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(nestedSeen.length, 0);
});

test('XHR send registers its load sniffing listener as one-shot', () => {
  const { XMLHttpRequest } = loadPageHook({});
  const xhr = new XMLHttpRequest();
  for (let i = 0; i < 2; i++) {
    xhr.open('GET', 'https://x.com/i/api/graphql/Test');
    xhr.send();
  }
  assert.equal(xhr.added.length, 2);
  for (const entry of xhr.added) {
    assert.equal(entry.type, 'load');
    assert.equal(entry.options?.once, true);
  }
});

function loadBackground(download = async () => 1) {
  let listener = null;
  const downloads = [];
  const chrome = {
    action: { onClicked: { addListener() {} } },
    runtime: { onMessage: { addListener(fn) { listener = fn; } } },
    tabs: { create() {} },
    downloads: {
      download(options) {
        downloads.push(options.url);
        return download(options);
      },
    },
  };
  vm.runInNewContext(source('background.js'), { chrome, URL, Promise });
  return { listener, downloads };
}

function sendMessage(listener, message, sender) {
  const result = { called: 0, response: undefined, ret: undefined };
  result.ret = listener(message, sender, (value) => {
    result.called += 1;
    result.response = value;
  });
  return result;
}

test('background validates the video URL and the originating x.com/twitter.com sender', async () => {
  const { listener, downloads } = loadBackground();
  const xSender = { url: 'https://x.com/home' };
  const badUrls = [
    'http://video.twimg.com/a.mp4',
    'https://video.twimg.com.evil.example/a.mp4',
    'https://evil.example/video.twimg.com/a.mp4',
    'https://video.twimg.com@evil.example/a.mp4',
    'javascript:alert(1)',
    'not a url',
    '',
    undefined,
    null,
    42,
  ];
  for (const url of badUrls) {
    const result = sendMessage(listener, { type: 'bx:download-video', url }, xSender);
    assert.equal(result.response, false, String(url));
    assert.equal(result.called, 1, String(url));
  }
  const videoUrl = 'https://video.twimg.com/a.mp4';
  for (const sender of [
    { url: 'https://evil.example/' },
    { url: 'https://evil.example/', tab: { url: 'https://x.com/home' } },
    { url: 'https://video.twimg.com/', tab: { url: 'https://x.com/home' } },
    { url: 'http://x.com/home' },
    {},
    { tab: { url: 'https://evil.example/' } },
    null,
  ]) {
    const result = sendMessage(listener, { type: 'bx:download-video', url: videoUrl }, sender);
    assert.equal(result.response, false, JSON.stringify(sender));
    assert.equal(result.called, 1, JSON.stringify(sender));
  }
  assert.equal(downloads.length, 0);

  for (const sender of [
    xSender,
    { url: 'https://mobile.twitter.com/home' },
    { origin: 'https://x.com' },
    { tab: { url: 'https://twitter.com/home' } },
  ]) {
    const result = sendMessage(listener, { type: 'bx:download-video', url: videoUrl }, sender);
    assert.equal(result.ret, true, JSON.stringify(sender));
    await flush();
    assert.equal(result.response, true, JSON.stringify(sender));
  }
  assert.deepEqual(downloads, [videoUrl, videoUrl, videoUrl, videoUrl]);
  const ignored = sendMessage(listener, { type: 'other' }, xSender);
  assert.equal(ignored.called, 0);
});

function makeElement(extra = {}) {
  const attrs = new Map();
  return {
    nodeType: 1,
    children: [],
    innerText: '',
    textContent: '',
    getAttribute(name) {
      return attrs.has(name) ? attrs.get(name) : null;
    },
    setAttribute(name, value) {
      attrs.set(name, String(value));
    },
    hasAttribute(name) {
      return attrs.has(name);
    },
    removeAttribute(name) {
      attrs.delete(name);
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    matches() {
      return false;
    },
    ...extra,
  };
}

test('legacy sidebar cards are resolved through :scope instead of treating the sidebar as one card', () => {
  const premiumCard = makeElement({
    querySelector(selector) {
      return selector === 'aside a[href^="/i/premium_sign_up"]' ||
        selector === 'a[href^="/i/premium_sign_up"]'
        ? {}
        : null;
    },
  });
  const footerCard = makeElement({
    querySelector(selector) {
      return selector === 'nav a[href*="x.com/tos"]' ||
        selector === 'nav a[href*="twitter.com/tos"]'
        ? {}
        : null;
    },
  });
  const wrapper = makeElement();
  const container = makeElement({ children: [premiumCard, footerCard] });
  const sidebar = makeElement({
    children: [wrapper],
    matches(selector) {
      return selector === '[data-testid="sidebarColumn"]';
    },
    querySelector(selector) {
      return selector === ':scope > div > div > div > div > div' ? container : null;
    },
  });
  const window = {
    __BetterXD: { getPrimaryColumn: () => null, getRightSidebar: () => sidebar },
  };
  const document = { querySelectorAll: () => [], querySelector: () => null };
  vm.runInNewContext(source('features/right-sidebar.js'), { window, document });
  window.__BetterXFeatures.rightSidebar.tagRightSidebarCards();
  assert.equal(premiumCard.getAttribute('data-bx-right-card'), 'premium');
  assert.equal(footerCard.getAttribute('data-bx-right-card'), 'footer');
  assert.equal(sidebar.getAttribute('data-bx-right-sidebar'), '');
  assert.equal(sidebar.getAttribute('data-bx-right-card'), null);
  assert.equal(wrapper.getAttribute('data-bx-right-card'), null);
});

test('dual-timeline sidebar fallback excludes the injected second timeline pane', () => {
  const window = { __BetterXD: { getRightSidebar: () => null } };
  const pane = { id: 'betterx-second-timeline' };
  const realAside = { id: 'real-sidebar' };
  let match = realAside;
  const primary = {
    parentElement: {
      querySelector(selector) {
        if (selector === ':scope > aside') return pane;
        if (selector === ':scope > aside:not(#betterx-second-timeline):not([data-bx-dual-pane])') return match;
        return null;
      },
    },
  };
  const document = { querySelector: () => null };
  vm.runInNewContext(source('features/dual-timeline.js'), { window, document });
  const { getRightSidebar } = window.__BetterXFeatures.dualTimeline;
  assert.equal(getRightSidebar(primary), realAside);
  match = null;
  assert.equal(getRightSidebar(primary), null);
});

function loadNewAccountDim({ fetchImpl, document, location, state, xd } = {}) {
  const window = new EventTarget();
  const stateRef =
    state ||
    {
      settings: {
        newAccountDimDays: 0,
        newAccountAction: 'dim',
        newAccountKeywords: '',
        newAccountExcludeFollowing: false,
        newAccountExcludeFollowers: false,
      },
      userMetaMap: new Map(),
    };
  window.__BetterXState = { state: stateRef, getUsername: () => 'me', onStateChange: () => {} };
  window.__BetterXD = xd || {};
  vm.runInNewContext(source('features/new-account-dim.js'), {
    window,
    document: document || { cookie: '', documentElement: { lang: 'en' } },
    location: location || { origin: 'https://x.com' },
    fetch: fetchImpl || (async () => { throw new Error('unexpected fetch'); }),
    URL,
    CustomEvent,
    setTimeout: () => 0,
  });
  return { window, feature: window.__BetterXFeatures.newAccountDim, state: stateRef };
}

test('new-account-dim clears stale cell attributes when a recycled tweet cannot be resolved', () => {
  const authorB = makeElement({ innerText: 'Somebody', textContent: 'Somebody' });
  const authorC = makeElement({ innerText: 'Newbie', textContent: 'Newbie' });
  const tweetA = makeElement();
  tweetA.__author = null;
  tweetA.__handle = null;
  tweetA.setAttribute('data-bx-new-account', 'dim');
  const tweetB = makeElement({
    querySelector(selector) {
      return selector === '[data-testid="User-Name"]' ? authorB : null;
    },
  });
  tweetB.__author = authorB;
  tweetB.__handle = null;
  tweetB.setAttribute('data-bx-new-account', 'dim');
  const tweetC = makeElement({
    querySelector(selector) {
      return selector === '[data-testid="User-Name"]' ? authorC : null;
    },
  });
  tweetC.__author = authorC;
  tweetC.__handle = 'newbie';
  const tweets = [tweetA, tweetB, tweetC];
  const { feature, state } = loadNewAccountDim({
    xd: {
      getTweetArticles: () => tweets,
      getTweetAuthorElement: (tweet) => tweet.__author ?? null,
      getTweetAuthorHandle: (tweet) => tweet.__handle ?? null,
      getTweetCell: () => null,
      getUsername: () => 'me',
    },
  });
  state.settings.newAccountDimDays = 30;
  state.userMetaMap.set('newbie', { createdAt: Date.now() - 1000, following: false, followedBy: false });
  feature.applyNewAccountDimming();
  assert.equal(tweetA.hasAttribute('data-bx-new-account'), false);
  assert.equal(tweetB.hasAttribute('data-bx-new-account'), false);
  assert.equal(tweetC.getAttribute('data-bx-new-account'), 'dim');
});

test('new-account-dim fetch reads legacy and data.user.result fallbacks', async () => {
  const payloads = [
    {
      data: {
        user_result_by_screen_name: {
          result: {
            legacy: { screen_name: 'Legacy', created_at: '2024-01-15T00:00:00.000Z' },
            is_following: true,
          },
        },
      },
    },
    {
      data: {
        user: {
          result: {
            legacy: { screen_name: 'Other', created_at_ms: 1705276800000 },
            relationship_perspectives: { following: true, followed_by: true },
          },
        },
      },
    },
    {
      data: {
        user_result_by_screen_name: {
          result: {
            core: { created_at_ms: 1700000001234 },
            legacy: { screen_name: 'CoreOnly' },
            relationship_perspectives: { following: false, followed_by: true },
          },
        },
      },
    },
  ];
  let call = 0;
  const { feature } = loadNewAccountDim({
    fetchImpl: async () => ({ ok: true, json: async () => payloads[call++] }),
  });
  assert.deepEqual(plain(await feature.fetchProfileMeta('legacy')), {
    createdAt: Date.parse('2024-01-15T00:00:00.000Z'),
    following: true,
    followedBy: false,
  });
  assert.deepEqual(plain(await feature.fetchProfileMeta('other')), {
    createdAt: 1705276800000,
    following: true,
    followedBy: true,
  });
  assert.deepEqual(plain(await feature.fetchProfileMeta('coreonly')), {
    createdAt: 1700000001234,
    following: false,
    followedBy: true,
  });
});

test('new-account-dim caps the user metadata cache', () => {
  const { window, state } = loadNewAccountDim();
  state.settings.newAccountDimDays = 0;
  const detail = {};
  for (let i = 0; i < 3200; i++) {
    detail[`user${i}`] = { createdAt: 1700000000000 + i, following: false, followedBy: false };
  }
  window.dispatchEvent(new CustomEvent('bx:user-meta', { detail }));
  assert.equal(state.userMetaMap.size, 3000);
  assert.equal(state.userMetaMap.has('user0'), false);
  assert.equal(state.userMetaMap.has('user3199'), true);
});

test('video URL cache is capped', () => {
  const window = new EventTarget();
  window.__BetterXConfig = { t: (key) => key };
  window.__BetterXState = { state: { settings: { showVideoDownload: false } } };
  vm.runInNewContext(source('features/video-download.js'), {
    window,
    document: { querySelectorAll: () => [] },
    CustomEvent,
  });
  const detail = {};
  for (let i = 0; i < 3200; i++) {
    detail[`https://pbs.twimg.com/${i}.jpg`] = `https://video.twimg.com/${i}.mp4`;
  }
  window.dispatchEvent(new CustomEvent('bx:videos', { detail }));
  assert.equal(window.__BetterXFeatures.videoDownload.getVideoUrlCount(), 3000);
});

test('composer-media only resets recent files for real post/reply submit labels', () => {
  const match = source('features/composer-media.js').match(/const SUBMIT_LABEL_RE =\s*(\/.*\/i);/);
  assert.ok(match);
  const submit = vm.runInNewContext(match[1]);
  for (const label of [
    'Post',
    'Reply',
    'Post all',
    'ポスト',
    '投稿',
    '返信',
    'すべてポスト',
    'すべて投稿',
    'ポストする',
    '投稿する',
    '返信する',
  ]) {
    assert.equal(submit.test(label), true, label);
  }
  for (const label of [
    'Schedule',
    'Update',
    'Schedule post',
    'スケジュール',
    '予約',
    '更新',
    '予約投稿',
    '予約する',
    '更新する',
  ]) {
    assert.equal(submit.test(label), false, label);
  }
});

test('menu cleanup and abortSwitch only send Escape while a menu/dialog is still open', () => {
  const extras = source('features/composer-extras.js');
  const closeMenus = extras.slice(
    extras.indexOf('async function closeOpenMenus()'),
    extras.indexOf('async function restoreDisclosureNew')
  );
  assert.match(
    closeMenus,
    /if \(getCheckboxes\(\)\.length === 0 && visibleMenuItems\(\)\.length === 0\) return;/
  );
  const closeDialog = extras.slice(
    extras.indexOf('async function closeScheduleDialog(dialog)'),
    extras.indexOf('async function restoreSchedule')
  );
  assert.match(closeDialog, /await sleep\(150\);/);
  assert.match(closeDialog, /if \(!findScheduleDialog\(\)\) return;/);
  const temp = source('features/temp-account-post.js');
  const abort = temp.slice(
    temp.indexOf('function abortSwitch(menuOpened = false)'),
    temp.indexOf('function findAccountSwitcherButton')
  );
  assert.match(abort, /if \(!menuOpened \|\| !hasOpenAccountMenu\(\)\) return;/);
  assert.match(abort, /if \(tries >= 3 \|\| !hasOpenAccountMenu\(\)\) return;/);
});

test('profile-cleanup only treats strict profile routes as profile pages', () => {
  const location = { pathname: '/alice' };
  const window = {};
  vm.runInNewContext(source('features/profile-cleanup.js'), { window, location });
  const { isProfileRoute } = window.__BetterXFeatures.profileCleanup;
  for (const pathname of [
    '/alice',
    '/alice/',
    '/alice/with_replies',
    '/alice/likes',
    '/alice/media',
    '/alice/superfollows',
    '/alice/lists',
    '/alice/communities',
    '/alice/topics',
  ]) {
    location.pathname = pathname;
    assert.equal(isProfileRoute(), true, pathname);
  }
  for (const pathname of [
    '/alice/status/12345',
    '/alice/status/12345/likes',
    '/alice/status',
    '/alice/media/photo/1',
    '/alice/unknown',
    '/home',
    '/notifications',
    '/i/chat',
    '/settings/profile',
    '/',
  ]) {
    location.pathname = pathname;
    assert.equal(isProfileRoute(), false, pathname);
  }
});

test('notification bubble closes when the setting turns off or the route becomes /notifications', () => {
  const makeBubble = () => ({
    removed: false,
    classList: { remove() {} },
    remove() {
      this.removed = true;
    },
  });
  let bubble = makeBubble();
  const document = {
    getElementById(id) {
      return id === 'betterx-notif-bubble' && bubble && !bubble.removed ? bubble : null;
    },
    querySelector() {
      return null;
    },
  };
  const state = { settings: { notifications: { showNotifBubble: false } } };
  const window = new EventTarget();
  window.__BetterXConfig = { t: (key) => key, createUiIcon: () => null };
  window.__BetterXState = { state };
  const location = { pathname: '/home' };
  vm.runInNewContext(source('features/notification-bubble.js'), {
    window,
    document,
    location,
    setTimeout: (fn) => {
      fn();
      return 0;
    },
    requestAnimationFrame: (fn) => fn(),
    CustomEvent,
  });
  const { checkBadge } = window.__BetterXFeatures.notifBubble;
  checkBadge();
  assert.equal(bubble.removed, true);
  bubble = makeBubble();
  location.pathname = '/notifications';
  state.settings.notifications.showNotifBubble = true;
  checkBadge();
  assert.equal(bubble.removed, true);
});

test('notification bubble binds a single visibility listener across repeated hidden events', () => {
  let listeners = 0;
  let onVisibility = null;
  const document = {
    visibilityState: 'hidden',
    addEventListener(type, fn) {
      if (type !== 'visibilitychange') return;
      listeners += 1;
      onVisibility = fn;
    },
    removeEventListener(type, fn) {
      if (type === 'visibilitychange' && fn === onVisibility) {
        listeners -= 1;
        onVisibility = null;
      }
    },
    getElementById() {
      return null;
    },
    querySelector() {
      return null;
    },
  };
  const state = { settings: { notifications: { showNotifBubble: true } } };
  const window = new EventTarget();
  window.__BetterXConfig = { t: (key) => key, createUiIcon: () => null };
  window.__BetterXState = { state };
  vm.runInNewContext(source('features/notification-bubble.js'), {
    window,
    document,
    location: { pathname: '/home' },
    setTimeout: () => 0,
    requestAnimationFrame: (fn) => fn(),
    CustomEvent,
  });
  for (let i = 0; i < 4; i++) {
    window.dispatchEvent(new CustomEvent('bx:notif-counts', { detail: { like: i + 1 } }));
  }
  assert.equal(listeners, 1);
  state.settings.notifications.showNotifBubble = false;
  document.visibilityState = 'visible';
  onVisibility();
  assert.equal(listeners, 0);
});
test('chat recommendation hiding does not scan the DOM while the setting is off', () => {
  let scans = 0;
  const document = {
    getElementById() {
      return null;
    },
    querySelector(selector) {
      if (selector === 'body *') {
        scans += 1;
        return [];
      }
      return null;
    },
    querySelectorAll(selector) {
      if (selector === 'body *') {
        scans += 1;
        return [];
      }
      return [];
    },
    createElement() {
      return { id: '', textContent: '', remove() {}, appendChild() {} };
    },
    head: { appendChild() {} },
  };
  const window = {};
  window.__BetterXState = { state: { settings: { notifications: { hideChatRecommended: false } } } };
  vm.runInNewContext(source('features/notifications-filter.js'), {
    window,
    document,
    location: { pathname: '/home' },
    CustomEvent,
  });
  window.__BetterXFeatures.notificationsFilter.applyNotificationsFilter();
  assert.equal(scans, 0);
});

test('chat recommendation hiding only styles chat shadow roots and cleans up when disabled', () => {
  let docStyle = null;
  let scans = 0;
  const makeRoot = (isChat) => {
    const root = {
      children: [],
      textContent: isChat ? 'Messages' : 'Unrelated content',
      host: {
        isConnected: true,
        getAttribute(name) {
          return name === 'class' && isChat ? 'xchat-app' : null;
        },
      },
      appendChild(el) {
        root.children.push(el);
        return el;
      },
      getElementById(id) {
        return root.children.find((el) => el.id === id) || null;
      },
      querySelector(selector) {
        if (selector.startsWith('#')) return root.children.find((el) => `#${el.id}` === selector) || null;
        return null;
      },
      querySelectorAll() {
        return [];
      },
      removeAttribute() {},
    };
    return root;
  };
  const nonChatRoot = makeRoot(false);
  const chatRoot = makeRoot(true);
  const createStyle = () => {
    const style = { id: '', textContent: '' };
    style.remove = () => {
      if (docStyle === style) docStyle = null;
      for (const root of [nonChatRoot, chatRoot]) {
        const index = root.children.indexOf(style);
        if (index >= 0) root.children.splice(index, 1);
      }
    };
    return style;
  };
  const hosts = [
    { shadowRoot: nonChatRoot, isConnected: true, getAttribute() { return null; } },
    {
      shadowRoot: chatRoot,
      isConnected: true,
      getAttribute(name) {
        return name === 'class' ? 'xchat-app' : null;
      },
    },
  ];
  const document = {
    head: {
      appendChild(el) {
        if (el.id === 'betterx-chat-style-doc') docStyle = el;
      },
    },
    createElement() {
      return createStyle();
    },
    getElementById(id) {
      return id === 'betterx-chat-style-doc' ? docStyle : null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll(selector) {
      if (selector === 'body *') {
        scans += 1;
        return hosts;
      }
      return [];
    },
  };
  const window = {};
  const state = { settings: { notifications: { hideChatRecommended: true } } };
  window.__BetterXState = { state };
  vm.runInNewContext(source('features/notifications-filter.js'), {
    window,
    document,
    location: { pathname: '/home' },
    CustomEvent,
  });
  const { applyNotificationsFilter } = window.__BetterXFeatures.notificationsFilter;
  applyNotificationsFilter();
  assert.equal(nonChatRoot.children.length, 0);
  assert.equal(chatRoot.children.length, 1);
  assert.equal(chatRoot.children[0].id, 'betterx-chat-style');
  assert.ok(docStyle);
  const scansAfterOn = scans;
  assert.ok(scansAfterOn >= 1);
  state.settings.notifications.hideChatRecommended = false;
  applyNotificationsFilter();
  assert.equal(chatRoot.children.length, 0);
  assert.equal(docStyle, null);
  assert.equal(scans, scansAfterOn);
});
