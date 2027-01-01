function isSafeVideoUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'video.twimg.com';
  } catch {
    return false;
  }
}

function isXOrigin(value) {
  if (typeof value !== 'string' || !value) return false;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return false;
    return (
      url.hostname === 'x.com' ||
      url.hostname === 'twitter.com' ||
      url.hostname.endsWith('.x.com') ||
      url.hostname.endsWith('.twitter.com')
    );
  } catch {
    return false;
  }
}

function isAllowedSender(sender) {
  if (!sender) return false;
  // Prefer the most specific available origin. Do not fall back to the tab
  // URL when a frame URL is present but untrusted (e.g. an embedded frame).
  if (typeof sender.url === 'string' && sender.url) return isXOrigin(sender.url);
  if (typeof sender.origin === 'string' && sender.origin) return isXOrigin(sender.origin);
  return isXOrigin(sender.tab?.url);
}

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: 'https://x.com/settings/account#betterx' });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== 'bx:download-video') return;
  // The URL comes from the page, so only accept X's video host and requests
  // that originated on an x.com/twitter.com page.
  if (!isSafeVideoUrl(message.url) || !isAllowedSender(sender)) {
    sendResponse(false);
    return;
  }
  try {
    chrome.downloads.download({ url: message.url }).then(
      () => sendResponse(true),
      () => sendResponse(false)
    );
  } catch {
    sendResponse(false);
    return;
  }
  return true;
});
