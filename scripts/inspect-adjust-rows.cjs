const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);
for (let i = 5539; i < Math.min(lines.length, 5585); i++) {
  console.log((i + 1) + ": " + lines[i]);
}
