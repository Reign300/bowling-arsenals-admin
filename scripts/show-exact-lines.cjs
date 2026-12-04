const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

function dumpHits(title, re, limit) {
  console.log("[" + title + "]");
  let n = 0;
  for (let i = 0; i < lines.length && n < limit; i++) {
    if (re.test(lines[i])) {
      n++;
      const s = Math.max(0, i - 2);
      const e = Math.min(lines.length, i + 7);
      for (let j = s; j < e; j++) console.log((j + 1) + ": " + lines[j]);
      console.log("---");
    }
  }
}

dumpHits("POS_SPAT_HOOK", /row\.pos|row\.spat|row\.hook|\+5|-5/, 4);
dumpHits("APIKEY_UI", /userApiKey|APIキー/, 4);
dumpHits("VENUE_DEL", /venues/, 4);
