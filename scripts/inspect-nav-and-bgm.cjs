const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

console.log("=== NAV TABS (6460-6530) ===");
console.log(lines.slice(6459, 6530).map((x, i) => (6460 + i) + ": " + x).join("\n"));

console.log("=== BGM / 再生 / 一時停止 / ループ 検索 ===");
lines.forEach((x, i) => {
  if (/bgm|一時停止|再生|ループ|videoplayback/i.test(x)) {
    console.log((i + 1) + ": " + x.trim().slice(0, 120));
  }
});
