const fs = require("fs");
const path = require("path");
const https = require("https");

const norm = (s) =>
  String(s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・･\-_（）()【】\[\]]+/g, "");

const ballsDir = path.join("public", "balls");
const exts = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const files = fs.existsSync(ballsDir)
  ? fs.readdirSync(ballsDir).filter((f) => exts.has(path.extname(f).toLowerCase()))
  : [];
const imageMap = {};
for (const f of files) {
  imageMap[norm(path.basename(f, path.extname(f)))] = "./balls/" + encodeURIComponent(f);
}
fs.writeFileSync(
  path.join("src", "data", "ballImages.generated.js"),
  `export const GENERATED_BALL_IMAGES = ${JSON.stringify(imageMap, null, 2)};\n`,
  "utf8"
);

function fetchUrl(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 5) return reject(new Error("Too many redirects"));
    https
      .get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const next = new URL(res.headers.location, url).toString();
          return resolve(fetchUrl(next, redirects + 1));
        }
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => resolve({ status: res.statusCode, body: data }));
      })
      .on("error", reject);
  });
}

const decodeHtml = (str) =>
  String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

(async () => {
  let items = [];
  try {
    const api = await fetchUrl("https://probowling.info/wp-json/wp/v2/posts?per_page=5");
    if (api.status === 200) {
      const posts = JSON.parse(api.body);
      if (Array.isArray(posts)) {
        items = posts.slice(0, 5).map((p) => ({
          title: decodeHtml(p?.title?.rendered),
          url: p?.link || "",
          date: p?.date ? new Date(p.date).toLocaleDateString("ja-JP") : "",
        })).filter((x) => x.title && x.url);
      }
    }
  } catch (e) {}

  if (items.length === 0) {
    try {
      const rss = await fetchUrl("https://probowling.info/feed/");
      const blocks = rss.body.split(/<item[\s>]/i).slice(1, 6);
      for (const b of blocks) {
        const title = decodeHtml((b.match(/<title>([\s\S]*?)<\/title>/i) || [])[1]);
        const link = decodeHtml((b.match(/<link>([\s\S]*?)<\/link>/i) || [])[1]);
        const pubDate = decodeHtml((b.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1]);
        if (title && link) {
          items.push({
            title,
            url: link,
            date: pubDate ? new Date(pubDate).toLocaleDateString("ja-JP") : "",
          });
        }
      }
    } catch (e) {}
  }

  if (items.length === 0) {
    try {
      const html = await fetchUrl("https://probowling.info/");
      const seen = new Set();
      const re = /<a[^>]+href=["'](https:\/\/probowling\.info\/[^"'#?]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
      let m;
      while ((m = re.exec(html.body)) && items.length < 5) {
        const url = m[1];
        const title = decodeHtml(m[2]);
        if (title.length >= 8 && !seen.has(url) && !/\/(category|tag|page|feed|author)\//.test(url)) {
          seen.add(url);
          items.push({ title, url, date: "" });
        }
      }
    } catch (e) {}
  }

  fs.mkdirSync(path.join("public", "news"), { recursive: true });
  fs.writeFileSync(
    path.join("public", "news", "probowling.json"),
    JSON.stringify({ updatedAt: new Date().toISOString(), items }, null, 2),
    "utf8"
  );
  console.log("Pro Bowling Info ニュース取得完了:", items.length + "件");
  items.forEach((x, i) => console.log((i + 1) + ".", x.title, x.url));
})();
