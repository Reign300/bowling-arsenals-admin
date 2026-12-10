const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

s = s.replace(
  /onClick=\{\(\) => \{\s*\(\{\s*setShowRecordForm\(false\);\s*setEditingSessionId\(null\);\s*\}\)\(\);\s*setScorePopupOpen\(false\);\s*\}\}\}/g,
  `onClick={() => {
                setShowRecordForm(false);
                setEditingSessionId(null);
                setScorePopupOpen(false);
              }}`
);

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("4209行目のonClick構文を修正しました");
