const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

console.log("[BTN_ARRAY]");
for (let i = 5440; i < Math.min(lines.length, 5475); i++) {
  console.log((i + 1) + ": " + lines[i]);
}

console.log("[MERGE_VENUES]");
for (let i = 605; i < Math.min(lines.length, 620); i++) {
  console.log((i + 1) + ": " + lines[i]);
}

console.log("[API_INPUT]");
for (let i = 0; i < lines.length; i++) {
  if (/userApiKey/.test(lines[i]) && i > 650) {
    const s = Math.max(0, i - 3);
    const e = Math.min(lines.length, i + 8);
    for (let j = s; j < e; j++) console.log((j + 1) + ": " + lines[j]);
    console.log("---");
  }
}
