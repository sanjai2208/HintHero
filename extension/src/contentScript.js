let lastSentTitle = null;
let debounceTimer = null;

function getProblemTitleFromDOM() {
  const el = document.querySelector('div[data-key="description-title"]') ||
             document.querySelector('div[class*="text-title-large"] a');

  if (el) {
    return el.textContent.trim();
  }

  const match = document.title.match(/^(?:\d+\.\s)?(.+?)\s-\sLeetCode$/);
  return match ? match[1].trim() : null;
}

function notifyExtension(title) {
  if (!title) return;
  chrome.runtime.sendMessage({ type: 'PROBLEM_TITLE', title });
  chrome.storage.local.set({ currentProblemTitle: title });
}

function checkAndSendTitle() {
  const title = getProblemTitleFromDOM();
  if (title && title !== lastSentTitle) {
    console.log("✅ New Problem Title Detected:", title);
    lastSentTitle = title;
    notifyExtension(title);
  }
}

function setupSPADetection() {
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;

  history.pushState = function (...args) {
    originalPushState.apply(this, args);
    setTimeout(checkAndSendTitle, 1000);
  };

  history.replaceState = function (...args) {
    originalReplaceState.apply(this, args);
    setTimeout(checkAndSendTitle, 1000);
  };

  window.addEventListener('popstate', () => {
    setTimeout(checkAndSendTitle, 1000);
  });

  const observer = new MutationObserver(() => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(checkAndSendTitle, 800);
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

// Init
checkAndSendTitle();
setupSPADetection();
