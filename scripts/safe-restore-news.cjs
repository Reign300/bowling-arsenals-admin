const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");
if (!s.includes("const [proNewsItems, setProNewsItems] = useState([])")) {
  const m = s.match(/function\s+\w+\s*\([^)]*\)\s*\{/);
  if (m) {
    const idx = m.index + m[0].length;
    const hook = `
  const [proNewsItems, setProNewsItems] = useState([]);
  useEffect(() => {
    fetch("./news/probowling.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items)) setProNewsItems(d.items.slice(0, 5));
      })
      .catch(() => {});
  }, []);`;
    s = s.slice(0, idx) + hook + s.slice(idx);
  }
}
if (!s.includes("Pro Bowling Info 最新5件")) {
  const navMarker = "<nav style={styles.bottomNav}>";
  const pos = s.indexOf(navMarker);
  const block = [
    "<div style={{ margin: \"12px 16px\", padding: 12, borderRadius: 12, border: \"1px solid #334155\", background: \"rgba(15,23,42,0.88)\" }}>",
    "  <div style={{ display: \"flex\", justifyContent: \"space-between\", alignItems: \"center\", marginBottom: 8 }}>",
    "    <span style={{ fontSize: 13, fontWeight: 800 }}>ボウリングニュース（Pro Bowling Info 最新5件）</span>",
    "    <a href=\"https://probowling.info/\" target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 11, color: \"#38bdf8\" }}>サイトを開く</a>",
    "  </div>",
    "  {proNewsItems && proNewsItems.length > 0 ? (",
    "    <div style={{ display: \"grid\", gap: 6 }}>",
    "      {proNewsItems.slice(0, 5).map((n, i) => (",
    "        <a key={i} href={n.url} target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 13, color: \"#38bdf8\", textDecoration: \"none\", display: \"flex\", justifyContent: \"space-between\", gap: 8 }}>",
    "          <span style={{ overflow: \"hidden\", textOverflow: \"ellipsis\", whiteSpace: \"nowrap\" }}>・{n.title}</span>",
    "          {n.date && <span style={{ fontSize: 11, color: \"#94a3b8\", flexShrink: 0 }}>{n.date}</span>}",
    "        </a>",
    "      ))}",
    "    </div>",
    "  ) : (",
    "    <div style={{ fontSize: 12, color: \"#94a3b8\" }}>ニュースを読み込み中です。</div>",
    "  )}",
    "</div>"
  ].join("\n");
  if (pos !== -1) {
    s = s.slice(0, pos) + block + "\n" + s.slice(pos);
  }
}
fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("復元＆ニュース組み込み完了");
