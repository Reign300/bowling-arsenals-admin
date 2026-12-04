const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");
const normFn = `const normBallKey = (v) => String(v || "").normalize("NFKC").toLowerCase().replace(/[\\s・･\\-_（）()【】\\[\\]]+/g, "");
const pickBallImg = (obj, list) => {
  const cur = obj && (obj.imageUrl || obj.img || obj.image);
  if (typeof cur === "string" && cur.trim()) return cur.trim();
  const keys = [obj && obj.name, obj && obj.ballName, obj && obj.enName].map(normBallKey).filter(Boolean);
  const hit = Array.isArray(list) && list.find((x) => x && x.norm && keys.includes(x.norm));
  return hit ? hit.url : "";
};`;
if (!s.includes("pickBallImg")) {
  s = s.replace("const resolveMatchedBallImage", normFn + "\nconst resolveMatchedBallImage");
  s = s.replace(/imageUrl=\{\(resolveMatchedBallImage\(([^,]+),\s*ballManifestItems\)\s*\|\|\s*([^}]+)\)\}/g, "imageUrl={pickBallImg($1, ballManifestItems) || $2}");
  fs.writeFileSync("src/App.jsx", s, "utf8");
}
console.log("fix-ball-img 完了");
