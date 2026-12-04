const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);
lines.forEach((l, i) => {
  if (/row\.pin|残ピン|ストライク（X）/.test(l)) {
    const s = Math.max(0, i - 2);
    const e = Math.min(lines.length, i + 6);
    for (let j = s; j < e; j++) console.log((j + 1) + ": " + lines[j]);
    console.log("---");
  }
});
