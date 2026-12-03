export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  try {
    const body = req.body || {};
    const {
      mode = "score_image",
      provider = "gemini",
      userApiKey = "",
      imageBase64 = "",
      mimeType = "image/jpeg",
      url = "",
      ballName = "",
      enName = "",
      maker = "",
      weight = "15P",
      venueName = "",
    } = body;

    const apiKey =
      (typeof userApiKey === "string" && userApiKey.trim()) ||
      process.env.GEMINI_API_KEY ||
      "";

    if (!apiKey) {
      return res.status(500).json({
        ok: false,
        error: "APIキーが設定されていません（GEMINI_API_KEY または設定画面のAPIキーを確認してください）。",
      });
    }

    // 1. 公式ページURL取得モード
    if (mode === "official_url") {
      if (!url || !/^https?:\/\//i.test(String(url).trim())) {
        return res.status(400).json({ ok: false, error: "有効なURLを入力してください。" });
      }

      const targetUrl = String(url).trim();
      const htmlResp = await fetch(targetUrl, {
        signal: AbortSignal.timeout(10000),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
      });

      if (!htmlResp.ok) {
        return res.status(502).json({
          ok: false,
          error: `公式ページの取得に失敗しました（HTTP ${htmlResp.status}）。`,
        });
      }

      const htmlText = await htmlResp.text();

      const foundUrls = [];
      const imgRegex = /(?:src|data-src|data-lazy-src)=["']([^"']+\.(?:jpg|jpeg|png|webp)(?:\?[^"']*)?)["']/gi;
      let m;
      while ((m = imgRegex.exec(htmlText)) !== null) {
        const rawSrc = m[1].trim();
        if (!rawSrc || /logo|icon|banner|sprite|avatar|btn|arrow|header|footer|sns/i.test(rawSrc)) continue;
        try {
          const absUrl = new URL(rawSrc, targetUrl).href;
          if (!foundUrls.includes(absUrl)) foundUrls.push(absUrl);
        } catch {
          // ignore invalid url
        }
      }

      const plainText = htmlText
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 12000);

      const prompt = `以下のボウリングボール公式ページ情報から、ボールのスペックを抽出し、純粋なJSONのみを返してください。
Markdownのコードブロック（\`\`\`json など）は使わないでください。

URL: ${targetUrl}
候補画像URL一覧: ${JSON.stringify(foundUrls.slice(0, 10))}
ページテキスト抜粋:
${plainText}

出力JSON形式:
{
  "name": "日本語または英語のボール名",
  "enName": "英語表記（あれば）",
  "maker": "MOTIV | STORM | ROTO GRIP | 900GLOBAL | BRUNSWICK | HAMMER | RADICAL | DV8 | EBONITE | TRACK | COLUMBIA 300 | PRO-am | NANODESU | SUNBRIDGE のいずれか",
  "type": "対称 | 非対称 | スペア のいずれか",
  "coverCategory": "ソリッド | ハイブリッド | パール | ウレタン | ポリ のいずれか",
  "surface": "表面仕上げ（例: 4000番 / 箱出し / ポリッシュ）",
  "rg": 2.48,
  "diff": 0.050,
  "weightSpecs": {
    "15P": { "rg": 2.48, "diff": 0.050, "coreStrength": 8.0, "backendCut": 8.0 },
    "14P": { "rg": 2.51, "diff": 0.045, "coreStrength": 7.6, "backendCut": 8.2 }
  },
  "imageUrl": "最もボール本体らしい候補画像URL（なければ空文字）",
  "imageUrls": ["候補画像URLの配列（最大4件）"],
  "sourceUrl": "${targetUrl}"
}`;

      const parsed = await callAiJson({ provider, apiKey, prompt });
      return res.status(200).json({
        ok: true,
        ball: {
          ...parsed,
          sourceUrl: targetUrl,
          imageUrl: parsed?.imageUrl || foundUrls[0] || "",
          imageUrls:
            Array.isArray(parsed?.imageUrls) && parsed.imageUrls.length
              ? parsed.imageUrls
              : foundUrls.slice(0, 4),
        },
      });
    }

    // 2. 公式サイトスペック照合モード
    if (mode === "verify_ball_specs") {
      const prompt = `ボウリングボール「${ballName}」（英名: ${enName || "不明"} / メーカー: ${maker || "不明"} / 選択ポンド: ${weight || "15P"}）について、メーカー公式公表スペックに基づき正確な値を整理し、純粋なJSONのみを返してください。Markdown記号は不要です。

出力JSON形式:
{
  "officialName": "正式名称",
  "enName": "英語表記",
  "maker": "MOTIV | STORM | ROTO GRIP | 900GLOBAL | BRUNSWICK | HAMMER | RADICAL | DV8 | EBONITE | TRACK | COLUMBIA 300 | PRO-am | NANODESU | SUNBRIDGE",
  "coreType": "対称 | 非対称 | スペア",
  "coverCategory": "ソリッド | ハイブリッド | パール | ウレタン | ポリ",
  "coverName": "カバーストック名",
  "coreName": "コア名称",
  "surface": "箱出し表面仕上げ",
  "rg15": 2.48,
  "diff15": 0.050,
  "mbDiff15": 0.015,
  "weightSpecs": {
    "16P": { "rg": 2.48, "diff": 0.048, "coreStrength": 8.5, "backendCut": 8.5 },
    "15P": { "rg": 2.48, "diff": 0.050, "coreStrength": 8.5, "backendCut": 8.5 },
    "14P": { "rg": 2.51, "diff": 0.045, "coreStrength": 8.0, "backendCut": 8.7 },
    "13P": { "rg": 2.57, "diff": 0.036, "coreStrength": 7.2, "backendCut": 8.2 }
  },
  "note": "照合結果の簡潔な説明"
}`;

      const verified = await callAiJson({ provider, apiKey, prompt });
      return res.status(200).json({ ok: true, verified });
    }

    // 3. レーンコンディション画像分析モード
    if (mode === "lane_condition") {
      if (!imageBase64) {
        return res.status(400).json({ ok: false, error: "画像データがありません。" });
      }

      const prompt = `このボウリングのレーンコンディション（オイルチャート・オイルパターン表）画像を分析し、純粋なJSONのみを返してください。Markdown記号は不要です。
会場ヒント: ${venueName || "未指定"}

出力JSON形式:
{
  "patternName": "パターン名（不明なら空文字）",
  "lengthFt": "オイル長（例: 42ft や 44ft、不明なら空文字）",
  "oilVolumeMl": "オイル量目安（不明なら空文字）",
  "ratio": "内外比率（例: 3:1 や 4:1、不明なら空文字）",
  "difficulty": "ハウス | スポーツ | チャレンジ など",
  "summary": "オイル分布・摩擦・曲がり出しの特徴を1〜2文で要約",
  "recommendedLine": "おすすめの立ち位置・スパット・ブレイクポイントの目安",
  "recommendedCover": "相性の良いカバーストックタイプ（ソリッド / ハイブリッド / パール / ウレタン等）"
}`;

      const analysis = await callAiJson({
        provider,
        apiKey,
        prompt,
        imageBase64,
        mimeType,
      });
      return res.status(200).json({ ok: true, analysis });
    }

    // 4. スコア写真読取モード
    if (!imageBase64) {
      return res.status(400).json({ ok: false, error: "画像データがありません。" });
    }

    const prompt = `あなたはボウリングのスコアシート・スコアモニター読取アシスタントです。
画像から「各ゲームのスコア」「日付」「使用レーン」「センター/大会名のヒント」を読み取り、純粋なJSONのみを返してください。Markdownのコードブロック（\`\`\`json など）は使わないでください。

抽出ルール:
1. "date": シートやモニターに表示されている日付（"YYYY-MM-DD" または "MM/DD" 形式。読めない場合は ""）。
2. "lane": 表示されているレーン番号・ボックス番号（例: "11-12", "11-12L", "5番レーン", "Lane 7-8" など。読めない場合は ""）。
3. "venueHint": センター名・ボウリング場名・大会名の表記があれば文字列で（なければ ""）。
4. "scores": 1ゲーム目からの合計スコア配列（数値の配列。例: [215, 198, 224]）。
5. "games": 各ゲームの合計スコアやフレーム情報があれば配列で（なければ []）。

出力JSON形式:
{
  "date": "",
  "lane": "",
  "venueHint": "",
  "scores": [],
  "games": []
}`;

    const data = await callAiJson({
      provider,
      apiKey,
      prompt,
      imageBase64,
      mimeType,
    });

    return res.status(200).json({ ok: true, data });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || "サーバー処理中にエラーが発生しました。",
    });
  }
}

