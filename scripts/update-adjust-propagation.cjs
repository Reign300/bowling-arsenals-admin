const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

const helperStart = s.indexOf("function getAmericanSideOrder(entries) {");
const helperEnd = s.indexOf("function createEmptyGameEntries() {");
if (helperStart !== -1 && helperEnd !== -1) {
  const newLogic = `const ADJUST_PROPAGATION_ORDER = ["1", "2", "4", "6", "8", "10-1", "10-2", "10-3"];

function getAmericanSideOrder(entries) {
  const e = entries || {};
  const hasAny = (k) => {
    const r = e[k];
    return Boolean(r && (String(r.ballNo || "").trim() || String(r.pos || "").trim() || String(r.spat || "").trim() || String(r.hook || "").trim()));
  };
  const twoFirst = !hasAny("1") && hasAny("2");
  const tenthKeys = ["10-1", "10-2", "10-3"];
  const redKeys = twoFirst ? ["2", "4", "6", "8", ...tenthKeys] : ["1", "3", "5", "7", "9", ...tenthKeys];
  const blueKeys = twoFirst ? ["1", "3", "5", "7", "9"] : ["2", "4", "6", "8"];
  return { redKeys, blueKeys, tenthKeys, twoFirst };
}

function applyAmericanAutoInherit(prevEntries, changedRowKey, patch) {
  const base = { ...(prevEntries || createEmptyGameEntries()) };
  const currentRow = { ...(base[changedRowKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" }), ...patch };
  base[changedRowKey] = currentRow;

  const fields = ["ballNo", "pos", "spat", "hook"];
  const orderIdx = ADJUST_PROPAGATION_ORDER.indexOf(changedRowKey);
  if (orderIdx !== -1) {
    for (let i = orderIdx + 1; i < ADJUST_PROPAGATION_ORDER.length; i++) {
      const targetKey = ADJUST_PROPAGATION_ORDER[i];
      const targetRow = { ...(base[targetKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" }) };
      let updated = false;
      for (const f of fields) {
        if (Object.prototype.hasOwnProperty.call(patch, f)) {
          const srcVal = currentRow[f];
          if (String(srcVal || "").trim() !== "") {
            targetRow[f] = srcVal;
            updated = true;
          }
        }
      }
      if (updated) {
        base[targetKey] = targetRow;
      }
    }
    return base;
  }

  const { redKeys, blueKeys } = getAmericanSideOrder(base);
  const chain = redKeys.includes(changedRowKey) ? redKeys : blueKeys.includes(changedRowKey) ? blueKeys : null;
  if (!chain) return base;

  const startPos = chain.indexOf(changedRowKey);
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
  s = s.slice(0, helperStart) + newLogic + s.slice(helperEnd);
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("アジャスト連動・逆流防止完了");
