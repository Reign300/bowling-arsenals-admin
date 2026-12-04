const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

// 1. ボール全体で RG / Diff / 2D座標を正規化するヘルパーを追加
const helper2D = `
const calcBall2DPercent = (b) => {
  const src = b || {};
  const rgVal = Number(src.rg ?? src.wSpecs?.rg ?? src.catItem?.rg);
  const diffVal = Number(src.diff ?? src.wSpecs?.diff ?? src.catItem?.diff);
  const clampPct = (v) => Math.max(8, Math.min(92, v));

  if (Number.isFinite(rgVal) && rgVal > 1.8 && rgVal < 3.2 && Number.isFinite(diffVal) && diffVal >= 0 && diffVal < 0.2) {
    // RG: 小さいほど(2.44付近)大きく/手前・大きいほど(2.60付近)奥、Diff: 大きいほど(0.060付近)曲がり幅大
    const leftPct = clampPct(((diffVal - 0.005) / (0.065 - 0.005)) * 84 + 8);
    const bottomPct = clampPct(((2.62 - rgVal) / (2.62 - 2.44)) * 84 + 8);
    return { leftPct, bottomPct };
  }

  const leftPct = Math.min(85, Math.max(14, Number(src.backendCut ?? 5) * 9));
  const bottomPct = Math.min(85, Math.max(14, Number(src.coreStrength ?? 5) * 9));
  return { leftPct, bottomPct };
};
`;

if (!code.includes("calcBall2DPercent")) {
  const anchor = "function mergeVenuesWithDefaults(";
  const idx = code.indexOf(anchor);
  if (idx !== -1) {
    code = code.slice(0, idx) + helper2D + "\n" + code.slice(idx);
  }
}

// 4636-4637行目付近の2D座標計算を全ボール共通ヘルパーへ統一
code = code.replace(
  /const leftPct = Math\.min\(85, Math\.max\(14, Number\(b\.backendCut \?\? 5\) \* 9\)\);\s*\n\s*const bottomPct = Math\.min\(85, Math\.max\(14, Number\(b\.coreStrength \?\? 5\) \* 9\)\);/,
  "const { leftPct, bottomPct } = calcBall2DPercent(b);"
);

// 2. ボール選択時に以降の空欄フレームへ自動入力（既に入力済みのボール番号は無視）
const cascadeFn = `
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
    code = code.slice(0, idx) + cascadeFn + "\n  " + code.slice(idx);
  }
}

code = code.replace(
  /(value=\{row\.ballNo\}\s*\n\s*onChange=\{)\(e\) =>\s*updateAdjustDraft\(\(\s*cur\s*\) => \(\{\s*\.\.\.cur,\s*entries:\s*\{\s*\.\.\.cur\.entries,\s*\[rowKey\]:\s*\{\s*\.\.\.row,\s*ballNo:\s*e\.target\.value\s*\},\s*\},\s*\}\)\)(\s*\})/g,
  "$1(e) => applyBallToFollowingRows(rowIdx, e.target.value)$2"
);

// 3. ストライク（X）と数字の 1〜9 を選べるプルダウンを各フレーム行に追加
if (!code.includes('value="X">ストライク（X）</option>')) {
  const rowSelectBlock = `
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#334155" }}>残ピン/反応:</span>
              <select
                value={row.pin || ""}
                onChange={(e) => updateAdjustDraft((cur) => ({ ...cur, entries: { ...(cur.entries || createEmptyGameEntries()), [rowKey]: { ...(cur.entries?.[rowKey] || createEmptyRowEntry("")), pin: e.target.value } } }))}
                style={{ padding: "3px 6px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, background: "#ffffff", color: "#0f172a" }}
              >
                <option value="">-</option>
                <option value="X">ストライク（X）</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
                <option value="6">6</option>
                <option value="7">7</option>
                <option value="8">8</option>
                <option value="9">9</option>
              </select>
            </div>`;

  const gridEndAnchor = "{CIRCLED_NUMS.map((cn) => (\n                  <option key={cn} value={cn}>\n                    {cn}（番号のみ）\n                  </option>\n                ))}\n              </select>\n            </div>";
  if (code.includes(gridEndAnchor)) {
    code = code.replace(gridEndAnchor, () => gridEndAnchor + rowSelectBlock);
  }
}

fs.writeFileSync(path, code, "utf8");
console.log("全ボール2D統一・ボール連鎖・選択肢反映完了");
