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
  const cleaned = raw.replace(/^[\uFEFF\s]+/, "");
  return JSON.parse(cleaned);
}

async function callGeminiWithFallback(apiKey, contents) {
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
            },
          }),
        });

        if (res.status === 503 || res.status === 429) {
          lastError = new Error(`Model ${model} busy (${res.status})`);
          await sleep(800 * (attempt + 1));
          continue;
        }

        if (!res.ok) {
          const errText = await res.text();
          lastError = new Error(`HTTP ${res.status} (${model}): ${errText.slice(0, 180)}`);
          break;
        }

        const data = await res.json();
        const text =
          data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join("") || "";
        const parsed = extractJson(text);
        if (!parsed) {
          throw new Error("Empty JSON response");
        }
        return { model, parsed };
      } catch (err) {
        lastError = err;
        await sleep(500);
      }
    }
  }

  throw lastError || new Error("All Gemini models failed.");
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
        "ボウリングのスコアシートまたはスコアモニターの写真からゲームスコアを読み取ってください。",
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
        `ボウリングボール検索: ${query}`,
        "該当または関連するボウリングボールのスペックを最大5件、JSON配列のみで返してください。",
        "メーカーは STORM, ROTO GRIP, 900GLOBAL, MOTIV, BRUNSWICK, HAMMER, RADICAL, DV8, EBONITE, TRACK, COLUMBIA 300, PRO-am, NANODESU から選んでください。",
        '形式: [{"name":"日本語名","enName":"ENGLISH NAME","maker":"STORM","distributor":"ハイスポーツ系","releaseYm":"2026","type":"対称","coverCategory":"ソリッド","coverName":"カバー名","surface":"箱出し","rg":2.50,"diff":0.045,"coreStrength":7,"backendCut":7,"imageUrl":""}]',
      ].join("\n");

      const { model, parsed } = await callGeminiWithFallback(apiKey, [
        { role: "user", parts: [{ text: prompt }] },
      ]);

      const balls = Array.isArray(parsed) ? parsed : parsed?.balls || [];
      return res.status(200).json({
        ok: true,
        model,
        balls: balls.slice(0, 5),
      });
    }

    const trimmedExclude = Array.isArray(excludeNames)
      ? excludeNames.slice(-25).join(", ")
      : "";

    const prompt = [
      `代理店カテゴリ: ${distributor || "主要メーカー"}`,
      "代表的なボウリングボールを最大4件、JSON配列のみで返してください。",
      trimmedExclude ? `除外名: ${trimmedExclude}` : "",
      '形式: [{"name":"日本語名","enName":"ENGLISH NAME","maker":"","distributor":"","releaseYm":"2026","type":"対称","coverCategory":"ハイブリッド","coverName":"","surface":"","rg":2.50,"diff":0.045,"coreStrength":7,"backendCut":7,"imageUrl":""}]',
    ]
      .filter(Boolean)
      .join("\n");

    const { model, parsed } = await callGeminiWithFallback(apiKey, [
      { role: "user", parts: [{ text: prompt }] },
    ]);

    const balls = Array.isArray(parsed) ? parsed : parsed?.balls || [];
    return res.status(200).json({
      ok: true,
      model,
      balls: balls.slice(0, 4),
    });
  } catch (err) {
    return res.status(503).json({
      ok: false,
      error: "AI応答に失敗しました。しばらくして再試行してください。",
      detail: err.message,
    });
  }
}