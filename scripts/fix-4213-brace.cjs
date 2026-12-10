const fs = require("fs");
let lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes("setScorePopupOpen(false);")) {
    // 次の数行に余分な `}}}` がある場合は正しく `}}` に整える
    for (let j = i + 1; j <= Math.min(lines.length - 1, i + 4); j++) {
      if (/^\s*\}\}\}\s*$/.test(lines[j])) {
        lines[j] = lines[j].replace("}}}", "}}");
      }
    }
  }
}

// 万が一 `setScorePopupOpen(false); }}` の後ろに別行で `}` が残っていれば整理
let s = lines.join("\n");
s = s.replace(/(setScorePopupOpen\(false\);\s*\}\s*\})\s*\}/g, "$1");

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("余分な閉じ括弧を整理しました");
