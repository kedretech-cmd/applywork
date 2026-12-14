// Applywork AI proxy — Vercel serverless function.
// The OpenAI key stays server-side only. Without OPENAI_API_KEY this returns
// 501 {error:"ai_not_configured"} and the frontend uses its built-in local
// writing engine instead, so every AI feature still works.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(501).json({ error: "ai_not_configured" });
  }
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  const task = body && typeof body.task === "string" ? body.task.slice(0, 40) : "general";
  const prompt = body && typeof body.prompt === "string" ? body.prompt : "";
  if (!prompt.trim()) {
    return res.status(400).json({ error: "prompt_required" });
  }
  if (prompt.length > 8000) {
    return res.status(413).json({ error: "prompt_too_long" });
  }
  try {
    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.6,
        max_tokens: 900,
        messages: [
          {
            role: "system",
            content:
              "You are Applywork's career writing assistant. Help users write honest, professional CVs and cover letters. Never invent qualifications, employers, dates or numbers; use placeholders like [X]% where a figure is needed. Return only the requested text, no preamble.",
          },
          { role: "user", content: `Task: ${task}\n\n${prompt}` },
        ],
      }),
    });
    if (!upstream.ok) {
      return res.status(502).json({ error: "ai_upstream_error" });
    }
    const data = await upstream.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) return res.status(502).json({ error: "ai_empty_response" });
    return res.status(200).json({ text });
  } catch {
    return res.status(502).json({ error: "ai_request_failed" });
  }
}
