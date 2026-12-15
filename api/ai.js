// Applywork AI proxy — Vercel serverless function.
// Uses Gemini (free tier) when GEMINI_API_KEY is set, else OpenAI when
// OPENAI_API_KEY is set. Keys stay server-side only. Without a key this
// returns 501 and the frontend uses its local writing engine.
const SYSTEM = "You are Applywork's career writing assistant. Help users write honest, professional CVs and cover letters. Never invent qualifications, employers, dates or numbers; use placeholders like [X]% where a figure is needed. Return only the requested text, no preamble.";
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  const task = body && typeof body.task === "string" ? body.task.slice(0, 40) : "general";
  const prompt = body && typeof body.prompt === "string" ? body.prompt : "";
  if (!prompt.trim()) return res.status(400).json({ error: "prompt_required" });
  if (prompt.length > 8000) return res.status(413).json({ error: "prompt_too_long" });
  const full = `${SYSTEM}\n\nTask: ${task}\n\n${prompt}`;
  try {
    if (process.env.GEMINI_API_KEY) {
      const models = [process.env.GEMINI_MODEL, "gemini-2.5-flash", "gemini-2.5-flash-lite"].filter(Boolean);
      let r = null;
      for (const model of models) {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
          body: JSON.stringify({ contents: [{ parts: [{ text: full }] }],
            generationConfig: { temperature: 0.6, maxOutputTokens: task === "cv-draft" ? 700 : 900, thinkingConfig: { thinkingBudget: 0 } } }),
        });
        if (r.ok) break;
      }
      if (!r || !r.ok) return res.status(502).json({ error: "ai_upstream_error" });
      const data = await r.json();
      const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
      if (!text) return res.status(502).json({ error: "ai_empty_response" });
      return res.status(200).json({ text });
    }
    if (process.env.OPENAI_API_KEY) {
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
        body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", temperature: 0.6, max_tokens: 900,
          messages: [{ role: "system", content: SYSTEM }, { role: "user", content: `Task: ${task}\n\n${prompt}` }] }),
      });
      if (!r.ok) return res.status(502).json({ error: "ai_upstream_error" });
      const data = await r.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (!text) return res.status(502).json({ error: "ai_empty_response" });
      return res.status(200).json({ text });
    }
    return res.status(501).json({ error: "ai_not_configured" });
  } catch { return res.status(502).json({ error: "ai_request_failed" }); }
}
