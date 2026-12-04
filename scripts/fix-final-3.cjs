const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

// 1. ボール全体で RG / Diff を一貫照合する 2D 座標関数を更新
const calcFn = `const calcBall2DPercent = (b) => {
  const src = b || {};
  const rgVal = Number(src.rg ?? src.wSpecs?.rg ?? src.catItem?.rg);
  const diffVal = Number(src.diff ?? src.wSpecs?.diff ?? src.catItem?.diff);
  const clampPct = (v) => Math.max(8, Math.min(92, v));

  if (Number.isFinite(rgVal) && rgVal > 1.8 && rgVal < 3.2 && Number.isFinite(diffVal) && diffVal >= 0 && diffVal < 0.2) {
    // 横軸(leftPct): Diffが大きいほど右へ(0.010〜0.060)、縦軸(bottomPct): RGが小さいほど上/奥・大きいほど下/手前(2.44〜2.60)
    const leftPct = clampPct(((diffVal - 0.01) / (0.06 - 0.01)) * 84 + 8);
    const bottomPct = clampPct(((2.6 - rgVal) / (2.6 - 2.44)) * 84 + 8);
    return { leftPct, bottomPct };
  }

  const leftPct = Math.min(85, Math.max(14, Number(src.backendCut ?? 5) * 9));
  const bottomPct = Math.min(85, Math.max(14, Number(src.coreStrength ?? 5) * 9));
  return { leftPct, bottomPct };
};`;

if (/const calcBall2DPercent = [\s\S]*?\n\};/.test(code)) {
  code = code.replace(/const calcBall2DPercent = [\s\S]*?\n\};/, () => calcFn);
}

// 2. ボール選択時に以降の空欄フレームへ自動入力（既にボール番号が入っているフレームは無視）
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
  /onChange=\{\(e\) =>\s*\n\s*updateAdjustDraft\(\(\s*cur\s*\) => \(\{\s*\n\s*\.\.\.cur,\s*\n\s*entries:\s*\{\s*\.\.\.cur\.entries,\s*\[rowKey\]:\s*\{\s*\.\.\.row,\s*ballNo:\s*e\.target\.value\s*\},\s*\n\s*\},\s*\n\s*\}\)\),\s*\n\s*\}/g,
  "onChange={(e) => applyBallToFollowingRows(rowIdx, e.target.value)}"
);

// 3. 各フレーム行に「ストライク（X）」と「1〜9」を選べる残ピン/反応プルダウンを確実に追加
if (!code.includes('value="X">ストライク（X）</option>')) {
  const marker = 'value={row.ballNo}';
  const mIdx = code.indexOf(marker);
  if (mIdx !== -1) {
    const closeSelectIdx = code.indexOf("</select>", mIdx);
    if (closeSelectIdx !== -1) {
      const closeDivIdx = code.indexOf("</div>", closeSelectIdx);
      if (closeDivIdx !== -1) {
        const pinSelectBlock = `\n            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}><span style={{ fontSize: 10, fontWeight: 700, color: "#334155" }}>残ピン:</span><select value={row.pin || ""} onChange={(e) => updateAdjustDraft((cur) => ({ ...cur, entries: { ...(cur.entries || createEmptyGameEntries()), [rowKey]: { ...(cur.entries?.[rowKey] || createEmptyRowEntry("")), pin: e.target.value } } }))} style={{ padding: "3px 6px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, background: "#ffffff", color: "#0f172a" }}><option value="">-</option><option value="X">ストライク（X）</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option><option value="7">7</option><option value="8">8</option><option value="9">9</option></select></div>`;
        code = code.slice(0, closeDivIdx + 6) + pinSelectBlock + code.slice(closeDivIdx + 6);
      }
    }
  }
}

fs.writeFileSync(path, code, "utf8");
console.log("3点反映完了");