async function callAiJson({ provider, apiKey, prompt, imageBase64 = "", mimeType = "image/jpeg" }) {
  if (provider === "chatgpt") {
    const content = [];
    if (imageBase64) {
      content.push({
        type: "image_url",
        image_url: { url: `data:${mimeType};base64,${imageBase64}` },
      });
    }
    content.push({ type: "text", text: prompt });

    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(30000),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.1,
        messages: [{ role: "user", content }],
      }),
    });

    const json = await resp.json();
    if (!resp.ok) {
      throw new Error(json?.error?.message || `OpenAI APIエラー (${resp.status})`);
    }
    const rawText = json?.choices?.[0]?.message?.content || "";
    return extractJsonObject(rawText);
  }

  const parts = [];
  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: imageBase64,
      },
    });
  }
  parts.push({ text: prompt });

  const modelName = "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  const resp = await fetch(endpoint, {
    method: "POST",
    signal: AbortSignal.timeout(30000),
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
  if (!resp.ok) {
    throw new Error(json?.error?.message || `Gemini APIエラー (${resp.status})`);
  }

  const rawText =
    json?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  return extractJsonObject(rawText);
}

function extractJsonObject(rawText) {
  const cleaned = String(rawText || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("AI応答をJSONとして解析できませんでした。");
  }
}
// parse-ball.js 例: 抽出したテキストをAIに渡す前提の整形・検証ヘルパー
export function buildBallPrompt(url, extractedText) {
  return `
以下のボウリングボール情報からスペックを抽出してください。
ページ内に明記されていない数値は推測せず必ず null にしてください。

URL: ${url}

--- 抽出テキスト ---
${extractedText.slice(0, 12000)}
`.trim();
}

export function normalizeBallSpecs(raw) {
  const toNum = (v) => {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(String(v).replace(/[^\d.-]/g, ""));
    return Number.isFinite(n) ? n : null;
  };

  return {
    name: raw.name ?? null,
    brand: raw.brand ?? null,
    coreType: raw.coreType ?? null, // Symmetrical / Asymmetrical
    coverstock: raw.coverstock ?? null,
    rg: toNum(raw.rg),
    diff: toNum(raw.diff),
    psaDiff: toNum(raw.psaDiff),
    finish: raw.finish ?? null,
  };
}