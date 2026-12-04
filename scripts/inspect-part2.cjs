const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

console.log("[2D_MAP_4615_4675]");
for (let i = 4614; i < Math.min(lines.length, 4675); i++) {
  console.log((i + 1) + ": " + lines[i]);
}

console.log("[ADJUST_5525_5565]");
for (let i = 5524; i < Math.min(lines.length, 5565); i++) {
  console.log((i + 1) + ": " + lines[i]);
}
