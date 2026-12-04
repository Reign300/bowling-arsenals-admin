const fs = require("fs");

// 1. index.html の viewport に maximum-scale=1 / user-scalable=no を確認・付与（既存を壊さず安全に更新）
if (fs.existsSync("index.html")) {
  let html = fs.readFileSync("index.html", "utf8");
  if (html.includes('name="viewport"') && !html.includes("maximum-scale=")) {
    html = html.replace(
      /(<meta\s+name="viewport"[^>]*content=")([^"]*)(")/i,
      (_, a, b, c) => `${a}${b}, maximum-scale=1.0${c}`
    );
    fs.writeFileSync("index.html", html, "utf8");
  }
}

// 2. CSSファイルに入力欄 16px 固定（タップ時拡大防止）を追加
const cssCandidates = ["src/index.css", "src/App.css"];
const zoomRule = "\ninput, select, textarea { font-size: 16px !important; }\n";
let cssUpdated = false;
for (const cssPath of cssCandidates) {
  if (fs.existsSync(cssPath)) {
    let css = fs.readFileSync(cssPath, "utf8");
    if (!css.includes("font-size: 16px !important")) {
      fs.writeFileSync(cssPath, css + zoomRule, "utf8");
    }
    cssUpdated = true;
    break;
  }
}

// 3. src/App.jsx の ballNo 変更時に以降フレームへ自動入力（既に入力済みのボール番号は無視）
const appPath = "src/App.jsx";
let code = fs.readFileSync(appPath, "utf8");

const cascadeHelper = `
  const applyBallToFollowingRows = (startIdx, ballVal) => {
    updateAdjustDraft((cur) => {
      const nextEntries = { ...(cur.entries || createEmptyGameEntries()) };
      const startKey = ADJUST_ROWS[startIdx];
      if (!startKey) return cur;
      const baseRow = nextEntries[startKey] || createEmptyRowEntry("");
      nextEntries[startKey] = { ...baseRow, ballNo: ballVal };
      for (let i = startIdx + 1; i < ADJUST_ROWS.length; i++) {
        const rk = ADJUST_ROWS[i];
        const targetRow = nextEntries[rk] || createEmptyRowEntry("");
        if (!targetRow.ballNo || String(targetRow.ballNo).trim() === "") {
          nextEntries[rk] = { ...targetRow, ballNo: ballVal };
        }
      }
      return { ...cur, entries: nextEntries };
    });
  };
`;

if (!code.includes("applyBallToFollowingRows")) {
  const anchor = "const stepIndependentField = (rowKey, fieldKey, delta) => {";
  const idx = code.indexOf(anchor);
  if (idx !== -1) {
    code = code.slice(0, idx) + cascadeHelper + "\n  " + code.slice(idx);
  }
}

code = code.replace(
  /onChange=\{\(e\) =>\s*updateAdjustDraft\(\(\s*cur\s*\) => \(\{\s*\.\.\.cur,\s*entries:\s*\{\s*\.\.\.cur\.entries,\s*\[rowKey\]:\s*\{\s*\.\.\.row,\s*ballNo:\s*e\.target\.value\s*\},\s*\},\s*\}\)\),\s*\}/g,
  "onChange={(e) => applyBallToFollowingRows(rowIdx, e.target.value)}"
);

fs.writeFileSync(appPath, code, "utf8");
console.log("更新完了 (cssUpdated=" + cssUpdated + ")");
