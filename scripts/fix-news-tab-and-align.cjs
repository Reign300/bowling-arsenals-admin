const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

const startMarker = "{proNewsItems && proNewsItems.length > 0 && (";
const idx = s.indexOf(startMarker);
if (idx !== -1) {
  let depth = 0;
  let endPos = idx;
  for (let i = idx; i < s.length; i++) {
    if (s[i] === "{") depth++;
    else if (s[i] === "}") {
      depth--;
      if (depth === 0) {
        endPos = i + 1;
        break;
      }
    }
  }

  const alignedHomeNews = [
    "{proNewsItems && proNewsItems.length > 0 && (typeof state === \"undefined\" || !state.activeTab || state.activeTab === \"home\") && (",
    "  <div style={{ width: \"100%\", maxWidth: \"100%\", margin: \"12px 0 16px\", padding: 14, borderRadius: 14, border: \"1px solid \" + ui.cardBorder, background: ui.cardBg, color: ui.text, boxSizing: \"border-box\" }}>",
    "    <div style={{ display: \"flex\", justifyContent: \"space-between\", alignItems: \"center\", marginBottom: 8 }}>",
    "      <span style={{ fontSize: 13.5, fontWeight: 800, color: ui.text }}>ボウリングニュース（Pro Bowling Info）</span>",
    "      <a href=\"https://probowling.info/\" target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 11.5, fontWeight: 700, color: ui.accent, textDecoration: \"none\" }}>サイトへ</a>",
    "    </div>",
    "    <div style={{ display: \"grid\", gap: 6 }}>",
    "      {proNewsItems.slice(0, 5).map((n, i) => (",
    "        <a key={i} href={n.url} target=\"_blank\" rel=\"noopener noreferrer\" style={{ display: \"block\", padding: \"7px 10px\", borderRadius: 10, border: \"1px solid \" + ui.cardBorder, background: ui.cardBg, color: ui.text, textDecoration: \"none\" }}>",
    "          <div style={{ fontSize: 12.5, fontWeight: 700, color: ui.text, overflow: \"hidden\", textOverflow: \"ellipsis\", whiteSpace: \"nowrap\" }}>・{n.title}</div>",
    "          {n.date && <div style={{ fontSize: 10.5, color: ui.textMuted, marginTop: 2 }}>{n.date}</div>}",
    "        </a>",
    "      ))}",
    "    </div>",
    "  </div>",
    ")}"
  ].join("\n");

  s = s.slice(0, idx) + alignedHomeNews + s.slice(endPos);
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("ホーム限定・幅統一完了");
