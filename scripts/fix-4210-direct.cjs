const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

const target = "setShowRecordForm(false);";
let pos = s.indexOf(target);
while (pos !== -1) {
  const afterEdit = s.indexOf("setEditingSessionId(null);", pos);
  if (afterEdit !== -1 && afterEdit - pos < 200) {
    const fnStart = s.lastIndexOf("onClick={", pos);
    let endIdx = afterEdit + "setEditingSessionId(null);".length;
    while (endIdx < s.length && s[endIdx] !== "}") {
      endIdx++;
    }
    if (fnStart !== -1 && endIdx < s.length) {
      let closeBraceEnd = endIdx + 1;
      while (closeBraceEnd < s.length && /[\s\)\};]/.test(s[closeBraceEnd])) {
        closeBraceEnd++;
        if (s[closeBraceEnd - 1] === "}") break;
      }
      const replacement = `onClick={() => {
                setShowRecordForm(false);
                setEditingSessionId(null);
                setScorePopupOpen(false);
              }}`;
      s = s.slice(0, fnStart) + replacement + s.slice(closeBraceEnd);
      pos = s.indexOf(target, fnStart + replacement.length);
      continue;
    }
  }
  pos = s.indexOf(target, pos + target.length);
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("4210行目付近のonClickを直接書き換えました");
