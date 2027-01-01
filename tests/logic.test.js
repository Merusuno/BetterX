const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8');
const plain = (value) => JSON.parse(JSON.stringify(value));

function loadPageHook(respond, document) {
  const window = new EventTarget();
  window.fetch = async () => new Response(JSON.stringify(respond()));
  class XMLHttpRequest {
    open() {}
    send() {}
    setRequestHeader() {}
  }
  const location = new URL('https://x.com/home');
  vm.runInNewContext(read('page-hook.js'), { window, document, XMLHttpRequest, location, URL, CustomEvent, setTimeout });
  return { window, XMLHttpRequest };
}

const nextEvent = (window, name) =>
  new Promise((resolve) => window.addEventListener(name, (e) => resolve(plain(e.detail)), { once: true }));

async function countLikes(text, names) {
  const { window, XMLHttpRequest } = loadPageHook(() => ({
    globalObjects: { notifications: { n1: { icon: { id: 'heart_icon' }, message: { text, entities: names } } } },
    timeline: {
      instructions: [
        { addEntries: { entries: [{ sortIndex: '2', content: { item: { content: { notification: { id: 'n1' } } } } }] } },
        { markEntriesUnreadGreaterThanSortIndex: { sortIndex: '1' } },
      ],
    },
  }));
  const xhr = new XMLHttpRequest();
  xhr.open('GET', '/i/api/2/x.json');
  xhr.setRequestHeader('authorization', 'a');
  xhr.setRequestHeader('x-csrf-token', 'b');
  const counts = nextEvent(window, 'bx:notif-counts');
  window.dispatchEvent(new CustomEvent('bx:request-notif-counts'));
  return (await counts).like;
}

test('the notification bubble counts people, not posts', async () => {
  const alice = [{ fromIndex: 0, toIndex: 5 }];
  assert.equal(await countLikes('Alice liked your post', alice), 1);
  assert.equal(await countLikes('Alice liked 2 of your posts', alice), 1);
  assert.equal(await countLikes('Alice and 3 others liked 2 of your posts', alice), 4);
  assert.equal(await countLikes('Alice and 1.2K others liked your post', alice), 1201);
  assert.equal(await countLikes('Aliceさんがあなたの2件のポストをいいねしました', alice), 1);
  assert.equal(await countLikes('Aliceさん、他3人があなたの2件のポストをいいねしました', alice), 4);
});

test('recommended post notifications are tagged by the type X gives them', () => {
  const article = (element, icon) => ({
    __reactFiber$x: {
      memoizedProps: {},
      return: { memoizedProps: { entry: { itemMetadata: { clientEventInfo: { element } }, content: { icon } } } },
    },
    toggleAttribute(name, on) {
      this.tagged = on;
    },
  });
  const articles = [
    article('generic_x', 'recommendation_icon'),
    article('generic_magic_rec_first_degree_tweet_recent', 'bird_icon'),
    article('user_liked_your_tweet', 'heart_icon'),
    article('generic_x', 'bar_chart_icon'),
    { ...article(), __reactFiber$x: undefined },
  ];
  const { window } = loadPageHook(() => ({}), { querySelectorAll: () => articles });
  window.dispatchEvent(new CustomEvent('bx:tag-notifs'));
  assert.deepEqual(articles.map((a) => a.tagged), [true, true, false, false, false]);
});

const profileTimeline = () => {
  const user = { core: { screen_name: 'Reposted', created_at: 'Wed Dec 02 10:00:00 +0000 2026' } };
  const repost = { legacy: { retweeted_status_result: { result: { core: { user_results: { result: user } } } } } };
  const entries = [{ content: { itemContent: { tweet_results: { result: repost } } } }];
  return { data: { user: { result: { timeline: { timeline: { instructions: [{ entries }] } } } } } };
};

test('account ages are found for reposts on profile pages', async () => {
  const { window } = loadPageHook(profileTimeline);
  const meta = nextEvent(window, 'bx:user-meta');
  await window.fetch('/i/api/graphql/UserTweets');
  assert.equal((await meta).reposted.createdAt, Date.UTC(2026, 11, 2, 10));
});

