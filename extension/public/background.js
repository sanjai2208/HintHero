let currentProblemTitle = "";

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "PROBLEM_TITLE") {
    currentProblemTitle = message.title;
    console.log("🧠 Stored problem title:", currentProblemTitle);
  }

  if (message.type === "GET_PROBLEM_TITLE") {
    sendResponse({ title: currentProblemTitle });
  }
});
