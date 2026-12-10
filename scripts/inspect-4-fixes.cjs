const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

console.log("=== 1. カメラ撮影して読取 / 保存する 周辺 ===");
lines.forEach((l, i) => {
  if (/カメラ撮影して読取|投球動画|保存する ✓|閉じる/.test(l) && i > 3600 && i < 4250) {
    console.log((i + 1) + ": " + l.trim().slice(0, 120));
  }
});

console.log("=== 2. ホーム画面内の音楽/BGM/再生 周辺 ===");
lines.forEach((l, i) => {
  if (/bgm|BGM|音楽|再生|ループ|mp3|MP3|toggleBg/i.test(l) && i > 4500 && i < 5300) {
    console.log((i + 1) + ": " + l.trim().slice(0, 120));
  }
});

console.log("=== 3. カレンダー内のdayFinances / finances 周辺 ===");
lines.forEach((l, i) => {
  if (/dayFinances|finances|支出|収入|削除/.test(l) && i > 5050 && i < 5600) {
    console.log((i + 1) + ": " + l.trim().slice(0, 120));
  }
});
