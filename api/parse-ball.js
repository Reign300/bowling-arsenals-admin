export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Vercelに GEMINI_API_KEY が設定されていません' });
  }

  const { inputText, mode } = req.body || {};

  // 国内3大代理店の正しい製品一覧URL
  const PRESET_URLS = {
    sync_abs: [
      'https://www.absbowling.co.jp/product-category/03motiv/',
      'https://www.absbowling.co.jp/product-category/ball/'
    ],
    sync_hisp: [
      'https://hi-sp.co.jp/product-category/ball/'
    ],
    sync_sunbridge: [
      'https://www.sunbridge-group.com/product/product_cat/ball/new-balls/',
      'https://www.sunbridge-group.com/product/product_cat/ball/'
    ]
  };

  const targetUrls = PRESET_URLS[mode] || (inputText?.trim() ? [inputText.trim()] : []);

  if (targetUrls.length === 0) {
    return res.status(400).json({ error: 'URLまたはボール名を入力してください' });
  }

  try {
    let combinedContent = '';
    let isNameOnlySearch = false;

    for (const target of targetUrls) {
      if (/^https?:\/\//i.test(target)) {
        try {
          const pageRes = await fetch(target, {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
              'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8'
            }
          });
          if (pageRes.ok) {
            const html = await pageRes.text();
            // ヘッダー・ナビゲーション・フッターを除外して本文の製品リストを優先抽出
            const mainMatch = html.match(/<main[\s\S]*?<\/main>/i) || html.match(/<body[\s\S]*?<\/body>/i);
            const targetHtml = mainMatch ? mainMatch[0] : html;
            const cleaned = targetHtml
              .replace(/<header[\s\S]*?<\/header>/gi, ' ')
              .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
              .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
              .replace(/<script[\s\S]*?<\/script>/gi, ' ')
              .replace(/<style[\s\S]*?<\/style>/gi, ' ')
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 22000);
            combinedContent += `\n--- SOURCE: ${target} ---\n${cleaned}`;
          }
        } catch (e) {
          console.error('Fetch error:', target, e);
        }
      } else {
        isNameOnlySearch = true;
        combinedContent += `\n${target}`;
      }
    }

    if (!combinedContent.trim()) {
      throw new Error('サイトからデータを取得できませんでした。時間をおくかボール名を直接入力してください。');
    }

    const prompt = isNameOnlySearch
      ? `
あなたは世界中の全ボウリングメーカー（MOTIV, STORM, ROTO GRIP, 900GLOBAL, BRUNSWICK, DV8, RADICAL, HAMMER, EBONITE, TRACK, COLUMBIA 300, ABS 等）に精通したスペック解析エキスパートです。
以下の入力（ボール名またはスペック文）に該当するボウリングボールの正確なスペックを特定し、必ず指定のJSON形式のみで返してください。複数書かれている場合はすべて返してください。

【出力JSONスキーマ】
{
  "balls": [
    {
      "name": "日本のボウリング市場で使われる正式なカタカナ表記（例: ハニーバジャー・ダークアウト）",
      "brand": "メーカー名（必ず大文字英語: MOTIV, STORM, ROTO GRIP, 900GLOBAL, BRUNSWICK, DV8, RADICAL, HAMMER, EBONITE, TRACK, COLUMBIA, ABS のいずれか）",
      "type": "次のいずれか1つ: 非対称S, 非対称HB, 非対称P, 対称S, 対称HB, 対称P, 対称MCP, スペア",
      "core": "コア名と対称/非対称（例: Grapnel 2.0 Asymmetric (非対称)）",
      "cover": "カバーストック名（例: S70 Solid Reactive）",
      "rgDiff": "15PのRGとΔRG（例: RG 2.540 / ΔRG 0.048）",
      "defaultFinish": "箱出し表面仕上げ（例: 2000 Grit Abralon, リアクタグロス 等）",
      "x": 数値(10〜92: 手前のスキッド・走り。10が最も手前から噛み、92が最も走る),
      "y": 数値(10〜95: オイル耐性・曲がりの強さ。95が超ヘビーオイル用、10がスペア用),
      "color": "ボールのイメージに合う16進数カラーコード"
    }
  ]
}

【入力内容】
${combinedContent.slice(0, 10000)}
`
      : `
あなたはボウリングボールのスペック解析エキスパートです。
以下の日本のボウリング代理店（ABS・ハイスポーツ・サンブリッジ）のWebページ本文から、掲載されているボウリングボールのモデル名を**最大30球まですべて**抽出し、それぞれのコア・カバー・RG・ΔRG・表面仕上げ・2Dマップ座標を補完してJSON形式のみで返してください。
※英語表記のみのボール名も、日本の市場で使われる自然なカタカナ表記（例: オリオン・ネビュラ、ラプター・パシュート）に変換してください。
※メニュー項目や「アーカイブ」「並び替え」などの不要な単語は絶対にボール名に含めないでください。

【出力JSONスキーマ】
{
  "balls": [
    {
      "name": "カタカナのボール名（例: オリオン・ネビュラ）",
      "brand": "メーカー名（必ず大文字英語: MOTIV, STORM, ROTO GRIP, 900GLOBAL, BRUNSWICK, DV8, RADICAL, HAMMER, EBONITE, TRACK, COLUMBIA, ABS のいずれか）",
      "type": "次のいずれか1つ: 非対称S, 非対称HB, 非対称P, 対称S, 対称HB, 対称P, 対称MCP, スペア",
      "core": "コア名と対称/非対称",
      "cover": "カバーストック名",
      "rgDiff": "15PのRGとΔRG（例: RG 2.480 / ΔRG 0.050）",
      "defaultFinish": "表面仕上げ（例: 2000番, リアクタグロス, ポリッシュ 等）",
      "x": 数値(10〜92: 手前のスキッド・走り。10が最も手前から噛み、92が最も走る),
      "y": 数値(10〜95: オイル耐性・曲がりの強さ。95が超ヘビーオイル用、10がスペア用),
      "color": "ボールのイメージに合う16進数カラーコード"
    }
  ]
}

【解析対象テキスト】
${combinedContent.slice(0, 32000)}
`;

    // 混雑・エラー時に自動で別モデルへ切り替える
    const models = ['gemini-3.8-flash-lite', 'gemini-3.8-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
    let rawText = null;
    let lastError = '';

    for (const model of models) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.1
            }
          })
        }
      );

      if (geminiRes.ok) {
        const geminiData = await geminiRes.json();
        rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) break;
      } else {
        lastError = await geminiRes.text();
      }
    }

    if (!rawText) {
      throw new Error(`AI解析エラー: ${lastError.slice(0, 150)}`);
    }

    const parsed = JSON.parse(rawText);
    const extractedBalls = Array.isArray(parsed.balls)
      ? parsed.balls
      : parsed.ball
      ? [parsed.ball]
      : [];

    return res.status(200).json({ balls: extractedBalls });
  } catch (err) {
    return res.status(500).json({ error: err.message || '解析中にエラーが発生しました' });
  }
}