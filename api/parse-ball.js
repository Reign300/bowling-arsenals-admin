export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Vercelに GEMINI_API_KEY が設定されていません' });
  }

  const { inputText, mode } = req.body || {};

  // ワンタップ同期モード時はABSのMOTIV一覧ページ＆MOTIV公式サイトを対象にする
  const targetUrls =
    mode === 'sync_motiv'
      ? [
          'https://absbowling.co.jp/products/balls/motiv/',
          'https://www.motivbowling.com/products/balls/'
        ]
      : [inputText?.trim()].filter(Boolean);

  if (targetUrls.length === 0) {
    return res.status(400).json({ error: 'URLまたはテキストを入力してください' });
  }

  try {
    let combinedContent = '';

    for (const target of targetUrls) {
      if (/^https?:\/\//i.test(target)) {
        try {
          const pageRes = await fetch(target, {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
            }
          });
          if (pageRes.ok) {
            const html = await pageRes.text();
            const cleaned = html
              .replace(/<script[\s\S]*?<\/script>/gi, ' ')
              .replace(/<style[\s\S]*?<\/style>/gi, ' ')
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .slice(0, 18000);
            combinedContent += `\n--- SOURCE: ${target} ---\n${cleaned}`;
          }
        } catch (e) {
          console.error('Fetch error:', target, e);
        }
      } else {
        combinedContent += `\n${target}`;
      }
    }

    if (!combinedContent.trim()) {
      throw new Error('サイトからデータを取得できませんでした。URLを確認してください。');
    }

    const prompt = `
あなたはボウリングボールのスペック解析エキスパートです。
以下のWebページ（一覧ページまたは個別製品ページ）のテキストから、掲載されているボウリングボールを**最大15球まですべて**抽出し、必ず以下のJSON形式のみで返してください。
※一覧ページの場合は、ページ内に登場するすべてのボールモデルを漏らさず配列に入れてください。
※英語名（例: Jackal Ghost V2）の場合は、日本のボウリング市場で使われる自然なカタカナ表記（例: ジャッカル・ゴースト V2）に統一してください。

【出力JSONスキーマ】
{
  "balls": [
    {
      "name": "カタカナのボール名（例: ジャッカル・ゴースト V2）",
      "brand": "メーカー名（例: MOTIV, STORM, ROTO GRIP, 900GLOBAL 等）",
      "type": "次のいずれか1つ: 非対称S, 非対称HB, 非対称P, 対称S, 対称HB, 対称P, 対称MCP, スペア",
      "core": "コア名と対称/非対称（不明な場合はモデル名から推定、例: Predator V2 (非対称)）",
      "cover": "カバーストック名（不明な場合は推定、例: Leverage HFS Solid）",
      "rgDiff": "RGとΔRGの表記（例: RG 2.470 / ΔRG 0.054、不明なら空文字）",
      "defaultFinish": "表面仕上げ（例: 箱出し（3000番）、ポリッシュ 等）",
      "x": 数値(10〜92: 手前のスキッド・走り。10が最も手前から噛み、92が最も走る),
      "y": 数値(10〜95: オイル耐性・曲がりの強さ。95が超ヘビーオイル用、10がスペア用),
      "color": "ボールのイメージに合う16進数カラーコード（例: #6b21a8）"
    }
  ]
}

【解析対象テキスト】
${combinedContent.slice(0, 28000)}
`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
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

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      throw new Error(`Gemini APIエラー: ${errText}`);
    }

    const geminiData = await geminiRes.json();
    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('AIから有効なデータが返りませんでした');
    }

    const parsed = JSON.parse(rawText);
    const extractedBalls = Array.isArray(parsed.balls) ? parsed.balls : parsed.ball ? [parsed.ball] : [];

    return res.status(200).json({ balls: extractedBalls });
  } catch (err) {
    return res.status(500).json({ error: err.message || '解析中にエラーが発生しました' });
  }
}