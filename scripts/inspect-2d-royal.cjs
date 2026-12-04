const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

console.log("[2D_MAP_4320_4395]");
for (let i = 4319; i < Math.min(lines.length, 4395); i++) {
  console.log((i + 1) + ": " + lines[i]);
}

console.log("[ROYAL_VENOM_SEARCH]");
lines.forEach((l, i) => {
  if (/ロイヤル\s*ベノム|royal\s*venom/i.test(l)) {
    const s = Math.max(0, i - 2);
    const e = Math.min(lines.length, i + 5);
    for (let j = s; j < e; j++) console.log((j + 1) + ": " + lines[j]);
    console.log("---");
  }
});
