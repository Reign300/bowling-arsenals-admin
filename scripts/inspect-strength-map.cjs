const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);
const idx = lines.findIndex((l) => /強さの地図/.test(l));
if (idx === -1) {
  console.log("強さの地図 not found");
} else {
  const start = Math.max(0, idx - 2);
  const end = Math.min(lines.length, idx + 45);
  for (let i = start; i < end; i++) {
    console.log(`${i + 1}: ${lines[i]}`);
  }
}
