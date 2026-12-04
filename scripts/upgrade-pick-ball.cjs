const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");
const marker = "const pickBallImg = (obj, list) => {";
const endMarker = "const resolveMatchedBallImage";
const startIdx = s.indexOf(marker);
const endIdx = s.indexOf(endMarker);
if (startIdx !== -1 && endIdx !== -1) {
  const nextFn = `const pickBallImg = (obj, list) => {
  const cur = obj && (obj.imageUrl || obj.img || obj.image);
  if (typeof cur === "string" && cur.trim()) return cur.trim();
  const keys = [obj && obj.name, obj && obj.ballName, obj && obj.enName]
    .map(normBallKey)
    .filter(Boolean);
  if (!Array.isArray(list) || !keys.length) return "";
  const exact = list.find((x) => x && x.norm && keys.includes(x.norm));
  if (exact && exact.url) return exact.url;
  const partial = list.find((x) => x && x.norm && keys.some((k) => k.includes(x.norm) || x.norm.includes(k)));
  return partial ? partial.url : "";
};
`;
  s = s.slice(0, startIdx) + nextFn + s.slice(endIdx);
  fs.writeFileSync("src/App.jsx", s, "utf8");
  console.log("pickBallImg 強化完了");
}
