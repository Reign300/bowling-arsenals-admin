const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

console.log("=== scorePopupOpen & 閉じる & スコア記録を追加 ===");
lines.forEach((l, i) => {
  if (/scorePopupOpen|スコア記録を追加|閉じる/.test(l) && i > 3800 && i < 4300) {
    console.log((i + 1) + ": " + l.trim().slice(0, 120));
  }
});

console.log("=== ホーム〜設定付近 (4700-6600) の BGM / 音楽 / 再生 / 一時停止 / ループ / ♪ / 🎵 / 🎶 ===");
lines.forEach((l, i) => {
  if (/bgm|音楽|一時停止|ループ|videoplayback|♪|🎵|🎶/i.test(l) && i >= 4700 && i <= 6600) {
    console.log((i + 1) + ": " + l.trim().slice(0, 120));
  }
});
