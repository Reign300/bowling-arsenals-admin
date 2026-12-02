const MODEL_CANDIDATES = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function extractJson(text) {
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : text).replace(/^[\uFEFF\s]+/, "").trim();

  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(candidate.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    const arrStart = candidate.indexOf("[");
    const arrEnd = candidate.lastIndexOf("]");
    if (arrStart !== -1 && arrEnd !== -1 && arrEnd > arrStart) {
      try {
        return JSON.parse(candidate.slice(arrStart, arrEnd + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callGeminiWithFallback(apiKey, contents) {
  let lastError = null;

  for (let i = 0; i < MODEL_CANDIDATES.length; i++) {
    const model = MODEL_CANDIDATES[i];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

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
          await sleep(700 * (attempt + 1));
          continue;
        }

        if (!res.ok) {
          const errText = await res.text();
          lastError = new Error(`HTTP ${res.status} (${model}): ${errText.slice(0, 160)}`);
          break;
        }

        const data = await res.json();
        const text =
          data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join("") || "";
        const parsed = extractJson(text);
        return { model, parsed };
      } catch (err) {
        lastError = err;
        await sleep(400);
      }
    }
  }

  throw lastError || new Error("Gemini request failed.");
}

async function callOpenAiCompatible(apiKey, prompt) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Return valid JSON only." },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`OpenAI HTTP ${res.status}: ${txt.slice(0, 160)}`);
  }
  const json = await res.json();
  const content = json?.choices?.[0]?.message?.content || "{}";
  return { model: "gpt-4o-mini", parsed: extractJson(content) };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  const {
    mode = "catalog_sync",
    provider = "gemini",
    userApiKey = "",
    distributor = "",
    excludeNames = [],
    query = "",
    imageBase64 = "",
    mimeType = "image/jpeg",
  } = req.body || {};

  const effectiveKey = (userApiKey || "").trim() || (process.env.GEMINI_API_KEY || "").trim();

  if (!effectiveKey) {
    return res.status(400).json({
      ok: false,
      error: "APIキーが未設定です。「⚙ カタログ・AI」でAPIキーを設定するか、手動入力をご利用ください。",
    });
  }

  try {
    if (mode === "score_image") {
      if (!imageBase64) {
        return res.status(400).json({ ok: false, error: "画像データが空です。" });
      }
      const prompt =
        'ボウリングのスコア画像から各ゲームの点数を読み取り、次のJSON形式のみで返してください: {"gamesCount": 1, "scores": [200], "venueHint": ""}';

      if (provider === "chatgpt" && (userApiKey || "").trim().startsWith("sk-")) {
        const { model, parsed } = await callOpenAiCompatible(userApiKey.trim(), prompt);
        return res.status(200).json({ ok: true, model, data: parsed || { scores: [] } });
      }

      const { model, parsed } = await callGeminiWithFallback(effectiveKey, [
        {
          role: "user",
          parts: [{ text: prompt }, { inlineData: { mimeType, data: imageBase64 } }],
        },
      ]);
      return res.status(200).json({ ok: true, model, data: parsed || { scores: [] } });
    }

    let prompt = "";
    if (mode === "ball_lookup") {
      prompt = [
        `ボウリングボール検索: ${query}`,
        "該当または関連モデルを最大4件、JSON配列のみで返してください。",
        '形式: [{"name":"日本語名","enName":"ENGLISH","maker":"STORM","distributor":"ハイスポーツ系","releaseYm":"2026","type":"対称","coverCategory":"ハイブリッド","coverName":"","surface":"箱出し","rg":2.50,"diff":0.045,"coreStrength":7,"backendCut":7,"imageUrl":""}]',
      ].join("\n");
    } else {
      const trimmedExclude = Array.isArray(excludeNames) ? excludeNames.slice(-20).join(", ") : "";
      prompt = [
        `代理店: ${distributor || "主要メーカー"}`,
        "代表的なボウリングボールを最大4件、JSON配列のみで返してください。",
        trimmedExclude ? `除外: ${trimmedExclude}` : "",
        '形式: [{"name":"日本語名","enName":"ENGLISH","maker":"","distributor":"","releaseYm":"2026","type":"対称","coverCategory":"ハイブリッド","coverName":"","surface":"箱出し","rg":2.50,"diff":0.045,"coreStrength":7,"backendCut":7,"imageUrl":""}]',
      ]
        .filter(Boolean)
        .join("\n");
    }

    let result;
    if (provider === "chatgpt" && (userApiKey || "").trim().startsWith("sk-")) {
      result = await callOpenAiCompatible(userApiKey.trim(), prompt);
    } else {
      result = await callGeminiWithFallback(effectiveKey, [{ role: "user", parts: [{ text: prompt }] }]);
    }

    const balls = Array.isArray(result.parsed) ? result.parsed : result.parsed?.balls || [];
    return res.status(200).json({ ok: true, model: result.model, balls: balls.slice(0, 4) });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: err.message || "AI通信エラー",
    });
  }
}