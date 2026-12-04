const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");
const helper = `const resolveAnyImgSrc = (rawUrl, ballObj, list) => {
  const picked = pickBallImg(ballObj, list);
  const u = (typeof picked === "string" && picked.trim()) ? picked.trim() : (typeof rawUrl === "string" ? rawUrl.trim() : "");
  return u;
};`;
if (!s.includes("resolveAnyImgSrc")) {
  s = s.replace("const resolveMatchedBallImage", helper + "\nconst resolveMatchedBallImage");
}
fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("残りのimg更新完了");
