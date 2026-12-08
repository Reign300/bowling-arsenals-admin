const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

const helperBlock = `function getAmericanSideOrder(entries) {
  const e = entries || {};
  const hasAny = (k) => {
    const r = e[k];
    return Boolean(r && (String(r.ballNo || "").trim() || String(r.pos || "").trim() || String(r.spat || "").trim() || String(r.hook || "").trim()));
  };
  const twoFirst = !hasAny("1") && hasAny("2");
  const redKeys = twoFirst ? ["2", "4", "6", "8", "10-2"] : ["1", "3", "5", "7", "9", "10-1"];
  const blueKeys = twoFirst ? ["1", "3", "5", "7", "9", "10-1"] : ["2", "4", "6", "8", "10-2"];
  return { redKeys, blueKeys, twoFirst };
}

function applyAmericanAutoInherit(prevEntries, changedRowKey, patch) {
  const base = { ...(prevEntries || createEmptyGameEntries()) };
  const currentRow = { ...(base[changedRowKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" }), ...patch };
  base[changedRowKey] = currentRow;

  const { redKeys, blueKeys } = getAmericanSideOrder(base);
  const chain = redKeys.includes(changedRowKey) ? redKeys : blueKeys.includes(changedRowKey) ? blueKeys : null;
  if (!chain) return base;

  const startPos = chain.indexOf(changedRowKey);
  const fields = ["ballNo", "pos", "spat", "hook"];
  for (let i = startPos + 1; i < chain.length; i++) {
    const targetKey = chain[i];
    const targetRow = { ...(base[targetKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" }) };
    let updated = false;
    for (const f of fields) {
      const srcVal = currentRow[f];
      const dstVal = targetRow[f];
      if (String(srcVal || "").trim() !== "" && (!dstVal || String(dstVal).trim() === "" || String(dstVal).trim() === "---")) {
        targetRow[f] = srcVal;
        updated = true;
      }
    }
    if (updated) {
      base[targetKey] = targetRow;
    }
  }
  return base;
}
`;

if (!s.includes("function applyAmericanAutoInherit(")) {
  const anchor = "function createEmptyGameEntries() {";
  const aIdx = s.indexOf(anchor);
  if (aIdx !== -1) {
    s = s.slice(0, aIdx) + helperBlock + "\n" + s.slice(aIdx);
  }
}

