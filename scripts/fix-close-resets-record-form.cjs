const fs = require("fs");
let content = fs.readFileSync("src/App.jsx", "utf8");

content = content.replace(
  /onClick=\{\(\) => setScorePopupOpen\(false\)\}/g,
  "onClick={() => { setShowRecordForm(false); setEditingSessionId(null); setScorePopupOpen(false); }}"
);

fs.writeFileSync("src/App.jsx", content, "utf8");
console.log("Updated popup close handlers to reset showRecordForm and editingSessionId");
