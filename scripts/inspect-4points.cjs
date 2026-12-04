const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

console.log("[1_ADJUST_ROW_5485_5535]");
for (let i = 5484; i < Math.min(lines.length, 5535); i++) {
  console.log((i + 1) + ": " + lines[i]);
}

console.log("[2_ROYAL_VENOM]");
for (let i = 0; i < lines.length; i++) {
  if (/ロイヤルベノム|Royal Venom/i.test(lines[i])) {
    const s = Math.max(0, i - 2);
    const e = Math.min(lines.length, i + 8);
    for (let j = s; j < e; j++) console.log((j + 1) + ": " + lines[j]);
    console.log("---");
  }
}

console.log("[3_2D_MAP]");
for (let i = 0; i < lines.length; i++) {
  if (/2D|rg|diff|マトリクス|マップ/i.test(lines[i]) && /rg/i.test(lines.slice(Math.max(0, i - 2), i + 3).join(" "))) {
    console.log((i + 1) + ": " + lines[i]);
  }
}
