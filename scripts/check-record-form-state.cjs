const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);
for (let i = 4199; i < Math.min(lines.length, 4245); i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
console.log("=== setShowRecordForm matches ===");
lines.forEach((l, i) => {
  if (/showRecordForm/.test(l)) console.log(`${i + 1}: ${l}`);
});
