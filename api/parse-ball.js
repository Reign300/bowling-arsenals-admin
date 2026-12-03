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
        error: "APIキーが設定されていません（設定画面からAPIキーを入力してください）。",
      });
    }

    // 1. 公式ページURL取得モード
    if (mode === "official_url") {
      if (!url || !/^https?:\/\//i.test(String(url).trim())) {
        return res.status(400).json({ ok: false, error: "有効なURLを入力してください。" });
      }

      const targetUrl = String(url).trim();
      const { plainText, foundUrls } = await fetchPageDetails(targetUrl);

      const prompt = `あなたはボウリングボールのスペックデータ抽出アシスタントです。
以下の公式ページURLと抽出テキスト（および必要に応じてWeb検索）から、記載されている**実在の数値のみ**を正確に抽出してください。
ページ内に記載がない数値を適当に捏造（推測）してはいけません。

対象URL: ${targetUrl}
候補画像URL一覧: ${JSON.stringify(foundUrls.slice(0, 12))}
ページ抽出テキスト:
${plainText}

出力JSON形式（純粋なJSONのみ、Markdown記号なし）:
{
  "name": "日本語の正式ボール名",
  "enName": "英語表記（あれば）",
  "maker": "MOTIV | STORM | ROTO GRIP | 900GLOBAL | BRUNSWICK | HAMMER | RADICAL | DV8 | EBONITE | TRACK | COLUMBIA 300 | PRO-am | NANODESU | SUNBRIDGE のいずれか",
  "type": "対称 | 非対称 | スペア のいずれか",
  "coverCategory": "ソリッド | ハイブリッド | パール | ウレタン | ポリ のいずれか",
  "coverName": "カバーストック名（例: Propulsion MXV Pearl）",
  "coreName": "コア名称（例: Overload Asymmetric）",
  "surface": "表面仕上げ（例: 4000番 / 3000番 / ポリッシュ）",
  "rg": 15ポンドのRG値（数値。例: 2.48）,
  "diff": 15ポンドのDiff値（数値。例: 0.050）,
  "mbDiff": 15ポンドのMB(マスバイアス)値（非対称のみ数値、対称は0）,
  "weightSpecs": {
    "16P": { "rg": 2.48, "diff": 0.048 },
    "15P": { "rg": 2.48, "diff": 0.050 },
    "14P": { "rg": 2.51, "diff": 0.045 },
    "13P": { "rg": 2.57, "diff": 0.036 },
    "12P": { "rg": 2.64, "diff": 0.027 }
  },
  "imageUrl": "最もボール本体らしい候補画像URL（なければ空文字）",
  "imageUrls": ["候補画像URLの配列（最大4件）"],
  "sourceUrl": "${targetUrl}"
}
※ weightSpecs はページ内の表にあるポンド（12P〜16P等）の正確なRG・Diffを入れてください。`;

      const parsed = await callAiJson({
        provider,
        apiKey,
        prompt,
        useSearch: true,
      });

      const safeRg = Number(parsed?.rg) || Number(parsed?.weightSpecs?.["15P"]?.rg) || 2.5;
      const safeDiff = Number(parsed?.diff) || Number(parsed?.weightSpecs?.["15P"]?.diff) || 0.045;

      return res.status(200).json({
        ok: true,
        ball: {
          ...parsed,
          rg: safeRg,
          diff: safeDiff,
          mbDiff: Number(parsed?.mbDiff) || 0,
          sourceUrl: targetUrl,
          imageUrl: parsed?.imageUrl || foundUrls[0] || "",
          imageUrls:
            Array.isArray(parsed?.imageUrls) && parsed.imageUrls.length
              ? parsed.imageUrls
              : foundUrls.slice(0, 4),
        },
      });
    }

    // 2. 公式サイトスペック照合モード（URL指定＋Web検索対応）
    if (mode === "verify_ball_specs") {
      let pageContext = "";
      if (url && /^https?:\/\//i.test(String(url).trim())) {
        try {
          const fetched = await fetchPageDetails(String(url).trim());
          pageContext = `\n指定された公式ページ(${url})の抽出データ:\n${fetched.plainText}\n`;
        } catch {
          pageContext = `\n指定された公式URL: ${url}（ページ取得不可のためWeb検索で公式スペックを確認すること）\n`;
        }
      }

      const prompt = `あなたはボウリングボールの公式カタログデータ照合アシスタントです。
以下のボールについて、**必ずWeb検索（および公式ページ情報）で実際のメーカー公表スペック表を確認し**、正確な数値だけをJSONで返してください。記憶だけで適当な数値を出力しないでください。

検索対象ボール名: ${ballName}
英語名: ${enName || "不明"}
メーカー: ${maker || "不明"}
選択ポンド: ${weight || "15P"}
${pageContext}

出力JSON形式（純粋なJSONのみ、Markdown記号なし）:
{
  "officialName": "日本語の正式名称",
  "enName": "英語表記",
  "maker": "MOTIV | STORM | ROTO GRIP | 900GLOBAL | BRUNSWICK | HAMMER | RADICAL | DV8 | EBONITE | TRACK | COLUMBIA 300 | PRO-am | NANODESU | SUNBRIDGE",
  "coreType": "対称 | 非対称 | スペア",
  "coverCategory": "ソリッド | ハイブリッド | パール | ウレタン | ポリ",
  "coverName": "正式カバーストック名",
  "coreName": "正式コア名称",
  "surface": "箱出し表面仕上げ（例: 4000 Grit LSS / 3000番アブラロン 等）",
  "rg15": 15Pの正確なRG値（数値）,
  "diff15": 15Pの正確なDiff値（数値）,
  "mbDiff15": 15Pの正確なMB(マスバイアス)値（対称は0）,
  "weightSpecs": {
    "16P": { "rg": 2.48, "diff": 0.048 },
    "15P": { "rg": 2.48, "diff": 0.050 },
    "14P": { "rg": 2.51, "diff": 0.045 },
    "13P": { "rg": 2.57, "diff": 0.036 },
    "12P": { "rg": 2.64, "diff": 0.027 }
  },
  "note": "照合した出典（ABS公式 / HI-SP公式 / サンブリッジ公式 / MOTIV公式など）と主要スペックの要約"
}`;

      const verified = await callAiJson({
        provider,
        apiKey,
        prompt,
        useSearch: true,
      });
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

async function fetchPageDetails(targetUrl) {
  const htmlResp = await fetch(targetUrl, {
    signal: AbortSignal.timeout(12000),
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "ja,en-US;q=0.9,en;q=0.8",
    },
  });

  if (!htmlResp.ok) {
    throw new Error(`公式ページの取得に失敗しました（HTTP ${htmlResp.status}）。`);
  }

  const htmlText = await htmlResp.text();

  const foundUrls = [];
  const imgRegex = /(?:src|data-src|data-lazy-src|content)=["']([^"']+\.(?:jpg|jpeg|png|webp)(?:\?[^"']*)?)["']/gi;
  let m;
  while ((m = imgRegex.exec(htmlText)) !== null) {
    const rawSrc = m[1].trim();
    if (!rawSrc || /logo|icon|banner|sprite|avatar|btn|arrow|header|footer|sns|spacer/i.test(rawSrc)) continue;
    try {
      const absUrl = new URL(rawSrc, targetUrl).href;
      if (!foundUrls.includes(absUrl)) foundUrls.push(absUrl);
    } catch {
      // ignore
    }
  }

  const titleMatch = htmlText.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const titleText = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";

  const tableBlocks = [];
  const tableRegex = /<(?:table|dl)[^>]*>[\s\S]*?<\/(?:table|dl)>/gi;
  let tm;
  while ((tm = tableRegex.exec(htmlText)) !== null) {
    const cleanedTable = tm[0]
      .replace(/<[^>]+>/g, " ")
      .replace(/ /gi, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (cleanedTable.length > 10) tableBlocks.push(cleanedTable);
  }

  const bodyOnly = htmlText
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/ /gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const combined = [
    titleText ? `タイトル: ${titleText}` : "",
    tableBlocks.length ? `スペック表・一覧データ:\n${tableBlocks.join("\n").slice(0, 8000)}` : "",
    `本文テキスト:\n${bodyOnly.slice(0, 12000)}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return { plainText: combined, foundUrls };
}

async function callAiJson({
  provider,
  apiKey,
  prompt,
  imageBase64 = "",
  mimeType = "image/jpeg",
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

  const candidateModels = ["gemini-3.8-flash", "gemini-3.5-flash"];
  let lastError = null;

  for (const modelName of candidateModels) {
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
      signal: AbortSignal.timeout(30000),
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