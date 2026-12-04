const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

// 1. ボール連鎖引き継ぎ＆独立 -1/+1 関数を追加
const helpersCode = `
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

if (!code.includes("handleAdjustBallCascade")) {
  const anchor = "const updateAdjustDraft = (updater) => {";
  const idx = code.indexOf(anchor);
  if (idx !== -1) {
    const endIdx = code.indexOf("\n  };", idx);
    if (endIdx !== -1) {
      code = code.slice(0, endIdx + 4) + "\n" + helpersCode + code.slice(endIdx + 4);
    }
  }
}

// 5473行目付近の ballNo select の onChange を連鎖引き継ぎへ変更
code = code.replace(
  /(value=\{row\.ballNo\}\s*\n\s*onChange=\{)\(e\)\s*=>\s*updateAdjustDraft\(\(cur\)\s*=>\s*\(\{\s*\.\.\.cur,\s*entries:\s*\{\s*\.\.\.cur\.entries,\s*\[rowKey\]:\s*\{\s*\.\.\.row,\s*ballNo:\s*e\.target\.value\s*\}\s*\}\s*\}\)\)(\s*\})/g,
  "$1(e) => handleAdjustBallCascade(rowIdx, e.target.value)$2"
);

// 2. 5453行目付近の全体シフトボタン配列を、立ち/スパット/フックそれぞれの独立 -1/+1 操作バーに差し替え
code = code.replace(
  /\{\[\s*\{\s*label:\s*"\+1",\s*delta:\s*1\s*\},\s*\{\s*label:\s*"-1",\s*delta:\s*-1\s*\},\s*\]\.map\(\(btn\)\s*=>\s*\([\s\S]*?shiftAdjustRowFromPrev\(rowIdx,\s*btn\.delta\)[\s\S]*?\)\)\}/g,
  `(["pos", "spat", "hook"]).map((fk) => {
    const fl = fk === "pos" ? "立ち" : fk === "spat" ? "スパ" : "フック";
    return (
      <span key={fk} style={{ display: "inline-flex", alignItems: "center", gap: 2, marginRight: 4 }}>
        <span style={{ fontSize: 10, fontWeight: 700, color: "#334155" }}>{fl}</span>
        <button type="button" onClick={() => stepIndependentField(rowKey, fk, -1)} style={{ padding: "2px 5px", fontSize: 10, fontWeight: 700, borderRadius: 4, border: "1px solid #94a3b8", background: "#f1f5f9", color: "#0f172a", cursor: "pointer" }}>-1</button>
        <button type="button" onClick={() => stepIndependentField(rowKey, fk, 1)} style={{ padding: "2px 5px", fontSize: 10, fontWeight: 700, borderRadius: 4, border: "1px solid #94a3b8", background: "#f1f5f9", color: "#0f172a", cursor: "pointer" }}>+1</button>
      </span>
    );
  })`
);

// 3. 削除したボウリング場（venues）がサイトを開き直しても復活しないよう、削除済みリストを localStorage に保持・除外
const deletedVenuesKey = "bowling_app_deleted_venues_v1";
const filterHelper = `
const filterDeletedVenues = (list) => {
  if (!Array.isArray(list)) return [];
  try {
    const delSet = new Set(JSON.parse(localStorage.getItem("${deletedVenuesKey}") || "[]"));
    return list.filter((v) => !delSet.has(String(v?.id ?? "")) && !delSet.has(String(v?.name ?? v ?? "")));
  } catch (_) {
    return list;
  }
};
`;

if (!code.includes("filterDeletedVenues")) {
  code = code.replace(
    /function mergeVenuesWithDefaults\(/,
    `${filterHelper}\nfunction mergeVenuesWithDefaults(`
  );
}

code = code.replace(
  /const mergedVenues = mergeVenuesWithDefaults\(([^;]+)\);/g,
  "const mergedVenues = filterDeletedVenues(mergeVenuesWithDefaults($1));"
);

// センター削除処理が呼ばれた際にも localStorage に記録する
if (!code.includes("bowling_app_deleted_venues_v1_hook")) {
  code = code.replace(
    /(setState\(\(prev\)\s*=>\s*\(\{[\s\S]*?venues:\s*\(prev\.venues\s*\|\|\s*\[\]\)\.filter\([^\n]+\)[\s\S]*?\}\)\))/g,
    `(() => { try { const target = arguments[0]; const delId = target?.id ?? target; const delName = target?.name ?? ""; if (delId || delName) { const prevDel = JSON.parse(localStorage.getItem("${deletedVenuesKey}") || "[]"); const nextDel = Array.from(new Set([...prevDel, String(delId || ""), String(delName || "")].filter(Boolean))); localStorage.setItem("${deletedVenuesKey}", JSON.stringify(nextDel)); } } catch (_) {} return $1; })()`
  );
}

fs.writeFileSync(path, code, "utf8");
console.log("反映完了");
