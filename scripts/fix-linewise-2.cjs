const fs = require("fs");
const path = "src/App.jsx";
const lines = fs.readFileSync(path, "utf8").split(/\r?\n/);

// 1. applyBallToFollowingRows 関数を stepIndependentField の直前に追加（未追加の場合のみ）
if (!lines.some((l) => l.includes("applyBallToFollowingRows"))) {
  const stepIdx = lines.findIndex((l) => l.includes("const stepIndependentField = (rowKey, fieldKey, delta) => {"));
  if (stepIdx !== -1) {
    lines.splice(
      stepIdx,
      0,
      "  const applyBallToFollowingRows = (startIdx, ballVal) => {",
      "    updateAdjustDraft((cur) => {",
      "      const nextEntries = { ...(cur.entries || createEmptyGameEntries()) };",
      "      const startKey = ADJUST_ROWS[startIdx];",
      "      if (!startKey) return cur;",
      "      const baseRow = nextEntries[startKey] || createEmptyRowEntry(\"\");",
      "      nextEntries[startKey] = { ...baseRow, ballNo: ballVal };",
      "      for (let i = startIdx + 1; i < ADJUST_ROWS.length; i++) {",
      "        const rk = ADJUST_ROWS[i];",
      "        const targetRow = nextEntries[rk] || createEmptyRowEntry(\"\");",
      "        if (!targetRow.ballNo || String(targetRow.ballNo).trim() === \"\") {",
      "          nextEntries[rk] = { ...targetRow, ballNo: ballVal };",
      "        }",
      "      }",
      "      return { ...cur, entries: nextEntries };",
      "    });",
      "  };",
      ""
    );
  }
}

// 2. value={row.ballNo} の直後にある onChange={(e) => { ... }} ブロックを連鎖引き継ぎへ差し替え
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes("value={row.ballNo}")) {
    const onChangeIdx = lines.findIndex((l, idx) => idx > i && l.includes("onChange={(e) =>"));
    if (onChangeIdx !== -1 && onChangeIdx < i + 6) {
      let depth = 0;
      let started = false;
      let endIdx = onChangeIdx;
      for (let j = onChangeIdx; j < Math.min(lines.length, onChangeIdx + 15); j++) {
        for (const ch of lines[j]) {
          if (ch === "{") { depth++; started = true; }
          if (ch === "}") depth--;
        }
        if (started && depth === 0) {
          endIdx = j;
          break;
        }
      }
      const indent = lines[onChangeIdx].match(/^\s*/)[0];
      lines.splice(
        onChangeIdx,
        endIdx - onChangeIdx + 1,
        `${indent}onChange={(e) => applyBallToFollowingRows(rowIdx, e.target.value)}`
      );
      break;
    }
  }
}

// 3. 残ピン（ストライク X と 1〜9）のプルダウンを row.ballNo の <select> 閉じタグ直後に追加
const joinedCheck = lines.join("\n");
if (!joinedCheck.includes('value="X">ストライク（X）</option>')) {
  const ballLineIdx = lines.findIndex((l) => l.includes("value={row.ballNo}"));
  if (ballLineIdx !== -1) {
    const closeSelIdx = lines.findIndex((l, idx) => idx > ballLineIdx && l.includes("</select>"));
    if (closeSelIdx !== -1) {
      const indent = lines[closeSelIdx].match(/^\s*/)[0];
      const pinLines = [
        `${indent}<div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>`,
        `${indent}  <span style={{ fontSize: 10, fontWeight: 700, color: "#334155" }}>残ピン:</span>`,
        `${indent}  <select value={row.pin || ""} onChange={(e) => updateAdjustDraft((cur) => ({ ...cur, entries: { ...(cur.entries || createEmptyGameEntries()), [rowKey]: { ...(cur.entries?.[rowKey] || createEmptyRowEntry("")), pin: e.target.value } } }))} style={{ padding: "3px 6px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, background: "#ffffff", color: "#0f172a" }}>`,
        `${indent}    <option value="">-</option>`,
        `${indent}    <option value="X">ストライク（X）</option>`,
        `${indent}    <option value="1">1</option>`,
        `${indent}    <option value="2">2</option>`,
        `${indent}    <option value="3">3</option>`,
        `${indent}    <option value="4">4</option>`,
        `${indent}    <option value="5">5</option>`,
        `${indent}    <option value="6">6</option>`,
        `${indent}    <option value="7">7</option>`,
        `${indent}    <option value="8">8</option>`,
        `${indent}    <option value="9">9</option>`,
        `${indent}  </select>`,
        `${indent}</div>`
      ];
      lines.splice(closeSelIdx + 1, 0, ...pinLines);
    }
  }
}

fs.writeFileSync(path, lines.join("\n"), "utf8");
console.log("行単位の更新完了");
