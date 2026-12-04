const fs = require("fs");
const path = require("path");

const ballsDir = path.join("public", "balls");
if (!fs.existsSync(ballsDir)) {
  fs.mkdirSync(ballsDir, { recursive: true });
}

const exts = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const files = fs.readdirSync(ballsDir).filter((f) => exts.has(path.extname(f).toLowerCase()));

const normalize = (s) =>
  String(s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・･\-_（）()【】\[\]]+/g, "");

const items = files.map((file) => {
  const baseName = path.basename(file, path.extname(file));
  return {
    file,
    url: `/balls/${encodeURIComponent(file)}`,
    name: baseName,
    norm: normalize(baseName),
  };
});

fs.writeFileSync(path.join(ballsDir, "manifest.json"), JSON.stringify({ items }, null, 2), "utf8");
console.log(`manifest.json 生成完了: ${items.length}件`);
