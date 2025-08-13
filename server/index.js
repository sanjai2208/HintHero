const express = require("express");
const cors = require("cors");

const OpenAI = require("openai");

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

  const openai = new OpenAI({
    apiKey: apiKey,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
  });



  const prompt = `You are a coding tutor. Give a Level ${level} hint for the LeetCode problem titled: "${problemTitle}". Keep it concise and helpful. Total 5 levels, and the 5th level gives the pseudocode. `;

  try {

    const response = await openai.chat.completions.create({
      model: "gemini-2.0-flash",
      messages: [
        { role: "system", content: "" },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7
    });



    const hint = response.choices[0].message.content.trim();
    console.log(hint);

    res.json({ hint });
  } catch (error) {
    console.error("Azure AI error:", error.message);
    res.status(500).json({ error: "Failed to generate hint" });
  }
});

const PORT = 2810;
app.listen(PORT, () => {
  console.log(`🚀AI Server running on http://localhost:${PORT}`);
});
