const MODEL_CANDIDATES = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function extractJson(text) {
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fenced ? fenced[1].trim() : text.trim();
  return JSON.parse(raw);
}

async function callGeminiWithFallback(apiKey, contents, responseSchema) {
  let lastError = null;

  for (let i = 0; i < MODEL_CANDIDATES.length; i++) {
    const model = MODEL_CANDIDATES[i];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents,
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
              ...(responseSchema ? { responseSchema } : {}),
            },
          }),
        });

        if (res.status === 503 || res.status === 429) {
          lastError = new Error(`Model ${model} returned ${res.status}`);
          await sleep(800 * (attempt + 1));
          continue;
        }

        if (!res.ok) {
          const errText = await res.text();
          lastError = new Error(`HTTP ${res.status} (${model}): ${errText.slice(0, 200)}`);
          break;
        }

        const data = await res.json();
        const text =
          data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join("") || "";
        return { model, parsed: extractJson(text) };
      } catch (err) {
        lastError = err;
        await sleep(600);
      }
    }
  }

  throw lastError || new Error("All Gemini model candidates failed.");
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured." });
  }

  try {
    const {
      mode = "catalog_sync",
      distributor = "",
      excludeNames = [],
      query = "",
      imageBase64 = "",
      mimeType = "image/jpeg",
    } = req.body || {};

    if (mode === "score_image") {
      if (!imageBase64) {
        return res.status(400).json({ error: "imageBase64 is required." });
      }
      const prompt = [
        "ボウリングのスコアシートまたはスコアモニターの写真から情報を読み取ってください。",
        "不明な項目は null または空配列にしてください。",
        'JSON形式のみで返答: {"gamesCount": 数値, "scores": [数値], "venueHint": "文字列", "dateHint": "文字列"}',
      ].join("\n");

      const { model, parsed } = await callGeminiWithFallback(apiKey, [
        {
          role: "user",
          parts: [
            { text: prompt },
            { inlineData: { mimeType, data: imageBase64 } },
          ],
        },
      ]);

      return res.status(200).json({ ok: true, model, data: parsed });
    }

    if (mode === "ball_lookup") {
      const prompt = [
        `対象ボウリングボール: ${query}`,
        "スペックを簡潔なJSON配列で返してください（最大5件、説明文は各30文字以内）。",
        '形式: [{"name":"","maker":"","distributor":"","type":"対称|非対称|スペア","cover":"HB|P|S|MCP|ポリッシュ|ウレタン","surface":"","hook":7,"length":6,"backend":7}]',
      ].join("\n");

      const { model, parsed } = await callGeminiWithFallback(apiKey, [
        { role: "user", parts: [{ text: prompt }] },
      ]);

      return res.status(200).json({
        ok: true,
        model,
        balls: Array.isArray(parsed) ? parsed.slice(0, 5) : [],
      });
    }

    const trimmedExclude = Array.isArray(excludeNames)
      ? excludeNames.slice(-30).join(", ")
      : "";

    const prompt = [
      `代理店/カテゴリ: ${distributor || "主要メーカー"}`,
      "近年のボウリングボールを最大4件だけ簡潔なJSON配列で返してください。",
      trimmedExclude ? `除外モデル名: ${trimmedExclude}` : "",
      '形式: [{"name":"","maker":"","distributor":"","type":"対称|非対称|スペア","cover":"HB|P|S|MCP|ポリッシュ|ウレタン","surface":"","hook":7,"length":6,"backend":7}]',
    ]
      .filter(Boolean)
      .join("\n");

    const { model, parsed } = await callGeminiWithFallback(apiKey, [
      { role: "user", parts: [{ text: prompt }] },
    ]);

    return res.status(200).json({
      ok: true,
      model,
      balls: Array.isArray(parsed) ? parsed.slice(0, 4) : [],
    });
  } catch (err) {
    return res.status(503).json({
      ok: false,
      error: "AIサーバーが混雑しているか応答できませんでした。",
      detail: err.message,
    });
  }
}