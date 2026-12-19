module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const secret = process.env.FABLOCK_PROXY_SECRET;
  if (!secret) {
    return res.status(500).json({ error: "FABLOCK_PROXY_SECRET is not configured in Vercel." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (!body || !Array.isArray(body.messages) || body.messages.length < 1) {
      return res.status(400).json({ error: "Please send at least one chat message." });
    }

    // Floot's endpoint uses SuperJSON. For ordinary chat strings, its wire
    // envelope is { json: <payload> }; unwrap the response before returning JSON.
    const upstream = await fetch("https://fabaibackend.floot.app/_api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-fablock-proxy-secret": secret
      },
      body: JSON.stringify({ json: body }),
      signal: AbortSignal.timeout(35000)
    });

    const raw = await upstream.text();
    let parsed;
    try { parsed = JSON.parse(raw); }
    catch { throw new Error("The AI backend returned an unreadable response."); }

    const payload = parsed && parsed.json ? parsed.json : parsed;
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: payload?.error || "FABLOCK AI backend request failed."
      });
    }

    const reply = typeof payload?.reply === "string" ? payload.reply.trim() : "";
    if (!reply) {
      return res.status(502).json({ error: "The backend returned no reply text." });
    }
    return res.status(200).json({ reply, model: payload.model || "openai/gpt-oss-20b" });
  } catch (error) {
    console.error("FABLOCK AI proxy error:", error);
    return res.status(502).json({
      error: error?.name === "TimeoutError"
        ? "FABLOCK AI took too long to respond. Please try again."
        : (error?.message || "Unable to reach the FABLOCK AI backend.")
    });
  }
};