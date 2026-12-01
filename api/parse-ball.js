export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Vercelに GEMINI_API_KEY が設定されていません' });
  }

  const { inputText } = req.body || {};
  if (!inputText || !inputText.trim()) {
    return res.status(400).json({ error: 'URLまたはスペックテキストを入力してください' });
  }

  try {
    let sourceContent = inputText.trim();

    // URLが入力された場合はWebページの中身を取得
    if (/^https?:\/\//i.test(sourceContent)) {
      const pageRes = await fetch(sourceContent, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      if (!pageRes.ok) {
        throw new Error(`ページの取得に失敗しました (HTTP ${pageRes.status})。スペック表を直接コピペしてみてください。`);
      }
      const html = await pageRes.text();
      // HTMLタグと不要な空白を除去してテキスト抽出
      sourceContent = html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .slice(0, 15000);
    }

    const prompt = `
あなたはボウリングボールのスペック解析エキスパートです。
以下のテキスト（ABSやハイスポーツ等の製品情報）からボウリングボールのスペックを抽出し、必ず指定のJSON形式のみで返してください。Markdownのコードブロックは不要です。

【出力JSONスキーマ】
{
  "name": "カタカナのボール名（例: ジャッカル・ゴースト V2）",
  "brand": "メーカー名（例: MOTIV, STORM, ROTO GRIP, 900GLOBAL 等）",
  "type": "次のいずれか1つ: 非対称S, 非対称HB, 非対称P, 対称S, 対称HB, 対称P, 対称MCP, スペア",
  "core": "コア名と対称/非対称（例: Predator V2 (非対称)）",
  "cover": "カバーストック名（例: Leverage HFS Solid）",
  "rgDiff": "RGとΔRGの表記（例: RG 2.470 / ΔRG 0.054）",
  "defaultFinish": "表面仕上げ（例: 箱出し（3000番）、ポリッシュ 等）",
  "x": 数値(10〜92: 手前のスキッド・走り。10が最も手前から噛み、92が最も走る),
  "y": 数値(10〜95: オイル耐性・曲がりの強さ。95が超ヘビーオイル用、10がスペア用),
  "color": "ボールのイメージに合う16進数カラーコード（例: #6b21a8）"
}

【解析対象テキスト】
${sourceContent}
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
    return res.status(200).json({ ball: parsed });
  } catch (err) {
    return res.status(500).json({ error: err.message || '解析中にエラーが発生しました' });
  }
}