const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

const startMarker = "{proNewsItems && proNewsItems.length > 0 &&";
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

  const mobileNews = [
    "{proNewsItems && proNewsItems.length > 0 && (typeof state === \"undefined\" || !state.activeTab || state.activeTab === \"home\") && (",
    "  <div style={{ width: \"calc(100% - 32px)\", maxWidth: 360, margin: \"10px auto 86px\", padding: \"10px 12px\", borderRadius: 14, border: \"1px solid \" + ui.cardBorder, background: ui.cardBg, color: ui.text, boxSizing: \"border-box\", overflow: \"hidden\" }}>",
    "    <div style={{ display: \"flex\", justifyContent: \"space-between\", alignItems: \"center\", gap: 8, marginBottom: 8 }}>",
    "      <span style={{ fontSize: 12.5, fontWeight: 800, color: ui.text, minWidth: 0, overflow: \"hidden\", textOverflow: \"ellipsis\", whiteSpace: \"nowrap\" }}>ボウリングニュース（Pro Bowling Info）</span>",
    "      <a href=\"https://probowling.info/\" target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 11, fontWeight: 700, color: ui.accent, textDecoration: \"none\", flexShrink: 0 }}>サイトへ</a>",
    "    </div>",
    "    <div style={{ display: \"grid\", gap: 6, minWidth: 0 }}>",
    "      {proNewsItems.slice(0, 5).map((n, i) => (",
    "        <a key={i} href={n.url} target=\"_blank\" rel=\"noopener noreferrer\" style={{ display: \"block\", minWidth: 0, maxWidth: \"100%\", padding: \"6px 8px\", borderRadius: 9, border: \"1px solid \" + ui.cardBorder, background: ui.cardBg, color: ui.text, textDecoration: \"none\", boxSizing: \"border-box\" }}>",
    "          <div style={{ fontSize: 12, fontWeight: 700, color: ui.text, overflow: \"hidden\", textOverflow: \"ellipsis\", whiteSpace: \"nowrap\" }}>・{n.title}</div>",
    "          {n.date && <div style={{ fontSize: 10, color: ui.textMuted, marginTop: 2 }}>{n.date}</div>}",
    "        </a>",
    "      ))}",
    "    </div>",
    "  </div>",
    ")}"
  ].join("\n");

  s = s.slice(0, idx) + mobileNews + s.slice(endPos);
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("ニューススマホ幅適用完了");
