const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

const helperStart = s.indexOf("function getAmericanSideOrder(entries) {");
const helperEnd = s.indexOf("function applyAmericanAutoInherit(");
if (helperStart !== -1 && helperEnd !== -1) {
  const fixedOrderFn = `function getAmericanSideOrder(entries) {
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

`;
  s = s.slice(0, helperStart) + fixedOrderFn + s.slice(helperEnd);
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("10フレ偶数側色分け修正完了");
