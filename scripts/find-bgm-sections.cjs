const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

lines.forEach((line, idx) => {
  if (/videoplayback\.mp3|ループ ON|一時停止|アプリ内BGM音量/.test(line)) {
    const start = Math.max(0, idx - 6);
    const end = Math.min(lines.length, idx + 12);
    console.log(`=== line ${idx + 1}: ${line.trim()} ===`);
    for (let i = start; i < end; i++) {
      console.log(`${i + 1}: ${lines[i]}`);
    }
  }
});
