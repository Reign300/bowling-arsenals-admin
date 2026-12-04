const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");
const blockMarker = "{proNewsItems.length > 0 && (";
const start = s.indexOf(blockMarker);
if (start !== -1) {
  let depth = 0;
  let i = start + blockMarker.length - 1;
  for (; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")") {
      depth--;
      if (depth === 0) break;
    }
  }
  const end = i + 1;
  const block = s.slice(start, end);
  s = s.slice(0, start) + s.slice(end);
  const drawerIdx = s.indexOf("{showAdminDrawer && (");
  if (drawerIdx !== -1) {
    const closeIdx = s.indexOf("      )}", drawerIdx);
    if (closeIdx !== -1) {
      s = s.slice(0, closeIdx) + "        " + block + "\n" + s.slice(closeIdx);
    }
  }
  fs.writeFileSync("src/App.jsx", s, "utf8");
  console.log("JSX括弧位置を修正しました");
}
