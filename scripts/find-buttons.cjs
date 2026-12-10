const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

lines.forEach((line, idx) => {
  if (/スコア記録を追加|ゲームを記録する|閉じる/.test(line)) {
    const start = Math.max(0, idx - 4);
    const end = Math.min(lines.length, idx + 5);
    console.log(`=== around line ${idx + 1} ===`);
    for (let i = start; i < end; i++) {
      console.log(`${i + 1}: ${lines[i]}`);
    }
  }
});
