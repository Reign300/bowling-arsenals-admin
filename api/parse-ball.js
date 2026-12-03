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
      return res.status(400).json({
        ok: false,
        error: "APIキーが未設定です。設定画面からAPIキーを入力してください。",
      });
    }

    // 1. 公式ページURL取得モード（記載事実のみ抽出・推測禁止）
    if (mode === "official_url") {
      const targetUrl = String(url || "").trim();
      if (!/^https?:\/\//i.test(targetUrl)) {
        return res.status(400).json({ ok: false, error: "https:// から始まる有効なURLを入力してください。" });
      }

      const { specExtract, foundUrls } = await fetchOfficialSpecText(targetUrl);

      const prompt = `あなたはボウリングボールの公式スペック抽出機です。
以下の「公式ページから抽出した実テキスト」に明記されている事実だけをJSONで返してください。
【厳守】
- テキストに書かれていない数値や名前を推測・創作・補完することは絶対禁止です。
- 記載が見当たらない項目は必ず null または空文字 "" にしてください。

対象URL: ${targetUrl}
抽出テキスト:
${specExtract}

出力JSON形式（純粋なJSONのみ）:
{
  "name": "ページに記載された正式ボール名（不明なら空文字）",
  "enName": "英語表記（記載があれば。なければ空文字）",
  "maker": "MOTIV | STORM | ROTO GRIP | 900GLOBAL | BRUNSWICK | HAMMER | RADICAL | DV8 | EBONITE | TRACK | COLUMBIA 300 | PRO-am | NANODESU | SUNBRIDGE のいずれか",
  "type": "対称 | 非対称 | スペア のいずれか（記載がなければ空文字）",
  "coverCategory": "ソリッド | ハイブリッド | パール | ウレタン | ポリ のいずれか（記載がなければ空文字）",
  "coverName": "記載されたカバーストック名（なければ空文字）",
  "coreName": "記載されたコア名（なければ空文字）",
  "surface": "記載された表面仕上げ（なければ空文字）",
  "rg": 15ポンドのRG値（記載があれば数値、なければ null）,
  "diff": 15ポンドのDiff値（記載があれば数値、なければ null）,
  "mbDiff": 15ポンドのMB値（記載があれば数値、なければ null）,
  "weightSpecs": {
    "16P": { "rg": null, "diff": null },
    "15P": { "rg": null, "diff": null },
    "14P": { "rg": null, "diff": null },
    "13P": { "rg": null, "diff": null },
    "12P": { "rg": null, "diff": null }
  },
  "imageUrl": "${foundUrls[0] || ""}",
  "imageUrls": ${JSON.stringify(foundUrls.slice(0, 4))},
  "sourceUrl": "${targetUrl}"
}`;

      const parsed = await callGeminiModel({
        provider,
        apiKey,
        prompt,
        models: ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
        useSearch: false,
      });

      const rg15 = Number(parsed?.rg) || Number(parsed?.weightSpecs?.["15P"]?.rg) || null;
      const diff15 = Number(parsed?.diff) || Number(parsed?.weightSpecs?.["15P"]?.diff) || null;

      if (!parsed?.name && !rg15 && !diff15) {
        return res.status(422).json({
          ok: false,
          error: "このURLのHTMLからスペック表を読み取れませんでした。URLが正しいか確認してください。",
        });
      }

      return res.status(200).json({
        ok: true,
        ball: {
          ...parsed,
          rg: rg15,
          diff: diff15,
          mbDiff: parsed?.mbDiff !== null && parsed?.mbDiff !== undefined ? Number(parsed.mbDiff) : null,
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
      const targetUrl = String(url || "").trim();
      let pageContext = "";
      let hasPageText = false;

      if (/^https?:\/\//i.test(targetUrl)) {
        try {
          const fetched = await fetchOfficialSpecText(targetUrl);
          if (fetched.specExtract.length > 40) {
            pageContext = `【登録された公式ページの抽出テキスト（最優先）】\nURL: ${targetUrl}\n${fetched.specExtract}\n`;
            hasPageText = true;
          }
        } catch {
          pageContext = `指定URL(${targetUrl})の取得に失敗したためWeb検索で確認してください。\n`;
        }
      }

      const prompt = `あなたはボウリングボールの公式カタログ照合アシスタントです。
以下のボールについて、公式ページの記載またはWeb検索結果から確認できた正確な数値のみをJSONで返してください。
確認できない項目は推測せず null または空文字 "" にしてください。

対象ボール名: ${ballName}
英語名: ${enName || ""}
メーカー: ${maker || ""}
選択ポンド: ${weight || "15P"}
${pageContext}

出力JSON形式（純粋なJSONのみ）:
{
  "officialName": "正式名称（不明なら空文字）",
  "enName": "英語表記（不明なら空文字）",
  "maker": "メーカー名",
  "coreType": "対称 | 非対称 | スペア（不明なら空文字）",
  "coverCategory": "ソリッド | ハイブリッド | パール | ウレタン | ポリ（不明なら空文字）",
  "coverName": "正式カバーストック名（不明なら空文字）",
  "coreName": "正式コア名（不明なら空文字）",
  "surface": "箱出し表面仕上げ（不明なら空文字）",
  "rg15": 15PのRG値（確認できなければ null）,
  "diff15": 15PのDiff値（確認できなければ null）,
  "mbDiff15": 15PのMB値（確認できなければ null）,
  "weightSpecs": {
    "16P": { "rg": null, "diff": null },
    "15P": { "rg": null, "diff": null },
    "14P": { "rg": null, "diff": null },
    "13P": { "rg": null, "diff": null },
    "12P": { "rg": null, "diff": null }
  },
  "note": "照合した出典と確認結果の簡潔な説明"
}`;

      const verified = await callGeminiModel({
        provider,
        apiKey,
        prompt,
        models: ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
        useSearch: !hasPageText,
      });
      return res.status(200).json({ ok: true, verified });
    }

    // 3. レーンコンディション画像分析モード（高速モデル優先）
    if (mode === "lane_condition") {
      if (!imageBase64) {
        return res.status(400).json({ ok: false, error: "画像データがありません。" });
      }

      const prompt = `このボウリングのレーンコンディション（オイルチャート）画像から読み取れる事実のみをJSONで返してください。読めない項目は空文字 "" にしてください。
会場ヒント: ${venueName || ""}

出力JSON形式（純粋なJSONのみ）:
{
  "patternName": "記載されたパターン名",
  "lengthFt": "オイル長（例: 42ft）",
  "oilVolumeMl": "総オイル量（例: 24.5mL）",
  "ratio": "内外比率（例: 3.5:1）",
  "difficulty": "ハウス | スポーツ | チャレンジ",
  "summary": "オイル分布と曲がり方の特徴を1文で簡潔に要約",
  "recommendedLine": "狙い目の立ち位置・スパット・フッキング目安",
  "recommendedCover": "相性の良いカバータイプ"
}`;

      const analysis = await callGeminiModel({
        provider,
        apiKey,
        prompt,
        imageBase64,
        mimeType,
        models: ["gemini-3.5-flash-lite", "gemini-3.8-flash"],
        useSearch: false,
      });
      return res.status(200).json({ ok: true, analysis });
    }

    // 4. スコア写真読取モード（超高速モデル優先）
    if (!imageBase64) {
      return res.status(400).json({ ok: false, error: "画像データがありません。" });
    }

    const prompt = `ボウリングのスコア画面/シート画像から、各ゲームの合計スコア・日付・レーン番号を読み取りJSONのみを返してください。読めない項目は空文字または空配列にしてください。

出力JSON形式（純粋なJSONのみ）:
{
  "date": "YYYY-MM-DD または MM/DD（なければ空文字）",
  "lane": "レーン番号（例: 11-12L、なければ空文字）",
  "venueHint": "センター名・大会名（なければ空文字）",
  "scores": [205, 198]
}`;

    const data = await callGeminiModel({
      provider,
      apiKey,
      prompt,
      imageBase64,
      mimeType,
      models: ["gemini-3.5-flash-lite", "gemini-3.8-flash"],
      useSearch: false,
    });

    return res.status(200).json({ ok: true, data });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || "AI解析中にエラーが発生しました。",
    });
  }
}

