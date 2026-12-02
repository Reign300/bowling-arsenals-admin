export const config = {
  maxDuration: 30,
};

const ALLOWED_HOSTS = [
  "absbowling.co.jp",
  "www.absbowling.co.jp",
  "hi-sp.co.jp",
  "www.hi-sp.co.jp",
  "sunbridge-group.com",
  "www.sunbridge-group.com",
  "motivbowling.com",
  "www.motivbowling.com",
  "stormbowling.com",
  "www.stormbowling.com",
  "brunswickbowling.com",
  "www.brunswickbowling.com",
  "hammerbowling.com",
  "www.hammerbowling.com",
  "900global.com",
  "www.900global.com",
];

function isAllowedOfficialUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (!["http:", "https:"].includes(parsed.protocol)) return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

function decodeHtmlEntities(str = "") {
  return str
    .replace(/ /gi, " ")
    .replace(/&/gi, "&")
    .replace(/"/gi, '"')
    .replace(/'/gi, "'")
    .replace(/</gi, "<")
    .replace(/>/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html = "") {
  return decodeHtmlEntities(html.replace(/<[^>]*>/g, " "));
}

function resolveAbsoluteUrl(baseUrl, candidate) {
  try {
    return new URL(candidate, baseUrl).href;
  } catch {
    return "";
  }
}

function extractBallFromOfficialHtml(html, pageUrl) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const ogTitleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);

  let rawName =
    (h1Match && stripTags(h1Match[1])) ||
    (ogTitleMatch && decodeHtmlEntities(ogTitleMatch[1])) ||
    (titleMatch && stripTags(titleMatch[1])) ||
    "";
  rawName = rawName.split("|")[0].split("–")[0].split("—")[0].trim();

  const imageSet = new Set();
  const ogImgMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
  if (ogImgMatch?.[1]) {
    const abs = resolveAbsoluteUrl(pageUrl, ogImgMatch[1]);
    if (abs) imageSet.add(abs);
  }

  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let m;
  while ((m = imgRegex.exec(html)) !== null) {
    const src = m[1];
    if (!src || /logo|icon|banner|btn|button|arrow|spacer|spinner|svg|gif/i.test(src)) continue;
    const abs = resolveAbsoluteUrl(pageUrl, src);
    if (abs && /\.(jpg|jpeg|png|webp)(\?|$)/i.test(abs)) {
      imageSet.add(abs);
    }
  }
  const imageUrls = Array.from(imageSet).slice(0, 10);

  const plainText = stripTags(html);
  const rgMatches = Array.from(plainText.matchAll(/\b(2\.[4-7]\d)\b/g)).map((x) => Number(x[1]));
  const diffMatches = Array.from(plainText.matchAll(/\b(0\.0[0-6]\d)\b/g)).map((x) => Number(x[1]));

  const weightSpecs = {};
  const trRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let trMatch;
  while ((trMatch = trRegex.exec(html)) !== null) {
    const rowText = stripTags(trMatch[1]);
    const wMatch = rowText.match(/\b(1[2-6])\s*(?:P|LB|ポンド)\b/i);
    if (wMatch) {
      const wKey = `${wMatch[1]}P`;
      const rM = rowText.match(/\b(2\.[4-7]\d)\b/);
      const dM = rowText.match(/\b(0\.0[0-6]\d)\b/);
      if (rM || dM) {
        weightSpecs[wKey] = {
          rg: rM ? Number(rM[1]) : 2.5,
          diff: dM ? Number(dM[1]) : 0.045,
        };
      }
    }
  }

  const defaultRg = weightSpecs["15P"]?.rg || rgMatches[0] || 2.5;
  const defaultDiff = weightSpecs["15P"]?.diff || diffMatches[0] || 0.045;

  let type = "対称";
  if (/非対称|Asymmetric/i.test(plainText)) type = "非対称";
  else if (/スペア|Spare|Polyester|ポリエステル/i.test(plainText)) type = "スペア";

  let coverCategory = "ハイブリッド";
  if (/ウレタン|Urethane/i.test(plainText)) coverCategory = "ウレタン";
  else if (/ポリ|Polyester/i.test(plainText)) coverCategory = "ポリ";
  else if (/ハイブリッド|Hybrid/i.test(plainText)) coverCategory = "ハイブリッド";
  else if (/パール|Pearl/i.test(plainText)) coverCategory = "パール";
  else if (/ソリッド|Solid/i.test(plainText)) coverCategory = "ソリッド";

  const surfaceMatch = plainText.match(/(\d{3,4}\s*(?:番|Grit|LSP|アブラロン|ポリッシュ)|ポリッシュ|リアクタグロス|箱出し)/i);
  const surface = surfaceMatch ? surfaceMatch[1].replace(/\s+/g, "") : "箱出し";

  const host = new URL(pageUrl).hostname.toLowerCase();
  let distributor = "ABS系";
  let maker = "MOTIV";
  if (host.includes("hi-sp") || host.includes("storm")) {
    distributor = "ハイスポーツ系";
    maker = /ROTO|ロト/i.test(plainText) ? "ROTO GRIP" : "STORM";
  } else if (host.includes("sunbridge") || host.includes("brunswick") || host.includes("hammer")) {
    distributor = "サンブリッジ系";
    maker = /HAMMER|ハンマー/i.test(plainText) ? "HAMMER" : "BRUNSWICK";
  } else {
    if (/900GLOBAL|ハニーバジャー/i.test(plainText)) maker = "900GLOBAL";
    else if (/NANODESU|ナノデス/i.test(plainText)) maker = "NANODESU";
    else if (/PRO-AM|エリートパフォーマー/i.test(plainText)) maker = "PRO-am";
  }

  return {
    name: rawName || "名称未取得ボール",
    enName: "",
    maker,
    distributor,
    type,
    coverCategory,
    surface,
    rg: defaultRg,
    diff: defaultDiff,
    weightSpecs: Object.keys(weightSpecs).length > 0 ? weightSpecs : undefined,
    imageUrl: imageUrls[0] || "",
    imageUrls,
    sourceUrl: pageUrl,
  };
}

function normalizeScorePayload(rawData = {}) {
  const gamesInput = Array.isArray(rawData.games) ? rawData.games : [];
  const rawScores = Array.isArray(rawData.scores) ? rawData.scores : [];
  const count = Math.max(gamesInput.length, rawScores.length, 1);

  const normalizedGames = [];
  for (let i = 0; i < count; i++) {
    const g = gamesInput[i] || {};
    const frames = Array.from({ length: 10 }, (_, fIdx) => {
      const fObj = Array.isArray(g.frames) ? g.frames[fIdx] || {} : {};
      const b1 = fObj.b1 !== undefined && fObj.b1 !== null ? String(fObj.b1) : "";
      const b2 = fObj.b2 !== undefined && fObj.b2 !== null ? String(fObj.b2) : "";
      const fScore =
        fObj.score !== undefined && fObj.score !== null && fObj.score !== ""
          ? String(fObj.score)
          : "";
      return { b1, b2, fScore };
    });

    const standingPins = Array.from({ length: 10 }, (_, fIdx) => {
      const srcPins = Array.isArray(g.standingPins)
        ? g.standingPins[fIdx]
        : Array.isArray(g.pinFrames)
        ? g.pinFrames[fIdx]?.standing
        : [];
      if (!Array.isArray(srcPins)) return [];
      return srcPins
        .map((p) => Number(p))
        .filter((p) => Number.isInteger(p) && p >= 1 && p <= 10);
    });

    const totalNum = Number(g.totalScore) || Number(rawScores[i]) || 0;

    if (totalNum > 0 || frames.some((f) => f.fScore || f.b1 || f.b2) || standingPins.some((p) => p.length > 0)) {
      normalizedGames.push({
        totalScore: totalNum > 0 ? String(totalNum) : "",
        frames,
        standingPins,
      });
    }
  }

  return {
    games: normalizedGames,
    scores: normalizedGames.map((g) => Number(g.totalScore) || 0).filter((n) => n > 0),
    venueHint: String(rawData.venueHint || ""),
  };
}

async function callAiModel({ provider, apiKey, prompt, imageBase64 = "", mimeType = "image/jpeg" }) {
  if (provider === "chatgpt") {
    const content = [{ type: "text", text: prompt }];
    if (imageBase64) {
      content.push({ type: "image_url", image_url: { url: `data:${mimeType};base64,${imageBase64}` } });
    }
    const oaRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content }],
        response_format: { type: "json_object" },
      }),
    });
    const oaJson = await oaRes.json();
    if (!oaRes.ok) {
      throw new Error(oaJson?.error?.message || `OpenAI API エラー (${oaRes.status})`);
    }
    const text = oaJson?.choices?.[0]?.message?.content || "{}";
    return { model: "gpt-4o-mini", parsed: JSON.parse(text) };
  }

  const parts = [{ text: prompt }];
  if (imageBase64) {
    parts.push({ inline_data: { mime_type: mimeType, data: imageBase64 } });
  }

  const gemRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );
  const gemJson = await gemRes.json();
  if (!gemRes.ok) {
    throw new Error(gemJson?.error?.message || `Gemini API エラー (${gemRes.status})`);
  }
  const rawText = gemJson?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  return { model: "gemini-3.5-flash-lite", parsed: JSON.parse(rawText) };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { mode, provider = "gemini", userApiKey = "" } = body;

    if (mode === "official_url") {
      const targetUrl = String(body.url || "").trim();
      if (!isAllowedOfficialUrl(targetUrl)) {
        return res.status(400).json({
          ok: false,
          error: "ABS・ハイスポーツ・サンブリッジ等の公式サイトURLを指定してください。",
        });
      }
      const pageRes = await fetch(targetUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; BowlingLockerBot/1.0)",
          Accept: "text/html,application/xhtml+xml",
        },
      });
      if (!pageRes.ok) {
        return res.status(502).json({ ok: false, error: `公式ページの取得に失敗しました (${pageRes.status})` });
      }
      const html = await pageRes.text();
      const ball = extractBallFromOfficialHtml(html, targetUrl);
      return res.status(200).json({ ok: true, ball });
    }

    const apiKey =
      (userApiKey && userApiKey.trim()) ||
      (provider === "chatgpt"
        ? process.env.OPENAI_API_KEY
        : process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY);

    if (!apiKey) {
      return res.status(400).json({
        ok: false,
        error: "APIキーが未設定です（環境変数 GEMINI_API_KEY または設定画面のAPIキーを確認してください）。",
      });
    }

    if (mode === "score_image") {
      const { imageBase64 = "", mimeType = "image/jpeg" } = body;
      const prompt = [
        "ボウリングのスコアシート・モニター写真を解析し、以下のJSON形式のみで返してください。",
        '各ゲームごとに "totalScore"（合計スコア数値）、"frames"（1〜10フレームの配列。各要素は {"b1":"","b2":"","score":""}。フレームごとの累計/確定スコアがあれば score に入れる）、',
        '"standingPins"（1〜10フレームの配列。画像に残りピン図や残ピン番号が明記されている場合のみ残っているピン番号[1..10]の配列を入れ、画像に残りピン表記が一切ない場合は [] 空配列にする。推測で埋めないこと）、',
        'さらに "venueHint"（写っていればセンター名）を返してください。',
        '出力例: {"venueHint":"コロナキャットボウル","games":[{"totalScore":214,"frames":[{"b1":"X","b2":"","score":"20"},{"b1":"9","b2":"/","score":"39"}],"standingPins":[[],[10],[]]}]}',
      ].join("");

      const { model, parsed } = await callAiModel({ provider, apiKey, prompt, imageBase64, mimeType });
      return res.status(200).json({ ok: true, model, data: normalizeScorePayload(parsed) });
    }

    if (mode === "lane_condition") {
      const { imageBase64 = "", mimeType = "image/jpeg", venueName = "" } = body;
      const prompt = [
        `ボウリングのレーンコンディション表（オイルパターンシート）画像を解析し、JSON形式のみで返してください。センター名ヒント: ${venueName}`,
        '必須キー: "patternName"（パターン名）, "lengthFt"（オイル長数値・文字列例 "44"）, "oilVolumeMl"（総オイル量例 "25.5"）, "ratio"（内外比例 "3.5:1"）, ',
        '"difficulty"（"ハウス" | "ミディアム" | "スポーツ/タフ" のいずれか）, ',
        '"summary"（オイル分布の特徴・外が早いか遅いか・キャリーダウン傾向を日本語2〜3文で具体的に要約）, ',
        '"recommendedLine"（右投げ基準の推奨立ち位置・スパット・フッキング目安）, ',
        '"recommendedCover"（推奨カバー・コア傾向例 "強めソリッド〜ハイブリッド非対称から入り、中盤はパール対称へ"）',
      ].join("");

      const { model, parsed } = await callAiModel({ provider, apiKey, prompt, imageBase64, mimeType });
      return res.status(200).json({
        ok: true,
        model,
        analysis: {
          patternName: String(parsed.patternName || ""),
          lengthFt: String(parsed.lengthFt || ""),
          oilVolumeMl: String(parsed.oilVolumeMl || ""),
          ratio: String(parsed.ratio || ""),
          difficulty: String(parsed.difficulty || ""),
          summary: String(parsed.summary || ""),
          recommendedLine: String(parsed.recommendedLine || ""),
          recommendedCover: String(parsed.recommendedCover || ""),
        },
      });
    }

    if (mode === "verify_ball_specs") {
      const { ballName = "", enName = "", maker = "", weight = "15P" } = body;
      const prompt = [
        `ボウリングボール「${ballName}」（英語名: ${enName}, メーカー: ${maker}）の公式カタログスペック（ABS・ハイスポーツ・サンブリッジ・MOTIV・STORM・BRUNSWICK等の公表値）と照合し、JSON形式のみで返してください。`,
        `対象ポンド: ${weight}。12P〜16Pのポンド別RG・Diffと15P基準値、コア種別、カバー系統、箱出し表面仕上げを正確に返してください。`,
        '必須キー: "officialName"（正式日本語名）, "enName"（英語正式名）, "maker"（メーカー名）, ',
        '"coreType"（"対称" | "非対称" | "スペア"）, "coverCategory"（"ソリッド" | "ハイブリッド" | "パール" | "ウレタン" | "ポリ"）, ',
        '"coverName"（カバーストック正式名）, "coreName"（コア正式名）, "surface"（箱出し表面仕上げ）, ',
        '"rg15"（15PのRG数値）, "diff15"（15PのDiff数値）, "mbDiff15"（非対称ならMB Diff数値、対称は0）, ',
        '"weightSpecs"（{"16P":{"rg":2.48,"diff":0.048},"15P":{"rg":2.48,"diff":0.050},"14P":{"rg":2.51,"diff":0.045},"13P":{"rg":2.57,"diff":0.036},"12P":{"rg":2.64,"diff":0.027}} の形式）, ',
        '"note"（公式スペックの補足・修正ポイント1文）',
      ].join("");

      const { model, parsed } = await callAiModel({ provider, apiKey, prompt });
      return res.status(200).json({
        ok: true,
        model,
        verified: {
          officialName: String(parsed.officialName || ballName),
          enName: String(parsed.enName || enName),
          maker: String(parsed.maker || maker),
          coreType: String(parsed.coreType || "対称"),
          coverCategory: String(parsed.coverCategory || "ハイブリッド"),
          coverName: String(parsed.coverName || ""),
          coreName: String(parsed.coreName || ""),
          surface: String(parsed.surface || "箱出し"),
          rg15: Number(parsed.rg15) || 2.5,
          diff15: Number(parsed.diff15) || 0.045,
          mbDiff15: Number(parsed.mbDiff15) || 0,
          weightSpecs: parsed.weightSpecs && typeof parsed.weightSpecs === "object" ? parsed.weightSpecs : undefined,
          note: String(parsed.note || "公式スペックと照合しました。"),
        },
      });
    }

    return res.status(400).json({ ok: false, error: "未対応のモードです。" });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || "サーバーエラー" });
  }
}