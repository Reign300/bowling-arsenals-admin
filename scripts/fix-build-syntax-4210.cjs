const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);
console.log("=== 4202-4220 確認 ===");
console.log(lines.slice(4201, 4220).map((x, i) => (4202 + i) + ": " + x).join("\n"));

let s = lines.join("\n");
// 壊れた `setShowRecordForm(false);` 周辺の不整合を修正
s = s.replace(/setShowRecordForm\(false\);\s*false\)\s*;/g, "setShowRecordForm(false);");
s = s.replace(/\}\s*\(\s*\)\s*=>\s*\{\s*\(\s*setShowRecordForm\(false\);\s*false\)\s*;\s*\}\s*\(\s*\)\s*;\s*setScorePopupOpen\(false\);\s*\}/g, "() => { setShowRecordForm(false); setScorePopupOpen(false); }");

// もし "false);" だけの行が残っていれば除去
const fixedLines = s.split(/\r?\n/).filter((l, idx) => {
  if (idx >= 4200 && idx <= 4225 && /^\s*false\)\s*;\s*$/.test(l)) return false;
  return true;
});
fs.writeFileSync("src/App.jsx", fixedLines.join("\n"), "utf8");
console.log("4210行目付近の構文修復完了");