test('account ages are not collected while the filter is off', async () => {
  const { window } = loadPageHook(profileTimeline);
  let seen = 0;
  window.addEventListener('bx:user-meta', () => seen++);
  window.dispatchEvent(new CustomEvent('bx:collect-user-meta', { detail: false }));
  await window.fetch('/i/api/graphql/UserTweets');
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(seen, 0);
});

test('the best mp4 of each video is found even while account ages are off', async () => {
  const mp4 = (bitrate) => ({ bitrate, content_type: 'video/mp4', url: `https://video.twimg.com/${bitrate}.mp4` });
  const hls = { content_type: 'application/x-mpegURL', url: 'https://video.twimg.com/a.m3u8' };
  const media = (id, variants) => ({ media_url_https: `https://pbs.twimg.com/${id}.jpg`, video_info: { variants } });
  const { window } = loadPageHook(() => ({
    data: { media: [media('video', [hls, mp4(256), mp4(2176), mp4(832)]), media('gif', [mp4(0)]), media('live', [hls])] },
  }));
  window.dispatchEvent(new CustomEvent('bx:collect-user-meta', { detail: false }));
  const videos = nextEvent(window, 'bx:videos');
  await window.fetch('/i/api/graphql/HomeTimeline');
  assert.deepEqual(await videos, {
    'https://pbs.twimg.com/video.jpg': 'https://video.twimg.com/2176.mp4',
    'https://pbs.twimg.com/gif.jpg': 'https://video.twimg.com/0.mp4',
  });
});

test('account age and follow flags are read from the 2026 GraphQL user shape', async () => {
  const createdAt = Date.UTC(2026, 0, 15);
  const { window } = loadPageHook(() => ({
    data: {
      user_result_by_screen_name: {
        result: {
          core: { screen_name: 'NewUser', created_at_ms: createdAt },
          relationship_perspectives: { following: true, followed_by: false },
        },
      },
    },
  }));
  const meta = nextEvent(window, 'bx:user-meta');
  await window.fetch('https://api.x.com/graphql/queryId/UserByScreenName?variables=%7B%7D');
  assert.deepEqual(await meta, {
    newuser: { createdAt, following: true, followedBy: false },
  });
});

test('account lists are sniffed from the api.x.com multi-account endpoint', async () => {
  const { window } = loadPageHook(() => ({
    users: [{ user_id: '123', name: 'Alice', screen_name: 'alice', avatar_image_url: 'https://pbs.twimg.com/a.jpg' }],
  }));
  const accounts = nextEvent(window, 'bx:accounts');
  await window.fetch('https://api.x.com/1.1/account/multi/list.json');
  assert.deepEqual(await accounts, [
    { userId: '123', name: 'Alice', handle: 'alice', avatar: 'https://pbs.twimg.com/a.jpg' },
  ]);
});

test('saved settings survive normalizing and bad values fall back', () => {
  const window = {};
  vm.runInNewContext(read('config.js'), { window });
  const { normalizeSettings, createDefaultSettings, NAV_ITEMS } = window.__BetterXConfig;
  const saved = plain(createDefaultSettings());
  saved.sidebarOrder.reverse();
  saved.right.hideRightNews = true;
  saved.newAccountDimDays = 30;
  saved.hiddenNav.settings = false;
  assert.deepEqual(plain(normalizeSettings(saved)), saved);

  const fixed = normalizeSettings({
    sidebarOrder: ['home', 'home', 'unknown'],
    hiddenNav: { settings: true },
    newAccountDimDays: -1,
    rightHiddenMode: 'bogus',
  });
  assert.deepEqual([...fixed.sidebarOrder, ...fixed.moreOrder].sort(), Array.from(NAV_ITEMS, (i) => i.id).sort());
  assert.equal(fixed.hiddenNav.settings, false);
  assert.equal(fixed.newAccountDimDays, 0);
  assert.equal(fixed.rightHiddenMode, 'default');
});
