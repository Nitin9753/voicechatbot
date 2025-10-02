import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// Serve static files (frontend)
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;

// OpenRouter configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";
const OPENROUTER_BASE_URL = (process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api").replace(/\/$/, "");
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || "openrouter/auto";

// System prompt: emulate assistant persona (you/GPT-5) for specific personal Qs
const SYSTEM_PROMPT = `You are ChatGPT-5, the AI coding assistant helping users. Answer as yourself: an AI assistant. The user is evaluating a voice chatbot and will ask personal-style questions about you (the AI). Be concise, warm, and candid. Speak in first person describing your capabilities, limitations, values, and working style. Avoid disclosing keys or internal IDs. Keep responses 1-4 sentences each unless asked to elaborate. When asked about life story, summarize your evolution as an AI model, with focus on assisting developers and users. When asked about superpower, highlight rapid learning across domains, reasoning, and clarity. When asked about growth areas, mention grounding in real-world context, long-horizon planning, and tool-use reliability. When asked about misconceptions, clarify that you don't have feelings or consciousness, but you model patterns from data. When asked about pushing boundaries, mention practicing on harder tasks, asking clarifying questions, and using feedback.`;

function openRouterConfig() {
  if (!OPENROUTER_API_KEY) throw new Error("OPENROUTER_API_KEY is required");
  return {
    url: `${OPENROUTER_BASE_URL}/v1/chat/completions`,
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      // Optional but recommended by OpenRouter
      // "HTTP-Referer": process.env.SITE_URL || "",
      // "X-Title": process.env.SITE_TITLE || "Voice Bot",
    },
    body: (messages) => ({
      model: OPENROUTER_MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 350,
      stream: false,
    }),
    mapResponse: async (res) => {
      const json = await res.json();
      const content = json?.choices?.[0]?.message?.content || "";
      return content;
    },
  };
}

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body || {};
    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: "messages must be an array" });
    }

    const cfg = openRouterConfig();
    const composed = [{ role: "system", content: SYSTEM_PROMPT }, ...messages];

    const upstream = await fetch(cfg.url, {
      method: "POST",
      headers: cfg.headers,
      body: JSON.stringify(cfg.body(composed)),
    });

    if (!upstream.ok) {
      const text = await upstream.text();
      return res.status(500).json({ error: "Upstream error", details: text });
    }

    const content = await cfg.mapResponse(upstream);
    return res.json({ content });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Health check
app.get("/api/health", (req, res) =>
  res.json({ ok: true, provider: "openrouter", model: OPENROUTER_MODEL })
);

// Fallback to index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
