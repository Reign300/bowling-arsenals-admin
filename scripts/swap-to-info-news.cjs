const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

const targetTitle = "ボウリングニュース＆コンディション情報";
const titlePos = s.indexOf(targetTitle);
if (titlePos !== -1) {
  const cardStart = s.lastIndexOf("<div", titlePos);
  let depth = 0, cardEnd = cardStart;
  for (let i = cardStart; i < s.length; i++) {
    if (s.slice(i, i + 4) === "<div") depth++;
    else if (s.slice(i, i + 6) === "</div>") {
      depth--;
      if (depth === 0) { cardEnd = i + 6; break; }
    }
  }
  const infoCard = `<div style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: ui.text }}>ボウリングニュース（Pro Bowling Info）</div>
                <a href="https://probowling.info/" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, fontWeight: 700, color: ui.accent, textDecoration: "none" }}>サイトへ</a>
              </div>
              {proNewsItems && proNewsItems.length > 0 ? (
                <div style={{ display: "grid", gap: 8 }}>
                  {proNewsItems.slice(0, 5).map((n, idx) => (
                    <a key={idx} href={n.url} target="_blank" rel="noopener noreferrer" style={{ display: "block", padding: "8px 10px", borderRadius: 10, border: "1px solid " + ui.cardBorder, background: ui.subBg || "rgba(128,128,128,0.06)", color: ui.text, textDecoration: "none" }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: ui.text, lineHeight: 1.4 }}>・{n.title}</div>
                      {n.date && <div style={{ fontSize: 11, color: ui.textMuted, marginTop: 3 }}>{n.date}</div>}
                    </a>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 12.5, color: ui.textMuted }}>最新記事を読み込み中です...</div>
              )}
            </div>`;
  s = s.slice(0, cardStart) + infoCard + s.slice(cardEnd);
  fs.writeFileSync("src/App.jsx", s, "utf8");
  console.log("Pro Bowling Info 差し替え完了");
} else {
  console.log("対象カードが見つかりませんでした");
}
