const fs = require("fs");
const path = require("path");
const ballsDir = "public/balls";
const exts = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const norm = (s) => String(s || "").normalize("NFKC").toLowerCase().replace(/[\s・･\-_（）()【】\[\]]+/g, "");
const files = fs.existsSync(ballsDir)
  ? fs.readdirSync(ballsDir).filter((f) => exts.has(path.extname(f).toLowerCase()))
  : [];
const mapEntries = files.map((f) => {
  const base = path.basename(f, path.extname(f));
  return [norm(base), "./balls/" + encodeURIComponent(f)];
});

let appCode = fs.readFileSync("src/App.jsx", "utf8");
const directConst = `const DIRECT_BALL_IMAGE_MAP = ${JSON.stringify(Object.fromEntries(mapEntries))};
const resolveDirectBallImage = (obj, list) => {
  const cur = obj && (obj.imageUrl || obj.img || obj.image);
  if (typeof cur === "string" && cur.trim()) return cur.trim();
  const keys = [obj && obj.name, obj && obj.ballName, obj && obj.enName, obj && obj.id]
    .map(norm)
    .filter(Boolean);
  for (const k of keys) {
    if (DIRECT_BALL_IMAGE_MAP[k]) return DIRECT_BALL_IMAGE_MAP[k];
  }
  const hit = Array.isArray(list) && list.find((x) => x && x.norm && keys.includes(x.norm));
  return hit ? hit.url : "";
};`;

if (!appCode.includes("DIRECT_BALL_IMAGE_MAP")) {
  appCode = appCode.replace(
    "const pickBallImg = (obj, list) => {",
    directConst + "\nconst pickBallImg = (obj, list) => {\n  const d = resolveDirectBallImage(obj, list);\n  if (d) return d;"
  );
  fs.writeFileSync("src/App.jsx", appCode, "utf8");
}
console.log("直接画像紐づけ完了:", files.length + "件");
