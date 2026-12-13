const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8');
const plain = (value) => JSON.parse(JSON.stringify(value));

function loadPageHook(respond) {
  const window = new EventTarget();
  window.fetch = async () => new Response(JSON.stringify(respond()));
  class XMLHttpRequest {
    open() {}
    send() {}
    setRequestHeader() {}
  }
  const location = new URL('https://x.com/home');
  vm.runInNewContext(read('page-hook.js'), { window, XMLHttpRequest, location, URL, CustomEvent, setTimeout });
  return { window, XMLHttpRequest };
}

const nextEvent = (window, name) =>
  new Promise((resolve) => window.addEventListener(name, (e) => resolve(plain(e.detail)), { once: true }));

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