const mapStart = "{ADJUST_ROWS.map((rowKey, rowIdx) => {";
const mapPos = s.indexOf(mapStart);
if (mapPos !== -1) {
  let depth = 0;
  let endPos = mapPos;
  for (let i = mapPos; i < s.length; i++) {
    if (s[i] === "{") depth++;
    else if (s[i] === "}") {
      depth--;
      if (depth === 0) {
        endPos = i + 1;
        break;
      }
    }
  }

  const newMapBlock = `{ADJUST_ROWS.map((rowKey, rowIdx) => {
              const row = draft.entries[rowKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" };
              const { redKeys, blueKeys } = getAmericanSideOrder(draft.entries);
              const isRedSide = redKeys.includes(rowKey);
              const isBlueSide = blueKeys.includes(rowKey);
              const sideLabel = isRedSide ? "1フレ側(赤)" : isBlueSide ? "2フレ側(青)" : "10F";
              const cardBg = isRedSide ? "#fff1f2" : isBlueSide ? "#eff6ff" : "#ffffff";
              const cardBorder = isRedSide ? "#fda4af" : isBlueSide ? "#93c5fd" : "#cbd5e1";
              const patchField = (patch) => {
                updateAdjustDraft((cur) => ({
                  ...cur,
                  entries: applyAmericanAutoInherit(cur.entries, rowKey, patch),
                }));
              };
              return (
                <div
                  key={rowKey}
                  style={{
                    background: cardBg,
                    border: "1px solid " + cardBorder,
                    borderRadius: 10,
                    padding: 6,
                    display: "grid",
                    gap: 4,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <strong style={{ fontSize: 12, color: "#0f172a" }}>{rowKey}F</strong>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 999, background: isRedSide ? "#ffe4e6" : isBlueSide ? "#dbeafe" : "#f1f5f9", color: isRedSide ? "#9f1239" : isBlueSide ? "#1e40af" : "#334155" }}>{sideLabel}</span>
                    </div>
                    <div style={{ display: "flex", gap: 3 }}>
                      {["pos", "spat", "hook"].map((fk) => {
                        const fl = fk === "pos" ? "立ち" : fk === "spat" ? "スパ" : "フック";
                        return (
                          <span key={fk} style={{ display: "inline-flex", alignItems: "center", gap: 2, marginRight: 4 }}>
                            <span style={{ fontSize: 10, fontWeight: 700, color: "#334155" }}>{fl}</span>
                            <button type="button" onClick={() => patchField({ [fk]: String((Number(row[fk]) || 20) - 1) })} style={{ padding: "2px 5px", borderRadius: 4, border: "1px solid #94a3b8", background: "#ffffff", color: "#0f172a", fontSize: 10, fontWeight: 700, cursor: "pointer" }}>-1</button>
                            <button type="button" onClick={() => patchField({ [fk]: String((Number(row[fk]) || 20) + 1) })} style={{ padding: "2px 5px", borderRadius: 4, border: "1px solid #94a3b8", background: "#ffffff", color: "#0f172a", fontSize: 10, fontWeight: 700, cursor: "pointer" }}>+1</button>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr 0.8fr 0.8fr 0.9fr", gap: 4 }}>
                    <select
                      value={row.ballNo}
                      onChange={(e) => patchField({ ballNo: e.target.value })}
                      style={{ padding: "5px 4px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, minWidth: 0, background: "#ffffff", color: "#0f172a" }}
                    >
                      <option value="">Ball</option>
                      {adjustTenBalls.map((bName, i) =>
                        bName ? (
                          <option key={i} value={\`\${CIRCLED_NUMS[i]}\${bName}\`}>
                            {CIRCLED_NUMS[i]} {bName}
                          </option>
                        ) : null
                      )}
                      {CIRCLED_NUMS.map((cn) => (
                        <option key={cn} value={cn}>
                          {cn} (番号のみ)
                        </option>
                      ))}
                    </select>
                    <input
                      value={row.pos}
                      placeholder="立ち"
                      onChange={(e) => patchField({ pos: e.target.value })}
                      style={{ padding: "5px 4px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, textAlign: "center", minWidth: 0, background: "#ffffff", color: "#0f172a" }}
                    />
                    <input
                      value={row.spat}
                      placeholder="スパ"
                      onChange={(e) => patchField({ spat: e.target.value })}
                      style={{ padding: "5px 4px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, textAlign: "center", minWidth: 0, background: "#ffffff", color: "#0f172a" }}
                    />
                    <input
                      value={row.hook}
                      placeholder="フック"
                      onChange={(e) => patchField({ hook: e.target.value })}
                      style={{ padding: "5px 4px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, textAlign: "center", minWidth: 0, background: "#ffffff", color: "#0f172a" }}
                    />
                    <select
                      value={row.pin || ""}
                      onChange={(e) => patchField({ pin: e.target.value })}
                      style={{ padding: "5px 4px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, minWidth: 0, background: "#ffffff", color: "#0f172a" }}
                    >
                      <option value="">残ピン</option>
                      <option value="X">ストライク (X)</option>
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
                  <input
                    value={row.note}
                    placeholder="フレームメモ（ポケット厚め・薄め・7番タップ等）"
                    onChange={(e) => patchField({ note: e.target.value })}
                    style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #e2e8f0", fontSize: 11, width: "100%", boxSizing: "border-box", background: "#ffffff", color: "#0f172a" }}
                  />
                </div>
              );
            })}`;

  s = s.slice(0, mapPos) + newMapBlock + s.slice(endPos);
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("アジャストシート改修完了");
