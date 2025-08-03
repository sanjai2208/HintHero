import React, { useEffect, useState } from "react";

const getFromStorage = (key) => {
  return new Promise((resolve) => {
    chrome.storage.local.get([key], (result) => resolve(result[key]));
  });
};

const setToStorage = (key, value) => {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [key]: value }, resolve);
  });
};

const removeFromStorage = (key) => {
  return new Promise((resolve) => {
    chrome.storage.local.remove([key], resolve);
  });
};

const App = () => {
  const [problemTitle, setProblemTitle] = useState("");
  const [hints, setHints] = useState([]);
  const [currentHintIndex, setCurrentHintIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [hasKey, setHasKey] = useState(false);

  // Load API key and current problem title on mount
  useEffect(() => {
    chrome.storage.local.get(["apiKey", "currentProblemTitle"], async (result) => {
      if (result.apiKey) {
        setApiKey(result.apiKey);
        setHasKey(true);
      }
      if (result.currentProblemTitle) {
        setProblemTitle(result.currentProblemTitle);
        await fetchHint(result.currentProblemTitle, 1, result.apiKey || apiKey);
      }
    });

    // Listen for updated problem title from content script
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === "PROBLEM_TITLE") {
        const title = message.title;
        setProblemTitle(title);
        chrome.storage.local.set({ currentProblemTitle: title });
        setHints([]);
        setCurrentHintIndex(0);
        fetchHint(title, 1, apiKey);
      }
    });
  }, []);

  const fetchHint = async (title, level, key) => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:2810/generate-hint", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          problemTitle: title,
          level: level,
          apiKey: key, // ✅ Make sure this is included
        }),
      });

      const data = await response.json();
      if (data.hint) {
        setHints((prev) => [...prev, data.hint]);
        setCurrentHintIndex((prev) => prev + 1);
      }
    } catch (err) {
      console.error("❌ Error fetching hint:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleNextHint = () => {
    const nextLevel = currentHintIndex + 1;
    if (nextLevel <= 5) {
      fetchHint(problemTitle, nextLevel, apiKey);
    }
  };

  const handleSave = async () => {
    if (!apiKey.trim()) return;
    await setToStorage("apiKey", apiKey);
    setHasKey(true);
  };

  const handleLogout = async () => {
    await removeFromStorage("apiKey");
    setApiKey("");
    setHasKey(false);
  };

  if (!hasKey) {
    return (
      <div className="w-[400px] h-[500px] p-6 bg-white rounded-lg shadow-lg flex flex-col justify-center items-center space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">🔐 Enter API Key</h2>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-..."
          className="w-full p-3 border border-gray-300 rounded-lg text-base"
        />
        <button
          onClick={handleSave}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium text-base"
        >
          Save Key
        </button>
      </div>
    );
  }

  return (
    <div className="w-[400px] h-[500px] p-6 bg-white rounded-lg shadow-lg text-center flex flex-col justify-between">
      <div>
        <h2 className="text-xl font-bold text-green-700 mb-1">✅ API Key Saved</h2>
        <p className="text-base text-gray-600 mb-4">Welcome to HintHero!</p>

        {problemTitle ? (
          <div className="mb-4">
            <p className="text-lg font-medium text-blue-800">📘 Problem:</p>
            <p className="text-md text-gray-800 mb-3">{problemTitle}</p>

            {hints.length > 0 ? (
              <>
                <div className="text-md text-gray-700 mb-3 border rounded-lg p-3 bg-gray-50">
                  💡 {hints[currentHintIndex - 1]}
                </div>
                {currentHintIndex < 5 ? (
                  <button
                    onClick={handleNextHint}
                    disabled={loading}
                    className={`bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-semibold ${
                      loading ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {loading ? "Loading..." : "Show Next Hint"}
                  </button>
                ) : (
                  <p className="text-sm text-gray-500">✅ You’ve seen all 5 hints.</p>
                )}
              </>
            ) : (
              <p className="text-sm text-gray-500">
                💭 Loading hints or none found yet.
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-500 mb-3">No problem detected.</p>
        )}
      </div>

      <button
        onClick={handleLogout}
        className="text-red-600 text-sm underline font-medium"
      >
        🔓 Remove Key / Logout
      </button>
    </div>
  );
};

export default App;
