export const config = {
  maxDuration: 30,
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  try {
    const body = req.body || {};
    const {
      mode = "score_image",
      userApiKey = "",
      imageBase64 = "",
      mimeType = "image/jpeg",
      venueName = "",
    } = body;

    const apiKey =
      (typeof userApiKey === "string" && userApiKey.trim()) ||
      process.env.GEMINI_API_KEY ||
      "";

    if (!apiKey) {
      return res.status(400).json({
        ok: false,
        error: "APIキーが未設定です。設定画面からAPIキーを入力してください。",
      });
    }

    if (!imageBase64) {
      return res.status(400).json({ ok: false, error: "画像データがありません。" });
    }

    if (mode === "lane_condition") {
      const prompt = `ボウリングのレーンコンディション画像から読み取れる事実のみをJSONで返してください。読めない項目は空文字 "" にしてください。
会場ヒント: ${venueName || ""}
{"patternName":"","lengthFt":"","oilVolumeMl":"","ratio":"","difficulty":"","summary":"","recommendedLine":"","recommendedCover":""}`;

      const analysis = await callGeminiWithFallback({
        apiKey,
        prompt,
        imageBase64,
        mimeType,
      });
      return res.status(200).json({ ok: true, analysis });
    }

    if (mode === "score_image") {
      const prompt = `ボウリングのスコア画面/シート画像から、各ゲームの合計スコア・日付・レーン番号を読み取りJSONのみを返してください。読めない項目は空文字または空配列にしてください。
{"date":"","lane":"","venueHint":"","scores":[]}`;

      const data = await callGeminiWithFallback({
        apiKey,
        prompt,
        imageBase64,
        mimeType,
      });
      return res.status(200).json({ ok: true, data });
    }

    return res.status(400).json({
      ok: false,
      error: "ボールスペックのAI照合は廃止されました。アプリ内カタログまたは手入力をご利用ください。",
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || "画像解析中にエラーが発生しました。",
    });
  }
}

async function callGeminiWithFallback({ apiKey, prompt, imageBase64, mimeType }) {
  const models = [
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-3.8-flash",
  ];

  const parts = [
    {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: imageBase64,
      },
    },
    { text: prompt },
  ];

  let lastError = null;

  for (const modelName of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
    const resp = await fetch(endpoint, {
      method: "POST",
      signal: AbortSignal.timeout(12000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
        },
      }),
    });

    const json = await resp.json();
    if (resp.ok) {
      const rawText =
        json?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      return extractJsonObject(rawText);
    }

    lastError = new Error(json?.error?.message || `Gemini APIエラー (${resp.status})`);
    if (resp.status !== 503 && resp.status !== 404) {
      throw lastError;
    }
  }

  throw lastError || new Error("現在AIサーバーが混雑しています。少し時間を置いてお試しください。");
}

function extractJsonObject(rawText) {
  const cleaned = String(rawText || "")
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
  }
  throw new Error("AI応答のJSON解析に失敗しました。");
}