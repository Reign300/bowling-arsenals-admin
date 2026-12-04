const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

const selectHtml = [
  '<select value={latestAdjustRow?.reaction || ""} onChange={(e) => { const rk = latestAdjustRowKey || ADJUST_ROWS[0]; updateAdjustDraft((cur) => ({ ...cur, entries: { ...(cur.entries || createEmptyGameEntries()), [rk]: { ...(cur.entries?.[rk] || createEmptyRowEntry("")), reaction: e.target.value } } })); }} style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #94a3b8", fontSize: 12, background: "#ffffff", color: "#0f172a" }}>',
  '  <option value="">-</option>',
  '  <option value="X">ストライク（X）</option>',
  '  <option value="1">1</option>',
  '  <option value="2">2</option>',
  '  <option value="3">3</option>',
  '  <option value="4">4</option>',
  '  <option value="5">5</option>',
  '  <option value="6">6</option>',
  '  <option value="7">7</option>',
  '  <option value="8">8</option>',
  '  <option value="9">9</option>',
  '</select>'
].join("");

let changed = false;

// 1. row.reaction や reaction を使った <input ... /> があれば <select> に変換
const inputRe = /<input\b[\s\S]*?(?:row\.reaction|reaction)[\s\S]*?\/>/g;
if (inputRe.test(code)) {
  code = code.replace(inputRe, () => selectHtml);
  changed = true;
}

// 2. まだ反応 <select> が無ければ、Note: を含む要素の直前に追加
if (!code.includes('value="X">ストライク（X）</option>')) {
  const wrapBlock = `<div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}><span style={{ fontSize: 12, fontWeight: 700 }}>反応:</span>${selectHtml}</div>\n            `;
  const noteHit = code.match(/<div[^>]*>\s*<div[^>]*>Note:<\/div>/);
  if (noteHit) {
    code = code.replace(noteHit[0], (m) => wrapBlock + m);
    changed = true;
  } else {
    const noteTextIdx = code.indexOf(">Note:<");
    if (noteTextIdx !== -1) {
      const divStart = code.lastIndexOf("<div", noteTextIdx);
      if (divStart !== -1) {
        code = code.slice(0, divStart) + wrapBlock + code.slice(divStart);
        changed = true;
      }
    }
  }
}

if (!changed) {
  console.error("反応欄の差し替え対象が見つかりませんでした");
  process.exit(1);
}

fs.writeFileSync(path, code, "utf8");
console.log("反応プルダウン化完了");
