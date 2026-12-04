const fs = require("fs");
for (const f of ["src/catalog.js", "src/App.jsx"]) {
  if (!fs.existsSync(f)) continue;
  const lines = fs.readFileSync(f, "utf8").split(/\r?\n/);
  lines.forEach((l, i) => {
    if (/ロイヤルベノム|Royal Venom|2D|rg|diff/i.test(l) && /ロイヤル|Venom|map|2d|rg/i.test(lines.slice(Math.max(0, i - 1), i + 2).join(" "))) {
      if (/ロイヤルベノム|Royal Venom|2D|rg\s*:|diff\s*:/i.test(l)) {
        console.log(`${f}:${i + 1}: ${l}`);
      }
    }
  });
}
