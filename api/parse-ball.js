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

    const totalNum =
      Number(g.totalScore) ||
      Number(rawScores[i]) ||
      0;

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

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { mode } = body;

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

    if (mode === "score_image") {
      const { provider = "gemini", userApiKey = "", imageBase64 = "", mimeType = "image/jpeg" } = body;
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

      const prompt = [
        "ボウリングのスコアシート・モニター写真を解析し、以下のJSON形式のみで返してください。",
        '各ゲームごとに "totalScore"（合計スコア数値）、"frames"（1〜10フレームの配列。各要素は {"b1":"","b2":"","score":""}。フレームごとの累計/確定スコアがあれば score に入れる）、',
        '"standingPins"（1〜10フレームの配列。画像に残りピン図や残ピン番号が明記されている場合のみ残っているピン番号[1..10]の配列を入れ、画像に残りピン表記が一切ない場合は [] 空配列にする。推測で埋めないこと）、',
        'さらに "venueHint"（写っていればセンター名）を返してください。',
        '出力例: {"venueHint":"コロナキャットボウル","games":[{"totalScore":214,"frames":[{"b1":"X","b2":"","score":"20"},{"b1":"9","b2":"/","score":"39"}],"standingPins":[[],[10],[]]}]}',
      ].join("");

      if (provider === "chatgpt") {
        const oaRes = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "user",
                content: [
                  { type: "text", text: prompt },
                  { type: "image_url", image_url: { url: `data:${mimeType};base64,${imageBase64}` } },
                ],
              },
            ],
            response_format: { type: "json_object" },
          }),
        });
        const oaJson = await oaRes.json();
        if (!oaRes.ok) {
          throw new Error(oaJson?.error?.message || `OpenAI API エラー (${oaRes.status})`);
        }
        const text = oaJson?.choices?.[0]?.message?.content || "{}";
        const parsed = JSON.parse(text);
        return res.status(200).json({ ok: true, model: "gpt-4o-mini", data: normalizeScorePayload(parsed) });
      }

      const gemRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  { inline_data: { mime_type: mimeType, data: imageBase64 } },
                ],
              },
            ],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      const gemJson = await gemRes.json();
      if (!gemRes.ok) {
        throw new Error(gemJson?.error?.message || `Gemini API エラー (${gemRes.status})`);
      }
      const rawText = gemJson?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      const parsed = JSON.parse(rawText);
      return res.status(200).json({ ok: true, model: "gemini-3.5-flash-lite", data: normalizeScorePayload(parsed) });
    }

    return res.status(400).json({ ok: false, error: "未対応のモードです。" });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || "サーバーエラー" });
  }
}