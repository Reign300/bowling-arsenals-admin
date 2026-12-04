const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

// 1. 投球結果（reaction）プルダウンを追加
if (!code.includes('value="X">X（ストライク）</option>')) {
  code = code.replace(
    /(\{ ballNo: "", pos: "", spat: "", hook: "", pin: "", note: "" \})/,
    '{ ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" }'
  );

  const noteDiv = '<div style={{ marginTop: 8 }}>\n            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Note:</div>';
  const reactionDiv = [
    '<div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>',
    '  <span style={{ fontSize: 12, fontWeight: 700 }}>反応:</span>',
    '  <select value={latestAdjustRow?.reaction || ""} onChange={(e) => { const rk = latestAdjustRowKey || ADJUST_ROWS[0]; updateAdjustDraft((cur) => ({ ...cur, entries: { ...(cur.entries || createEmptyGameEntries()), [rk]: { ...(cur.entries?.[rk] || createEmptyRowEntry("")), reaction: e.target.value } } })); }} style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #94a3b8", fontSize: 12, background: "#ffffff", color: "#0f172a" }}>',
    '    <option value="">-</option>',
    '    <option value="X">X（ストライク）</option>',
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
  ].join("\n              ");

  if (code.includes(noteDiv)) {
    code = code.replace(noteDiv, () => reactionDiv + noteDiv);
  }
}

// 2. APIキー入力欄の直前に公式リンク＆取得手順ガイドを追加
if (!code.includes("aistudio.google.com/apikey")) {
  const guideBlock = [
    '<div style={{ marginTop: 6, marginBottom: 8, padding: 8, borderRadius: 8, background: "rgba(15,23,42,0.04)", border: "1px solid rgba(148,163,184,0.35)", fontSize: 11, lineHeight: 1.55 }}>',
    '  <div style={{ fontWeight: 700, marginBottom: 4 }}>APIキー取得ガイド＆公式リンク</div>',
    '  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>',
    '    <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #0284c7", background: "#e0f2fe", color: "#0369a1", fontWeight: 700, textDecoration: "none", fontSize: 11 }}>Gemini APIキー取得ページ</a>',
    '    <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #64748b", background: "#f8fafc", color: "#0f172a", fontWeight: 700, textDecoration: "none", fontSize: 11 }}>OpenAI APIキー取得ページ</a>',
    '  </div>',
    '  <div>1. 上の公式リンクを開き、アカウントでログインします。</div>',
    '  <div>2. キーを新規作成してコピーします。</div>',
    '  <div>3. 下の入力欄に貼り付けると端末に保存・維持されます。</div>',
    '</div>',
    ''
  ].join("\n            ");

  code = code.replace(
    /(\s*)<ClearableInput\s*\n\s*type="password"/,
    (_, indent) => `${indent}${guideBlock}${indent}<ClearableInput\n${indent}  type="password"`
  );
}

// 3. ボウリング場削除時の記録と再読み込み時除外を強化
const delKey = "bowling_app_deleted_venues_v1";
if (!code.includes("recordDeletedVenue")) {
  const recFn = [
    'const recordDeletedVenue = (idVal, nameVal) => {',
    '  try {',
    `    const set = new Set(JSON.parse(localStorage.getItem("${delKey}") || "[]"));`,
    '    if (idVal !== undefined && idVal !== null && String(idVal).trim() !== "") set.add("id:" + String(idVal).trim());',
    '    if (nameVal !== undefined && nameVal !== null && String(nameVal).trim() !== "") set.add("name:" + String(nameVal).trim());',
    `    localStorage.setItem("${delKey}", JSON.stringify(Array.from(set)));`,
    '  } catch (_) {}',
    '};',
    ''
  ].join("\n");

  code = code.replace(/function mergeVenuesWithDefaults\(/, () => `${recFn}function mergeVenuesWithDefaults(`);
}

code = code.replace(
  /prev\.venues\.filter\(\(x\)\s*=>\s*x\.name\s*!==\s*vName\)/g,
  'prev.venues.filter((x) => { const keep = x.name !== vName; if (!keep) recordDeletedVenue(x?.id, x?.name ?? vName); return keep; })'
);

code = code.replace(
  /prev\.venues\.filter\(\(item\)\s*=>\s*item\.id\s*!==\s*v\.id\)/g,
  'prev.venues.filter((item) => { const keep = item.id !== v.id; if (!keep) recordDeletedVenue(item?.id ?? v?.id, item?.name ?? v?.name); return keep; })'
);

fs.writeFileSync(path, code, "utf8");
console.log("3点反映完了");
