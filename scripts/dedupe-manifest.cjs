const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");
const marker = 'fetch("./balls/manifest.json"';
let idx = s.indexOf(marker);
if (idx !== -1) {
  const second = s.indexOf(marker, idx + marker.length);
  if (second !== -1) {
    const start = s.lastIndexOf("useEffect", second);
    const end = s.indexOf("}, []);", second);
    if (start !== -1 && end !== -1) {
      s = s.slice(0, start) + s.slice(end + 6);
      fs.writeFileSync("src/App.jsx", s, "utf8");
      console.log("重複fetch整理完了");
    }
  } else {
    console.log("重複なし（1件のみ）");
  }
}
