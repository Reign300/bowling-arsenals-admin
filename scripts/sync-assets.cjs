const fs = require("fs");
const path = require("path");
const https = require("https");

const norm = (s) =>
  String(s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・･\-_（）()【】\[\]]+/g, "");

// 1. ボール画像マップを src/data/ballImages.generated.js に出力
const ballsDir = path.join("public", "balls");
const exts = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const files = fs.existsSync(ballsDir)
  ? fs.readdirSync(ballsDir).filter((f) => exts.has(path.extname(f).toLowerCase()))
  : [];

const imageMap = {};
for (const f of files) {
  const base = path.basename(f, path.extname(f));
  imageMap[norm(base)] = "./balls/" + encodeURIComponent(f);
}

fs.writeFileSync(
  path.join("src", "data", "ballImages.generated.js"),
  `// Auto-generated from public/balls\nexport const GENERATED_BALL_IMAGES = ${JSON.stringify(imageMap, null, 2)};\n`,
  "utf8"
);
console.log("ボール画像マップ生成完了:", Object.keys(imageMap).length + "件");

// 2. probowling.info から最新5件を取得して public/news/probowling.json に保存
function fetchText(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": "bowling-app-news-fetcher/1.0" } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(fetchText(res.headers.location));
        }
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => resolve(data));
      })
      .on("error", reject);
  });
}

(async () => {
  try {
    const xml = await fetchText("https://probowling.info/feed/");
    const items = [];
    const blocks = xml.split("<item>").slice(1, 6);
    for (const b of blocks) {
      const title = (b.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/) ||
        b.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "";
      const link = (b.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || "";
      const pubDate = (b.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || "";
      if (title && link) {
        items.push({
          title: title.trim(),
          url: link.trim(),
          date: pubDate ? new Date(pubDate).toLocaleDateString("ja-JP") : "",
        });
      }
    }
    if (items.length > 0) {
      fs.writeFileSync(
        path.join("public", "news", "probowling.json"),
        JSON.stringify({ updatedAt: new Date().toISOString(), items }, null, 2),
        "utf8"
      );
      console.log("Pro Bowling Info ニュース取得完了:", items.length + "件");
    }
  } catch (e) {
    console.log("ニュース取得スキップ（オフライン等）:", e.message);
  }
})();
