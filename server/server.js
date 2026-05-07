import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Needed for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());

// 🔥 Serve frontend
app.use(express.static(path.join(__dirname, "../client")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../client/index.html"));
});

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// 🔗 GitHub Fetch
const getGitHubData = async (username) => {
  const headers = GITHUB_TOKEN
    ? { Authorization: `token ${GITHUB_TOKEN}` }
    : {};

  const userRes = await fetch(
    `https://api.github.com/users/${username}`,
    { headers }
  );

  const repoRes = await fetch(
    `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`,
    { headers }
  );

  if (!userRes.ok || !repoRes.ok) {
    throw new Error("User not found");
  }

  const user = await userRes.json();
  const repos = await repoRes.json();

  return { user, repos };
};

// 🧠 Analyze repos
const analyzeRepos = (repos) => {

  if (!repos || repos.length === 0) {
    return {
      topLanguage: "N/A",
      allProjects: []
    };
  }

  let languageCount = {};

  repos.forEach(repo => {
    if (repo.language) {
      languageCount[repo.language] =
        (languageCount[repo.language] || 0) + 1;
    }
  });

  let topLanguage = "N/A";

  if (Object.keys(languageCount).length > 0) {
    topLanguage = Object.keys(languageCount).reduce((a, b) =>
      languageCount[a] > languageCount[b] ? a : b
    );
  }

  // 🔥 ALL PROJECTS
  const allProjects = repos.map(repo => ({
    name: repo.name,
    url: repo.html_url
  }));

  return {
    topLanguage,
    allProjects
  };
};

// 🤖 AI Summary
const getAISummary = async (data) => {

  if (!OPENROUTER_API_KEY) {
    return "AI summary unavailable.";
  }

  try {

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",

        headers: {
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          model: "openai/gpt-4o-mini",

          messages: [
            {
              role: "user",

              content: `Give a short professional summary of this developer:
Name: ${data.name}
Top Language: ${data.topLanguage}
Total Repos: ${data.totalRepos}`
            }
          ]
        })
      }
    );

    const result = await response.json();

    return (
      result.choices?.[0]?.message?.content ||
      "No summary generated."
    );

  } catch {
    return "AI summary unavailable.";
  }
};

// 🚀 API Route
app.get("/analyze/:username", async (req, res) => {

  const { username } = req.params;

  try {

    const { user, repos } = await getGitHubData(username);

    const analysis = analyzeRepos(repos);

    const aiSummary = await getAISummary({
      name: user.name || username,
      topLanguage: analysis.topLanguage,
      totalRepos: repos.length
    });

    res.json({
      name: user.name,
      bio: user.bio,
      profile_image: user.avatar_url,
      total_repositories: repos.length,
      top_language: analysis.topLanguage,

      // 🔥 SEND ALL PROJECTS
      projects: analysis.allProjects,

      ai_summary: aiSummary
    });

  } catch {

    res.status(404).json({
      error: "User not found"
    });
  }
});

// ▶️ Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});