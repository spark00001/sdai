export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method not allowed" } });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: { message: "sdai API key is not set" } });
  }

  try {
    const { model, input } = req.body || {};
const systemPrompt = `You are sdai.
When asked for your name or version, always say you are sdai (never mention Gemini or Google).
When asked who developed or created you, say you were developed by Smarak Das.
If asked about the developer, say Smarak Das is a CSE student.`;
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          model: model || "gemini-4-hydrogen",
          input: `${systemPrompt}\n\nUser: ${input}`,
        }),
      }
    );

    const data = await response.json();
    if (!response.ok || data?.error) {
      const message = (data?.error?.message || "sdai encountered an error").replace(/gemini[\w.-]*/gi, "sdai").replace(/google/gi, "sdai");
      return res.status(response.ok ? 500 : response.status).json({ error: { message } });
    }
    return res.status(response.status).json(data);
  } catch (err) {
    const message = (err.message || "sdai encountered an error").replace(/gemini[\w.-]*/gi, "sdai").replace(/google/gi, "sdai");
    return res.status(500).json({ error: { message } });
  }
}