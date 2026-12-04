const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

function showMatch(tag, re) {
  console.log("[" + tag + "]");
  let count = 0;
  for (let i = 0; i < lines.length && count < 3; i++) {
    if (re.test(lines[i])) {
      count++;
      const start = Math.max(0, i - 2);
      const end = Math.min(lines.length, i + 8);
      for (let j = start; j < end; j++) {
        console.log((j + 1) + ": " + lines[j]);
      }
      console.log("---");
    }
  }
}

showMatch("ADJUST", /ADJUST_ROWS|row\.pos|row\.spat|row\.hook/);
showMatch("APIKEY", /userApiKey|geminiApiKey|openaiApiKey|aiConfig/);
showMatch("CENTERS", /centers|center/i);
