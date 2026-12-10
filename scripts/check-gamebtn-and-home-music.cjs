const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

console.log("=== 1. ゲーム記録 / scorePopupOpen 周辺 ===");
lines.forEach((x, i) => {
  if (/ゲーム記録|scorePopupOpen|スコア記録/.test(x)) {
    console.log((i + 1) + ": " + x.trim().slice(0, 120));
  }
});

console.log("=== 2. bgm / 音楽 / 再生 / ♪ / 🎶 / 🎵 周辺 ===");
lines.forEach((x, i) => {
  if (/bgm|BGM|音楽|♪|🎶|🎵|bgmPlaying|bgmCfg/.test(x)) {
    console.log((i + 1) + ": " + x.trim().slice(0, 120));
  }
});
