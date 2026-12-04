const fs = require("fs");
let lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);
const idx = lines.findIndex((l, i) => i >= 4985 && i <= 5000 && l.includes("ボウリングニュース"));
if (idx !== -1) {
  let start = idx;
  while (start > 0 && !lines[start].includes("<div style={styles.card}>")) start--;
  let depth = 0, end = start;
  for (let i = start; i < lines.length; i++) {
    const opens = (lines[i].match(/<div\b/g) || []).length;
    const closes = (lines[i].match(/<\/div>/g) || []).length;
    depth += opens - closes;
    if (i > start && depth <= 0) { end = i; break; }
  }
  const replacement = [
    "            <div style={styles.card}>",
    "              <div style={{ display: \"flex\", justifyContent: \"space-between\", alignItems: \"center\", marginBottom: 8 }}>",
    "                <strong style={{ fontSize: 16, color: ui.text }}>ボウリングニュース（Pro Bowling Info）</strong>",
    "                <a href=\"https://probowling.info/\" target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 12, fontWeight: 700, color: ui.accent, textDecoration: \"none\" }}>サイトへ</a>",
    "              </div>",
    "              {proNewsItems && proNewsItems.length > 0 ? (",
    "                <div style={{ display: \"grid\", gap: 8, marginTop: 10 }}>",
    "                  {proNewsItems.slice(0, 5).map((n, i) => (",
    "                    <a key={i} href={n.url} target=\"_blank\" rel=\"noopener noreferrer\" style={{ display: \"block\", padding: \"8px 10px\", borderRadius: 10, border: \"1px solid \" + ui.cardBorder, background: ui.subBg || \"rgba(128,128,128,0.06)\", color: ui.text, textDecoration: \"none\" }}>",
    "                      <div style={{ fontSize: 13, fontWeight: 700, color: ui.text, lineHeight: 1.4 }}>・{n.title}</div>",
    "                      {n.date && <div style={{ fontSize: 11, color: ui.textMuted, marginTop: 3 }}>{n.date}</div>}",
    "                    </a>",
    "                  ))}",
    "                </div>",
    "              ) : (",
    "                <div style={{ fontSize: 12, color: ui.textSub, marginTop: 8 }}>最新記事を読み込み中です...</div>",
    "              )}",
    "            </div>"
  ];
  lines.splice(start, end - start + 1, ...replacement);
  fs.writeFileSync("src/App.jsx", lines.join("\n"), "utf8");
  console.log("4991行目ニュース差し替え完了");
}
