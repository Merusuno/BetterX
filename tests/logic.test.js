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
