export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Vercelに GEMINI_API_KEY が設定されていません' });
  }

  const { inputText, mode, existingNames = [] } = req.body || {};

  const PRESET_CONFIG = {
    sync_abs: {
      urls: [
        'https://www.absbowling.co.jp/product-category/02900global/',
        'https://www.absbowling.co.jp/product-category/01nanodesu/',
        'https://www.absbowling.co.jp/product-category/04columbia300/',
        'https://www.absbowling.co.jp/product-category/05pro-am/',
        'https://www.absbowling.co.jp/product-category/03motiv/'
      ],
      topic: 'ABS（アメリカンボウリングサービス）取扱の 900GLOBAL, NANODESU（ナノデス）, MOTIV, COLUMBIA 300, PRO-am のボウリングボール'
    },
    sync_hisp: {
      urls: [
        'https://hi-sp.co.jp/product_category/ball/',
        'https://hi-sp.co.jp/product_category/storm/',
        'https://hi-sp.co.jp/product_category/roto-grip/'
      ],
      topic: 'ハイスポーツ社（HI-SP）取扱の STORM（ストーム）, ROTO GRIP（ロトグリップ）のボウリングボール'
    },
    sync_sunbridge: {
      urls: [
        'https://www.sunbridge-group.com/product/product_cat/ball/new-balls/',
        'https://www.sunbridge-group.com/product/product_cat/ball/'
      ],
      topic: 'サンブリッジ（SUNBRIDGE）取扱の BRUNSWICK（ブランズウィック）, DV8, RADICAL（ラディカル）, HAMMER（ハンマー）, EBONITE, TRACK のボウリングボール'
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

    const urlList = targetUrls.filter((u) => /^https?:\/\//i.test(u));
    const textList = targetUrls.filter((u) => !/^https?:\/\//i.test(u));

    if (textList.length > 0) {
      isNameOnlySearch = true;
      combinedContent += textList.join('\n');
    }

    // 複数URLを同時に並列取得（タイムアウト4秒制限付きで高速化）
    if (urlList.length > 0) {
      const fetchPromises = urlList.map(async (target) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        try {
          const pageRes = await fetch(target, {
            signal: controller.signal,
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
              'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8'
            }
          });
          clearTimeout(timer);
          if (!pageRes.ok) return '';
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
            .slice(0, 3500);
          return cleaned.length > 80 ? `\n[${target}]\n${cleaned}` : '';
        } catch {
          clearTimeout(timer);
          return '';
        }
      });

      const results = await Promise.all(fetchPromises);
      combinedContent += results.join('\n');
    }

    if (!combinedContent.trim() && preset) {
      combinedContent = `対象: ${preset.topic}`;
    } else if (!combinedContent.trim()) {
      throw new Error('情報を取得できませんでした。ボール名を直接入力してください。');
    }

    // すでに登録済みのボール名を除外リストとしてAIに渡す（押すたびに別の球を取得できる）
    const excludeListText =
      Array.isArray(existingNames) && existingNames.length > 0
        ? `\n【重要：以下のボールは既に登録済みなので除外し、それ以外の未登録モデルを優先して出力してください】\n${existingNames
            .slice(0, 80)
            .join(', ')}\n`
        : '';

    const prompt = isNameOnlySearch
      ? `
あなたは世界中の全ボウリングメーカーに精通したスペック解析エキスパートです。
以下の入力に該当するボウリングボールの正確なスペックを特定し、JSON形式のみで返してください。

【出力JSONスキーマ】
{
  "balls": [
    {
      "name": "日本の市場で使われるカタカナ表記（例: ハニーバジャー・ダークアウト）",
      "brand": "大文字英語メーカー名（MOTIV, STORM, ROTO GRIP, 900GLOBAL, NANODESU, BRUNSWICK, DV8, RADICAL, HAMMER, EBONITE, TRACK, COLUMBIA, ABS のいずれか）",
      "type": "次のいずれか1つ: 非対称S, 非対称HB, 非対称P, 対称S, 対称HB, 対称P, 対称MCP, スペア",
      "core": "コア名と対称/非対称",
      "cover": "カバーストック名",
      "rgDiff": "15PのRGとΔRG（例: RG 2.540 / ΔRG 0.048）",
      "defaultFinish": "表面仕上げ（例: 2000番, リアクタグロス 等）",
      "x": 数値(10〜92),
      "y": 数値(10〜95),
      "color": "16進数カラーコード"
    }
  ]
}

【入力】
${combinedContent.slice(0, 6000)}
`
      : `
あなたはボウリングボールのスペック解析エキスパートです。
対象: ${preset ? preset.topic : 'ボウリングボール一覧'}
以下のWeb情報およびあなたの知識から、該当するボウリングボールの現行・人気・歴代主要モデルを**偏りなく15〜20球**抽出し、JSON形式のみで返してください。
${excludeListText}
※英語表記のみのボール名も、日本の市場で使われる自然なカタカナ表記に変換してください。
※不要なメニュー語句は絶対に含めないでください。

【出力JSONスキーマ】
{
  "balls": [
    {
      "name": "カタカナのボール名（例: アイオン・プロ・パール）",
      "brand": "大文字英語メーカー名（MOTIV, STORM, ROTO GRIP, 900GLOBAL, NANODESU, BRUNSWICK, DV8, RADICAL, HAMMER, EBONITE, TRACK, COLUMBIA, ABS のいずれか）",
      "type": "次のいずれか1つ: 非対称S, 非対称HB, 非対称P, 対称S, 対称HB, 対称P, 対称MCP, スペア",
      "core": "コア名と対称/非対称",
      "cover": "カバーストック名",
      "rgDiff": "15PのRGとΔRG（例: RG 2.480 / ΔRG 0.050）",
      "defaultFinish": "表面仕上げ（例: 2000番, リアクタグロス, ポリッシュ 等）",
      "x": 数値(10〜92: 手前のスキッド・走り。10が最も手前から噛み、92が最も走る),
      "y": 数値(10〜95: オイル耐性・曲がりの強さ。95が超ヘビーオイル用、10がスペア用),
      "color": "16進数カラーコード"
    }
  ]
}

【参考Webデータ】
${combinedContent.slice(0, 16000)}
`;

    // 軽量高速モデル（gemini-3.8-flash-lite）を優先して10秒タイムアウトを確実に回避
    const models = ['gemini-3.8-flash-lite', 'gemini-3.8-flash'];
    let rawText = null;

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
              temperature: 0.2
            }
          })
        }
      );

      if (geminiRes.ok) {
        const geminiData = await geminiRes.json();
        rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) break;
      }
    }

    if (!rawText) {
      return res.status(503).json({
        error: 'AIサーバーが一時的に混雑しています。数秒置いてからもう一度押してください。'
      });
    }

    const parsed = JSON.parse(rawText);
    const extractedBalls = Array.isArray(parsed.balls)
      ? parsed.balls
      : parsed.ball
      ? [parsed.ball]
      : [];

    return res.status(200).json({ balls: extractedBalls });
  } catch (err) {
    return res.status(500).json({ error: err.message || '解析中にタイムアウトまたはエラーが発生しました' });
  }
}