const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");
const target = "function BallAvatar({ imageUrl, label, size = 46, ui }) {\n  const [imgErr, setImgErr] = useState(false);";
const replacement = `function BallAvatar({ imageUrl, label, size = 46, ui }) {
  const [imgErr, setImgErr] = useState(false);
  const [tryIdx, setTryIdx] = useState(0);
  const candidates = React.useMemo(() => {
    if (!imageUrl) return [];
    const list = [imageUrl];
    if (imageUrl.startsWith("./")) list.push(imageUrl.slice(2));
    if (imageUrl.startsWith("/")) list.push("." + imageUrl);
    return Array.from(new Set(list));
  }, [imageUrl]);`;
if (s.includes(target) && !s.includes("const candidates = React.useMemo")) {
  s = s.replace(target, replacement);
  s = s.replace("setImgErr(false);", "setImgErr(false);\n    setTryIdx(0);");
  s = s.replace("src={imageUrl}", "src={candidates[tryIdx] || imageUrl}");
  s = s.replace(
    "onError={() => setImgErr(true)}",
    "onError={() => { if (tryIdx + 1 < candidates.length) { setTryIdx(tryIdx + 1); } else { setImgErr(true); } }}"
  );
  fs.writeFileSync("src/App.jsx", s, "utf8");
  console.log("BallAvatar フォールバック更新完了");
} else {
  console.log("更新対象の確認が必要");
}
