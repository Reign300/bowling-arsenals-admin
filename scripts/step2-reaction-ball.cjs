const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

// 1. ボール連鎖引き継ぎ関数を追加
const cascadeFn = `
  const handleAdjustBallCascade = (rowIdx, selectedBallVal) => {
    updateAdjustDraft((cur) => {
      const nextEntries = { ...(cur.entries || createEmptyGameEntries()) };
      const currentKey = ADJUST_ROWS[rowIdx];
      const currentRow = nextEntries[currentKey] || createEmptyRowEntry("");
      nextEntries[currentKey] = { ...currentRow, ballNo: selectedBallVal };
      for (let i = rowIdx + 1; i < ADJUST_ROWS.length; i++) {
        const rk = ADJUST_ROWS[i];
        const targetRow = nextEntries[rk] || createEmptyRowEntry("");
        if (!targetRow.ballNo) {
          nextEntries[rk] = { ...targetRow, ballNo: selectedBallVal };
        }
      }
      return { ...cur, entries: nextEntries };
    });
  };
`;

if (!code.includes("handleAdjustBallCascade")) {
  const anchor = "const stepIndependentField = (rowKey, fieldKey, delta) => {";
  const idx = code.indexOf(anchor);
  if (idx !== -1) {
    code = code.slice(0, idx) + cascadeFn + "\n  " + code.slice(idx);
  }
}

// 2. ballNo の onChange を連鎖引き継ぎへ差し替え
code = code.replace(
  /(value=\{row\.ballNo\}\s*\n\s*onChange=\{)\(e\)\s*=>\s*updateAdjustDraft\(\(cur\)\s*=>\s*\(\{\s*\.\.\.cur,\s*entries:\s*\{\s*\.\.\.cur\.entries,\s*\[rowKey\]:\s*\{\s*\.\.\.row,\s*ballNo:\s*e\.target\.value\s*\}\s*\}\s*\}\)\)(\s*\})/g,
  "$1(e) => handleAdjustBallCascade(rowIdx, e.target.value)$2"
);

// 3. 5528行目付近の Note ブロック直前に、反応（X と 1〜9）のプルダウンを追加
if (!code.includes('value="X">X（ストライク）</option>')) {
  const targetAnchor = '<div style={{ marginTop: 8 }}>\n            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Note:</div>';
  const reactionBlock = `<div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700 }}>反応:</span>
              <select
                value={latestAdjustRow?.reaction || ""}
                onChange={(e) => {
                  const targetKey = latestAdjustRowKey || ADJUST_ROWS[0];
                  updateAdjustDraft((cur) => ({
                    ...cur,
                    entries: {
                      ...(cur.entries || createEmptyGameEntries()),
                      [targetKey]: {
                        ...(cur.entries?.[targetKey] || createEmptyRowEntry("")),
                        reaction: e.target.value,
                      },
                    },
                  }));
                }}
                style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #94a3b8", fontSize: 12, background: "#ffffff", color: "#0f172a" }}
              >
                <option value="">-</option>
                <option value="X">X（ストライク）</option>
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
            </div>
            `;
  if (code.includes(targetAnchor)) {
    code = code.replace(targetAnchor, () => reactionBlock + targetAnchor);
  }
}

fs.writeFileSync(path, code, "utf8");
console.log("Step 2 完了");
