const PREFERRED_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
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

async function discoverAvailableModels(apiKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    const models = Array.isArray(data?.models) ? data.models : [];
    return models
      .filter(
        (m) =>
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes("generateContent") &&
          /flash/i.test(m.name || "") &&
          !/embedding|aqa|imagen|veo|tts|live|transcribe/i.test(m.name || "")
      )
      .map((m) => String(m.name || "").replace(/^models\//, ""))
      .reverse();
  } catch {
    return [];
  }
}

async function callSingleModel(apiKey, model, contents) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.15,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`HTTP ${res.status} (${model}): ${errText.slice(0, 140)}`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  const text =
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("") || "";
  return { model, parsed: extractJson(text) };
}

async function callGeminiWithFallback(apiKey, contents) {
  let lastError = null;
  const tried = new Set();

  for (const model of PREFERRED_MODELS) {
    tried.add(model);
    try {
      return await callSingleModel(apiKey, model, contents);
    } catch (err) {
      lastError = err;
      if (err.status === 503 || err.status === 429) {
        await sleep(600);
        try {
          return await callSingleModel(apiKey, model, contents);
        } catch (retryErr) {
          lastError = retryErr;
        }
      }
    }
  }

  const discovered = await discoverAvailableModels(apiKey);
  for (const model of discovered) {
    if (tried.has(model)) continue;
    tried.add(model);
    try {
      return await callSingleModel(apiKey, model, contents);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("利用可能なGeminiモデルが見つかりませんでした。");
}

async function callOpenAiCompatible(apiKey, prompt, imageBase64 = "", mimeType = "image/jpeg") {
  const userContent = imageBase64
    ? [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: `data:${mimeType};base64,${imageBase64}` } },
      ]
    : prompt;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.15,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Return valid JSON only." },
        { role: "user", content: userContent },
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
      error: "APIキーが未設定です。「⚙ カタログ・AI」でAPIキーを設定してください。",
    });
  }

  try {
    if (mode === "score_image") {
      if (!imageBase64) {
        return res.status(400).json({ ok: false, error: "画像データが空です。" });
      }
      const prompt = [
        "ボウリングのスコア画面やシートの画像から、各ゲームの合計点数と、もし読み取れる場合は各フレーム(1〜10F)の1投目・2投目の残りピン番号(1〜10の配列)も読み取ってください。",
        "ストライクの場合は standing1: []、スペアの場合は standing2: [] にしてください。ピン図や残ピン表示が画像にない場合は frames は空配列 [] で構いません。",
        '次のJSON形式のみで返してください: {"gamesCount": 1, "scores": [200], "venueHint": "", "games": [{"total": 200, "frames": [{"frame": 1, "b1": 9, "b2": 1, "standing1": [10], "standing2": []}]}]}',
      ].join("\n");

      if (provider === "chatgpt" && (userApiKey || "").trim().startsWith("sk-")) {
        const { model, parsed } = await callOpenAiCompatible(userApiKey.trim(), prompt, imageBase64, mimeType);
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
        "該当または関連モデルを最大4件、15ポンド基準スペックとポンド別RG/Diffも含めてJSON配列のみで返してください。",
        '形式: [{"name":"日本語名","enName":"ENGLISH","maker":"MOTIV","distributor":"ABS系","releaseYm":"2026","type":"対称","coverCategory":"ハイブリッド","coverName":"","surface":"箱出し","rg":2.50,"diff":0.045,"weightSpecs":{"15P":{"rg":2.48,"diff":0.050},"14P":{"rg":2.51,"diff":0.045}},"coreStrength":7,"backendCut":7,"imageUrl":""}]',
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