const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");
const startMarker = "const normBallKey =";
const endMarker = "const resolveMatchedBallImage";
const i1 = s.indexOf(startMarker);
const i2 = s.indexOf(endMarker);
if (i1 !== -1 && i2 !== -1) {
  const safeBlock = `const normBallKey = (v) => {
  try {
    return String(v || "").normalize("NFKC").toLowerCase().replace(/[\\s・･\\-_（）()【】\\[\\]]+/g, "");
  } catch (e) {
    return "";
  }
};
const pickBallImg = (obj, list) => {
  try {
    if (!obj || typeof obj !== "object") return "";
    const cur = obj.imageUrl || obj.img || obj.image;
    if (typeof cur === "string" && cur.trim()) return cur.trim();
    const keys = [obj.name, obj.ballName, obj.enName, obj.id]
      .map(normBallKey)
      .filter(Boolean);
    if (!keys.length) return "";
    if (typeof DIRECT_BALL_IMAGE_MAP === "object" && DIRECT_BALL_IMAGE_MAP) {
      for (const k of keys) {
        if (DIRECT_BALL_IMAGE_MAP[k]) return DIRECT_BALL_IMAGE_MAP[k];
      }
    }
    if (Array.isArray(list)) {
      const exact = list.find((x) => x && x.norm && keys.includes(x.norm));
      if (exact && exact.url) return exact.url;
      const partial = list.find((x) => x && x.norm && keys.some((k) => k.includes(x.norm) || x.norm.includes(k)));
      if (partial && partial.url) return partial.url;
    }
    return "";
  } catch (e) {
    return "";
  }
};
`;
  s = s.slice(0, i1) + safeBlock + s.slice(i2);
  fs.writeFileSync("src/App.jsx", s, "utf8");
  console.log("安全化完了");
}
