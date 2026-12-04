const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

// 1. 独立操作用の関数を追加
const stepFn = `
  const stepIndependentField = (rowKey, fieldKey, delta) => {
    updateAdjustDraft((cur) => {
      const entries = cur.entries || createEmptyGameEntries();
      const targetRow = entries[rowKey] || createEmptyRowEntry("");
      const num = Number(targetRow[fieldKey]);
      const base = targetRow[fieldKey] !== "" && !Number.isNaN(num) ? num : 20;
      const next = Math.min(39, Math.max(1, base + delta));
      return {
        ...cur,
        entries: {
          ...entries,
          [rowKey]: { ...targetRow, [fieldKey]: String(next) },
        },
      };
    });
  };
`;

if (!code.includes("stepIndependentField")) {
  const anchor = "const updateAdjustDraft = (updater) => {";
  const idx = code.indexOf(anchor);
  if (idx !== -1) {
    const endIdx = code.indexOf("\n  };", idx);
    if (endIdx !== -1) {
      code = code.slice(0, endIdx + 4) + "\n" + stepFn + code.slice(endIdx + 4);
    }
  }
}

// 2. 既存のシフトボタン配列を、立ち/スパ/フック独立の -1/+1 ボタンに差し替え
const targetPattern = /\{\[\s*\{\s*label:\s*"\+5",\s*delta:\s*5\s*\},[\s\S]*?shiftAdjustRowFromPrev\(rowIdx,\s*btn\.delta\)[\s\S]*?\)\)\}/;
const replacementJSX = `{["pos", "spat", "hook"].map((fk) => {
  const fl = fk === "pos" ? "立ち" : fk === "spat" ? "スパ" : "フック";
  return (
    <span key={fk} style={{ display: "inline-flex", alignItems: "center", gap: 2, marginRight: 4 }}>
      <span style={{ fontSize: 10, fontWeight: 700, color: "#334155" }}>{fl}</span>
      <button type="button" onClick={() => stepIndependentField(rowKey, fk, -1)} style={{ padding: "2px 5px", fontSize: 10, fontWeight: 700, borderRadius: 4, border: "1px solid #94a3b8", background: "#f1f5f9", color: "#0f172a", cursor: "pointer" }}>-1</button>
      <button type="button" onClick={() => stepIndependentField(rowKey, fk, 1)} style={{ padding: "2px 5px", fontSize: 10, fontWeight: 700, borderRadius: 4, border: "1px solid #94a3b8", background: "#f1f5f9", color: "#0f172a", cursor: "pointer" }}>+1</button>
    </span>
  );
})}`;

if (targetPattern.test(code)) {
  code = code.replace(targetPattern, () => replacementJSX);
  fs.writeFileSync(path, code, "utf8");
  console.log("Step 1 完了");
} else {
  console.error("対象箇所が見つかりませんでした");
  process.exit(1);
}
