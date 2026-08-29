/**
 * Voicebot Backend
 * -----------------
 * A minimal REST API that powers a conversational voicebot.
 *
 * Architecture:
 *   Browser (Web Speech API for STT/TTS)
 *        |  POST /api/chat  { message, history }
 *        v
 *   Express server (this file)
 *        |  calls LLM with a prompt-engineered system persona
 *        v
 *   LLM Provider (Anthropic Claude by default; swap PROVIDER to "openai" if preferred)
 *
 * This mirrors the standard shape of a production voicebot/chatbot pipeline:
 * STT -> LLM (with prompt engineering + conversation memory) -> TTS.
 */

require("dotenv").config();
const express = require("express");
const app = express();

app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
const PROVIDER = process.env.LLM_PROVIDER || "anthropic"; // "anthropic" | "openai"

// ---- Prompt Engineering: the bot's persona & behavior rules -------------
const SYSTEM_PROMPT = `You are "Ava", a friendly, concise voice support assistant for an e-commerce brand.

Rules:
- Keep replies short (1-3 sentences) — this response will be read aloud by text-to-speech.
- Be warm but efficient; don't ramble.
- If you don't know something specific to the (fictional) company, say so honestly and offer to escalate to a human agent.
- Never make up order numbers, prices, or policies — ask the user for details instead.
- If the user seems frustrated, acknowledge it briefly before helping.`;

// ---- Simple in-memory conversation store (per session id) ---------------
// In production this would be Redis / a database, keyed by call/session id.
const sessions = new Map();

function getHistory(sessionId) {
  if (!sessions.has(sessionId)) sessions.set(sessionId, []);
  return sessions.get(sessionId);
}

// ---- LLM call (provider-agnostic wrapper) --------------------------------
async function callLLM(history) {
  if (PROVIDER === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-haiku-20241022",
        max_tokens: 200,
        system: SYSTEM_PROMPT,
        messages: history,
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Anthropic API error (${res.status}): ${errText}`);
    }
    const data = await res.json();
    return data.content.map((c) => c.text || "").join("").trim();
  }

  if (PROVIDER === "openai") {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 200,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history],
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI API error (${res.status}): ${errText}`);
    }
    const data = await res.json();
    return data.choices[0].message.content.trim();
  }

  throw new Error(`Unknown LLM_PROVIDER: ${PROVIDER}`);
}

// ---- REST endpoint the frontend talks to ---------------------------------
app.post("/api/chat", async (req, res) => {
  const { message, sessionId = "default" } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Missing 'message' string in request body." });
  }

  const history = getHistory(sessionId);
  history.push({ role: "user", content: message });

  try {
    const reply = await callLLM(history);
    history.push({ role: "assistant", content: reply });

    // Keep the transcript from growing unbounded (basic memory management)
    if (history.length > 20) history.splice(0, history.length - 20);

    console.log(`[chat] session=${sessionId} user="${message}" -> bot="${reply}"`);
    res.json({ reply });
  } catch (err) {
    // This is the kind of failure a Delivery/Support engineer would debug in production:
    // bad API key, rate limit, malformed prompt, provider outage, etc.
    console.error("[chat] LLM call failed:", err.message);
    res.status(502).json({
      error: "The assistant is temporarily unavailable. Please try again.",
      debug: err.message,
    });
  }
});

// Simple health check — useful for deployment/monitoring, same idea as production uptime checks.
app.get("/api/health", (req, res) => res.json({ status: "ok", provider: PROVIDER }));

app.listen(PORT, () => {
  console.log(`Voicebot server running at http://localhost:${PORT}`);
  console.log(`Using LLM provider: ${PROVIDER}`);
});
