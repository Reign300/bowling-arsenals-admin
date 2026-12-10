const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

function dump(a, b) {
  for (let i = a - 1; i < Math.min(lines.length, b); i++) {
    console.log(`${i + 1}: ${lines[i]}`);
  }
}
console.log("=== 3855..3925 ===");
dump(3855, 3925);
console.log("=== 4210..4295 ===");
dump(4210, 4295);
