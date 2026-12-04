const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

console.log("[ADJUST_ROW]");
for (let i = 5445; i < Math.min(lines.length, 5545); i++) {
  if (/rowKey|row\.ballNo|row\.hook|Note:/.test(lines[i])) {
    console.log((i + 1) + ": " + lines[i]);
  }
}

console.log("[API_UI]");
for (let i = 0; i < lines.length; i++) {
  if (/userApiKey/.test(lines[i]) && i > 5900) {
    const s = Math.max(0, i - 3);
    const e = Math.min(lines.length, i + 8);
    for (let j = s; j < e; j++) console.log((j + 1) + ": " + lines[j]);
    break;
  }
}

console.log("[VENUE_UI]");
for (let i = 0; i < lines.length; i++) {
  if (/venues\.filter|削除/.test(lines[i]) && /venue/i.test(lines.slice(Math.max(0, i - 3), i + 4).join(" "))) {
    const s = Math.max(0, i - 2);
    const e = Math.min(lines.length, i + 5);
    for (let j = s; j < e; j++) console.log((j + 1) + ": " + lines[j]);
    console.log("---");
  }
}