async function fetchOfficialSpecText(targetUrl) {
  const htmlResp = await fetch(targetUrl, {
    signal: AbortSignal.timeout(7000),
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml",
      "Accept-Language": "ja,en-US;q=0.9,en;q=0.8",
    },
  });

  if (!htmlResp.ok) {
    throw new Error(`公式ページの取得に失敗しました（HTTP ${htmlResp.status}）。URLをご確認ください。`);
  }

  const htmlText = await htmlResp.text();

  const foundUrls = [];
  const imgRegex = /(?:src|data-src|content)=["']([^"']+\.(?:jpg|jpeg|png|webp)(?:\?[^"']*)?)["']/gi;
  let m;
  while ((m = imgRegex.exec(htmlText)) !== null) {
    const rawSrc = m[1].trim();
    if (!rawSrc || /logo|icon|banner|sprite|avatar|btn|arrow|header|footer|sns|spacer|thumb/i.test(rawSrc)) continue;
    try {
      const absUrl = new URL(rawSrc, targetUrl).href;
      if (!foundUrls.includes(absUrl)) foundUrls.push(absUrl);
    } catch {
      // ignore
    }
  }

  const titleMatch = htmlText.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const titleText = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";

  const h1Match = htmlText.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Text = h1Match ? h1Match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "";

  const tableBlocks = [];
  const blockRegex = /<(?:table|dl)[^>]*>[\s\S]*?<\/(?:table|dl)>/gi;
  let bm;
  while ((bm = blockRegex.exec(htmlText)) !== null) {
    const clean = bm[0]
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (/RG|Diff|カバー|コア|表面|ポンド|15P|15lb|比重/i.test(clean)) {
      tableBlocks.push(clean);
    }
  }

  const bodyPlain = htmlText
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const specIdx = bodyPlain.search(/(?:カバーストック|Coverstock|RG|ディファレンシャル|Diff|コア形状|Core)/i);
  const focusedBody =
    specIdx >= 0
      ? bodyPlain.slice(Math.max(0, specIdx - 200), specIdx + 2800)
      : bodyPlain.slice(0, 2500);

  const specExtract = [
    titleText ? `ページタイトル: ${titleText}` : "",
    h1Text ? `見出し: ${h1Text}` : "",
    tableBlocks.length ? `スペック表:\n${tableBlocks.join("\n").slice(0, 3500)}` : "",
    `スペック周辺本文:\n${focusedBody}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return { specExtract, foundUrls };
}

async function callGeminiModel({
  provider,
  apiKey,
  prompt,
  imageBase64 = "",
  mimeType = "image/jpeg",
  models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"],
  useSearch = false,
}) {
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
      signal: AbortSignal.timeout(15000),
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
    return extractJsonObject(json?.choices?.[0]?.message?.content || "");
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

  let lastError = null;

  for (const modelName of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
    const requestBody = {
      contents: [{ role: "user", parts }],
      generationConfig: {
        temperature: 0.1,
        ...(useSearch ? {} : { responseMimeType: "application/json" }),
      },
      ...(useSearch ? { tools: [{ google_search: {} }] } : {}),
    };

    const resp = await fetch(endpoint, {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    const json = await resp.json();
    if (resp.ok) {
      const rawText =
        json?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      return extractJsonObject(rawText);
    }

    lastError = new Error(json?.error?.message || `Gemini APIエラー (${resp.status})`);
    if (resp.status !== 404) {
      throw lastError;
    }
  }

  throw lastError || new Error("Gemini APIの呼び出しに失敗しました。");
}

function extractJsonObject(rawText) {
  const cleaned = String(rawText || "")
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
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