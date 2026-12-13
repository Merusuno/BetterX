chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: 'https://x.com/settings/account#betterx' });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== 'bx:download-video') return;
  // The URL comes from the page, so only accept X's video host.
  if (!String(message.url).startsWith('https://video.twimg.com/')) return;
  chrome.downloads.download({ url: message.url }).then(
    () => sendResponse(true),
    () => sendResponse(false)
  );
  return true;
});
