const express = require("express");
const cors = require("cors");
const ModelClient = require("@azure-rest/ai-inference").default;
const { AzureKeyCredential } = require("@azure/core-auth");
const { isUnexpected } = require("@azure-rest/ai-inference");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/generate-hint", async (req, res) => {
  const { problemTitle, level, apiKey } = req.body;
  console.log(problemTitle);
  console.log(level);
  console.log(apiKey);

  if (!apiKey) {
    return res.status(400).json({ error: "API key is required" });
  }

  const endpoint = "https://models.github.ai/inference";
  const model = "openai/gpt-4.1-mini";

  const client = ModelClient(endpoint, new AzureKeyCredential(apiKey));

  const prompt = `You are a coding tutor. Give a Level ${level} hint for the LeetCode problem titled: "${problemTitle}". Keep it concise and helpful. Total 5 levels, and the 5th level gives the pseudocode. `;

  try {
    const response = await client.path("/chat/completions").post({
      body: {
        messages: [
          { role: "system", content: "" },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        top_p: 1,
        model: model,
      },
    });

    if (isUnexpected(response)) {
      throw response.body.error;
    }

    const hint = response.body.choices[0].message.content.trim();
    res.json({ hint });
  } catch (error) {
    console.error("Azure AI error:", error.message || error);
    res.status(500).json({ error: "Failed to generate hint" });
  }
});

const PORT = 2810;
app.listen(PORT, () => {
  console.log(`🚀 Azure AI Server running on http://localhost:${PORT}`);
});
