export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Vercelに GEMINI_API_KEY が設定されていません' });
  }

  const { inputText, mode, existingNames = [] } = req.body || {};

  const PRESET_TOPICS = {
    sync_abs:
      'ABS（アメリカンボウリングサービス）取扱の 900GLOBAL, NANODESU（ナノデス）, MOTIV, COLUMBIA 300, PRO-am のボウリングボール',
    sync_hisp:
      'ハイスポーツ社（HI-SP）取扱の STORM（ストーム）, ROTO GRIP（ロトグリップ）のボウリングボール',
    sync_sunbridge:
      'サンブリッジ（SUNBRIDGE）取扱の BRUNSWICK（ブランズウィック）, DV8, RADICAL（ラディカル）, HAMMER（ハンマー）, EBONITE, TRACK のボウリングボール'
  };

  const presetTopic = PRESET_TOPICS[mode];
  const rawInput = (inputText || '').trim();

  if (!presetTopic && !rawInput) {
    return res.status(400).json({ error: 'URLまたはボール名を入力してください' });
  }

  try {
    let sourceText = '';
    const isUrlInput = !presetTopic && /^https?:\/\//i.test(rawInput);

    if (isUrlInput) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      try {
        const pageRes = await fetch(rawInput, {
          signal: controller.signal,
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
          }
        });
        clearTimeout(timer);
        if (!pageRes.ok) {
          throw new Error(`ページ取得エラー (${pageRes.status})`);
        }
        const html = await pageRes.text();
        sourceText = html
          .replace(/<script[\s\S]*?<\/script>/gi, ' ')
          .replace(/<style[\s\S]*?<\/style>/gi, ' ')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 6000);
      } catch {
        clearTimeout(timer);
        throw new Error('URLの読み込みに時間がかかりすぎました。ボール名を直接入力してみてください。');
      }
    } else {
      sourceText = presetTopic || rawInput;
    }

    const excludeListText =
      Array.isArray(existingNames) && existingNames.length > 0
        ? `除外（既登録）: ${existingNames.slice(0, 80).join(', ')}`
        : '';

    const prompt = presetTopic
      ? `ボウリングボールDB作成AIとして、次のカテゴリの日本国内流通モデルを**5球だけ**、簡潔なJSONのみで返してください。
対象: ${presetTopic}
${excludeListText}

JSON形式:
{"balls":[{"name":"カタカナ名","brand":"大文字英語メーカー名","type":"非対称S|非対称HB|非対称P|対称S|対称HB|対称P|対称MCP|スペア","core":"コア名(対称/非対称)","cover":"カバー名","rgDiff":"RG 2.480 / ΔRG 0.050","defaultFinish":"表面仕上げ","x":50,"y":60,"color":"#7c3aed"}]}`
      : `ボウリングボールDB作成AIとして、以下の入力に該当するボールのスペックを簡潔なJSONのみで返してください。
入力: ${sourceText}

JSON形式:
{"balls":[{"name":"カタカナ名","brand":"大文字英語メーカー名","type":"非対称S|非対称HB|非対称P|対称S|対称HB|対称P|対称MCP|スペア","core":"コア名(対称/非対称)","cover":"カバー名","rgDiff":"RG 2.480 / ΔRG 0.050","defaultFinish":"表面仕上げ","x":50,"y":60,"color":"#7c3aed"}]}`;

    const models = ['gemini-3.8-flash-lite', 'gemini-3.8-flash'];
    let rawText = null;
    let lastStatus = 503;

    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      if (i > 0) {
        await new Promise((r) => setTimeout(r, 1200));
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
              temperature: 0.2,
              maxOutputTokens: 1200
            }
          })
        }
      );

      lastStatus = geminiRes.status;
      if (geminiRes.ok) {
        const geminiData = await geminiRes.json();
        rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) break;
      }
    }

    if (!rawText) {
      return res.status(503).json({
        error: `AIサーバーが混雑しています（ステータス: ${lastStatus}）。5〜10秒置いてからもう一度押してください。`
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
    return res.status(500).json({ error: err.message || 'エラーが発生しました' });
  }
}