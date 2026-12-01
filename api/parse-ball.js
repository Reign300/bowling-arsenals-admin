export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Vercelに GEMINI_API_KEY が設定されていません' });
  }

  const { inputText, mode } = req.body || {};

  // ブランドごとに均等に最新モデルを取得するためのURL設計
  const PRESET_CONFIG = {
    sync_abs: {
      urls: [
        'https://www.absbowling.co.jp/product-category/02900global/',
        'https://www.absbowling.co.jp/product-category/01nanodesu/',
        'https://www.absbowling.co.jp/product-category/04columbia300/',
        'https://www.absbowling.co.jp/product-category/05pro-am/',
        'https://www.absbowling.co.jp/product-category/03motiv/'
      ],
      perUrlLimit: 4500,
      fallbackTopic: 'ABS（アメリカンボウリングサービス）が日本で販売している最新ボウリングボール（900GLOBAL, NANODESU, MOTIV, COLUMBIA 300, PRO-am）の現行・最新モデル'
    },
    sync_hisp: {
      urls: [
        'https://hi-sp.co.jp/product_category/ball/',
        'https://hi-sp.co.jp/product_category/storm/',
        'https://hi-sp.co.jp/product_category/roto-grip/'
      ],
      perUrlLimit: 6000,
      fallbackTopic: 'ハイスポーツ社（HI-SP）が日本で販売しているSTORM（ストーム）とROTO GRIP（ロトグリップ）の最新・現行ボウリングボール'
    },
    sync_sunbridge: {
      urls: [
        'https://www.sunbridge-group.com/product/product_cat/ball/new-balls/',
        'https://www.sunbridge-group.com/product/product_cat/ball/'
      ],
      perUrlLimit: 7000,
      fallbackTopic: 'サンブリッジ（SUNBRIDGE）が日本で販売しているBRUNSWICK（ブランズウィック）, DV8, RADICAL（ラディカル）, HAMMER（ハンマー）, EBONITE, TRACKの最新・現行ボウリングボール'
    }
  };

  const preset = PRESET_CONFIG[mode];
  const targetUrls = preset ? preset.urls : inputText?.trim() ? [inputText.trim()] : [];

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
            const mainMatch =
              html.match(/<main[\s\S]*?<\/main>/i) || html.match(/<body[\s\S]*?<\/body>/i);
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
              .slice(0, preset ? preset.perUrlLimit : 18000);
            if (cleaned.length > 100) {
              combinedContent += `\n--- SOURCE: ${target} ---\n${cleaned}`;
            }
          }
        } catch (e) {
          console.error('Fetch error:', target, e);
        }
      } else {
        isNameOnlySearch = true;
        combinedContent += `\n${target}`;
      }
    }

    // サイト取得がブロックされた場合でも、presetトピックからAI補完で続行できるようにする
    if (!combinedContent.trim() && preset) {
      combinedContent = `対象ラインナップ: ${preset.fallbackTopic}`;
    } else if (!combinedContent.trim()) {
      throw new Error('データを取得できませんでした。ボール名を直接入力してみてください。');
    }

    const prompt = isNameOnlySearch
      ? `
あなたは世界中の全ボウリングメーカー（MOTIV, STORM, ROTO GRIP, 900GLOBAL, BRUNSWICK, DV8, RADICAL, HAMMER, EBONITE, TRACK, COLUMBIA 300, NANODESU, ABS 等）に精通したスペック解析エキスパートです。
以下の入力（ボール名またはスペック文）に該当するボウリングボールの正確なスペックを特定し、必ず指定のJSON形式のみで返してください。複数書かれている場合はすべて返してください。

【出力JSONスキーマ】
{
  "balls": [
    {
      "name": "日本のボウリング市場で使われる正式なカタカナ表記（例: ハニーバジャー・ダークアウト）",
      "brand": "メーカー名（必ず大文字英語: MOTIV, STORM, ROTO GRIP, 900GLOBAL, NANODESU, BRUNSWICK, DV8, RADICAL, HAMMER, EBONITE, TRACK, COLUMBIA, ABS のいずれか）",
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
以下の日本のボウリング代理店（${preset ? preset.fallbackTopic : '各メーカー'}）のWebページ情報から、掲載されているボウリングボールを**各ブランド偏りなく合計25〜30球**抽出し、それぞれのコア・カバー・RG・ΔRG・表面仕上げ・2Dマップ座標を補完してJSON形式のみで返してください。
※英語表記のみのボール名も、日本の市場で使われる自然なカタカナ表記に変換してください。
※メニュー項目や「アーカイブ」「並び替え」などの不要な単語は絶対にボール名に含めないでください。

【出力JSONスキーマ】
{
  "balls": [
    {
      "name": "カタカナのボール名（例: アイオン・プロ・パール）",
      "brand": "メーカー名（必ず大文字英語: MOTIV, STORM, ROTO GRIP, 900GLOBAL, NANODESU, BRUNSWICK, DV8, RADICAL, HAMMER, EBONITE, TRACK, COLUMBIA, ABS のいずれか）",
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
${combinedContent.slice(0, 26000)}
`;

    // 実在する現行モデルのみを使用し、503混雑時は自動リトライする
    const models = ['gemini-3.8-flash-lite', 'gemini-3.8-flash', 'gemini-3.8-flash-lite', 'gemini-3.8-flash'];
    let rawText = null;
    let lastError = '';

    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      if (i > 0) {
        // 503混雑回避のため1.5秒待機してから再試行
        await new Promise((r) => setTimeout(r, 1500));
      }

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
      throw new Error('現在GoogleのAIサーバーが大変混雑しています。10秒ほど置いてからもう一度タップしてください。');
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