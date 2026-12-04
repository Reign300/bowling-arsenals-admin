const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

if (code.includes('value="X">ストライク（X）</option>')) {
  console.log("すでにストライク（X）・1〜9のプルダウンが反映されています");
  process.exit(0);
}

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

const wrapBlock = `<div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}><span style={{ fontSize: 12, fontWeight: 700 }}>反応:</span>${selectHtml}</div>\n            `;

const noteHit = code.match(/<div[^>]*>\s*<div[^>]*>Note:<\/div>/);
if (!noteHit) {
  console.error("Note: ブロックが見つかりませんでした");
  process.exit(1);
}

code = code.replace(noteHit[0], (m) => wrapBlock + m);
fs.writeFileSync(path, code, "utf8");
console.log("反応プルダウン反映完了");
