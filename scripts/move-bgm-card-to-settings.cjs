const fs = require("fs");
let lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

// 1. ホーム側の "BGM (src/assets/videoplayback.mp3)" カード (<div style={styles.card}>) を特定して抽出・削除
const headingIdx = lines.findIndex((l) => /BGM\s*\(src\/assets\/videoplayback\.mp3\)/.test(l));
if (headingIdx === -1) {
  throw new Error("ホーム側のBGM見出しが見つかりませんでした");
}

let cardStart = headingIdx;
while (cardStart > 0 && !/<div\s+style=\{\s*styles\.card\s*\}/.test(lines[cardStart])) {
  cardStart--;
}

let depth = 0;
let cardEnd = -1;
for (let i = cardStart; i < lines.length; i++) {
  const opens = (lines[i].match(/<div\b/g) || []).length;
  const closes = (lines[i].match(/<\/div>/g) || []).length;
  depth += opens - closes;
  if (i > cardStart && depth <= 0) {
    cardEnd = i;
    break;
  }
}
if (cardEnd === -1) {
  throw new Error("ホーム側のBGMカードの閉じ </div> が特定できませんでした");
}

const removedCard = lines.splice(cardStart, cardEnd - cardStart + 1);
console.log(`Removed home BGM card lines ${cardStart + 1}..${cardEnd + 1}`);

// 2. 設定画面の "アプリ内BGM音量・ミュート" ブロック内に再生/一時停止とループ切替を追加
const settingIdx = lines.findIndex((l) => /アプリ内BGM音量・ミュート/.test(l));
if (settingIdx === -1) {
  throw new Error("設定画面のアプリ内BGM音量・ミュートが見つかりませんでした");
}

// ミュートボタン (</button>) の直後に再生/一時停止とループ切替ボタンを並べる
let muteBtnEnd = -1;
for (let i = settingIdx; i < Math.min(lines.length, settingIdx + 30); i++) {
  if (/bgmConfig\.muted/.test(lines[i])) {
    for (let j = i; j < Math.min(lines.length, i + 12); j++) {
      if (/<\/button>/.test(lines[j])) {
        muteBtnEnd = j;
        break;
      }
    }
    break;
  }
}
if (muteBtnEnd === -1) {
  throw new Error("設定画面のミュートボタン終了行が見つかりませんでした");
}

const extraButtons = [
  '                      <button type="button" onClick={toggleBgmPlay} style={styles.primaryGlowBtnSmall}>',
  '                        {bgmPlaying ? "⏸ 一時停止" : "▶ 再生"}',
  '                      </button>',
  '                      <button',
  '                        type="button"',
  '                        onClick={() =>',
  '                          setState((prev) => ({',
  '                            ...prev,',
  '                            bgmConfig: { ...bgmConfig, loop: !bgmConfig.loop },',
  '                          }))',
  '                        }',
  '                        style={styles.pillBtn(Boolean(bgmConfig.loop))}',
  '                      >',
  '                        {bgmConfig.loop ? "🔁 ループ ON" : "🔁 ループ OFF"}',
  '                      </button>'
];

lines.splice(muteBtnEnd + 1, 0, ...extraButtons);
console.log(`Inserted playback and loop buttons at line ${muteBtnEnd + 2}`);

fs.writeFileSync("src/App.jsx", lines.join("\n"), "utf8");
