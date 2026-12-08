const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

const startMarker = "const ODD_ADJUST_CHAIN =";
const endMarker = "function createEmptyGameEntries() {";
const sIdx = s.indexOf(startMarker);
const eIdx = s.indexOf(endMarker);

if (sIdx !== -1 && eIdx !== -1) {
  const cleanBlock = `const ODD_ADJUST_CHAIN = ["1", "3", "5", "7", "9"];
const EVEN_ADJUST_CHAIN = ["2", "4", "6", "8", "10-1", "10-2", "10-3"];

function getAmericanSideOrder(entries) {
  const e = entries || {};
  const hasAny = (k) => {
    const r = e[k];
    return Boolean(r && (String(r.ballNo || "").trim() || String(r.pos || "").trim() || String(r.spat || "").trim() || String(r.hook || "").trim()));
  };
  const twoFirst = !hasAny("1") && hasAny("2");
  const oddKeys = ["1", "3", "5", "7", "9"];
  const evenKeys = ["2", "4", "6", "8", "10-1", "10-2", "10-3"];
  const redKeys = twoFirst ? evenKeys : oddKeys;
  const blueKeys = twoFirst ? oddKeys : evenKeys;
  return { redKeys, blueKeys, twoFirst };
}

function applyAmericanAutoInherit(prevEntries, changedRowKey, patch) {
  const base = { ...(prevEntries || createEmptyGameEntries()) };
  const prevRow = base[changedRowKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" };
  const currentRow = { ...prevRow, ...patch };
  base[changedRowKey] = currentRow;

  const chain = ODD_ADJUST_CHAIN.includes(changedRowKey)
    ? ODD_ADJUST_CHAIN
    : EVEN_ADJUST_CHAIN.includes(changedRowKey)
      ? EVEN_ADJUST_CHAIN
      : null;

  if (!chain) return base;

  const startPos = chain.indexOf(changedRowKey);
  const fields = ["ballNo", "pos", "spat", "hook"];

  for (let i = startPos + 1; i < chain.length; i++) {
    const targetKey = chain[i];
    const targetRow = { ...(base[targetKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" }) };
    let changed = false;

    for (const f of fields) {
      if (!Object.prototype.hasOwnProperty.call(patch, f)) continue;
      const nextVal = currentRow[f];
      const prevVal = prevRow[f];
      const curTargetVal = targetRow[f];

      const isTargetEmptyOrInherited =
        String(curTargetVal || "").trim() === "" ||
        String(curTargetVal || "").trim() === "---" ||
        curTargetVal === prevVal;

      if (isTargetEmptyOrInherited && curTargetVal !== nextVal) {
        targetRow[f] = nextVal;
        changed = true;
      }
    }

    if (changed) {
      base[targetKey] = targetRow;
    }
  }

  return base;
}

`;
  s = s.slice(0, sIdx) + cleanBlock + s.slice(eIdx);
  fs.writeFileSync("src/App.jsx", s, "utf8");
  console.log("連動・クリア・入力途切れ防止の更新完了");
}
