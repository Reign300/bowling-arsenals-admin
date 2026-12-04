const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

console.log("[ADJUST_BTNS]");
for (let i = 5440; i < Math.min(lines.length, 5475); i++) {
  console.log((i + 1) + ": " + lines[i]);
}

console.log("[VENUES_INIT]");
for (let i = 0; i < lines.length; i++) {
  if (/DEFAULT_VENUES|mergeVenuesWithDefaults/.test(lines[i])) {
    const s = Math.max(0, i - 2);
    const e = Math.min(lines.length, i + 7);
    for (let j = s; j < e; j++) console.log((j + 1) + ": " + lines[j]);
    console.log("---");
  }
}
