const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

// 既存の反応ブロックがあれば一旦削除
code = code.replace(
  /<div style=\{\{\s*display:\s*"flex",\s*alignItems:\s*"center",\s*gap:\s*6,\s*marginTop:\s*8\s*\}\}>\s*<span style=\{\{\s*fontSize:\s*12,\s*fontWeight:\s*700\s*\}\}>反応:<\/span>[\s\S]*?<\/select>\s*<\/div>\s*/g,
  ""
);

// 改行や空白の差を吸収して Note: 見出しブロックの直前に挿入
const anchorRe = /(<div style=\{\{\s*marginTop:\s*8\s*\}\}>\s*<div style=\{\{\s*fontSize:\s*12,\s*fontWeight:\s*700,\s*marginBottom:\s*4\s*\}\}>Note:<\/div>)/;

if (!anchorRe.test(code)) {
  console.error("Note: の直前アンカーが見つかりませんでした");
  process.exit(1);
}

const reactionBlock = [
  '<div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>',
  '  <span style={{ fontSize: 12, fontWeight: 700 }}>反応:</span>',
  '  <select value={latestAdjustRow?.reaction || ""} onChange={(e) => { const rk = latestAdjustRowKey || ADJUST_ROWS[0]; updateAdjustDraft((cur) => ({ ...cur, entries: { ...(cur.entries || createEmptyGameEntries()), [rk]: { ...(cur.entries?.[rk] || createEmptyRowEntry("")), reaction: e.target.value } } })); }} style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #94a3b8", fontSize: 12, background: "#ffffff", color: "#0f172a" }}>',
  '    <option value="">-</option>',
  '    <option value="X">ストライク（X）</option>',
  '    <option value="1">1</option>',
  '    <option value="2">2</option>',
  '    <option value="3">3</option>',
  '    <option value="4">4</option>',
  '    <option value="5">5</option>',
  '    <option value="6">6</option>',
  '    <option value="7">7</option>',
  '    <option value="8">8</option>',
  '    <option value="9">9</option>',
  '  </select>',
  '</div>',
  ''
].join("\n");

code = code.replace(anchorRe, (m) => reactionBlock + m);
fs.writeFileSync(path, code, "utf8");
console.log("反応プルダウン（ストライク・1〜9）更新完了");
