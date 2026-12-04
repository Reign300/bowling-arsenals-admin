const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

console.log("[ADJUST_5540_5575]");
for (let i = 5539; i < Math.min(lines.length, 5575); i++) {
  console.log((i + 1) + ": " + lines[i]);
}

console.log("[MAP2D_4630_4660]");
for (let i = 4629; i < Math.min(lines.length, 4660); i++) {
  console.log((i + 1) + ": " + lines[i]);
}
