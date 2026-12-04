const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");
const marker = "{proNewsItems.length > 0 && (";
const idx = s.indexOf(marker);
if (idx !== -1) {
  let depth = 0;
  let i = idx + marker.length - 1;
  for (; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")") {
      depth--;
      if (depth === 0) break;
    }
  }
  s = s.slice(0, idx) + s.slice(i + 1);
}
const newsCard = `{proNewsItems.length > 0 && (
        <div style={{ marginTop: 12, padding: 12, borderRadius: 12, border: \`1px solid \${ui.cardBorder}\`, background: ui.cardBg }}>
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>ボウリングニュース（Pro Bowling Info 最新5件）</div>
          <div style={{ display: "grid", gap: 6 }}>
            {proNewsItems.slice(0, 5).map((n, i) => (
              <a key={i} href={n.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: ui.accent, textDecoration: "none", display: "flex", justifyContent: "space-between", gap: 8 }}>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>・{n.title}</span>
                {n.date && <span style={{ fontSize: 11, color: ui.textMuted, flexShrink: 0 }}>{n.date}</span>}
              </a>
            ))}
          </div>
        </div>
      )}`;
const navMarker = '<nav style={styles.bottomNav}>';
const navIdx = s.indexOf(navMarker);
if (navIdx !== -1 && !s.includes("ボウリングニュース（Pro Bowling Info 最新5件）")) {
  s = s.slice(0, navIdx) + "      " + newsCard + "\n      " + s.slice(navIdx);
}
fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("App.jsx 修復完了");
