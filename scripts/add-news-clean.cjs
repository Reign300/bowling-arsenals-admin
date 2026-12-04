const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");
if (!s.includes("const [proNewsItems, setProNewsItems] = useState([])")) {
  const hookMarker = "const [ballManifestItems, setBallManifestItems] = useState([]);";
  const hookCode = hookMarker + `
  const [proNewsItems, setProNewsItems] = useState([]);
  useEffect(() => {
    fetch("./news/probowling.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items)) setProNewsItems(d.items.slice(0, 5));
      })
      .catch(() => {});
  }, []);`;
  if (s.includes(hookMarker)) {
    s = s.replace(hookMarker, hookCode);
  }
}
if (!s.includes("Pro Bowling Info 最新5件")) {
  const navMarker = "<nav style={styles.bottomNav}>";
  const pos = s.indexOf(navMarker);
  if (pos !== -1) {
    const jsx = [
      "{proNewsItems && proNewsItems.length > 0 && (",
      "  <div style={{ margin: \"12px 16px\", padding: 12, borderRadius: 12, border: \"1px solid #334155\", background: \"rgba(15,23,42,0.88)\" }}>",
      "    <div style={{ display: \"flex\", justifyContent: \"space-between\", alignItems: \"center\", marginBottom: 8 }}>",
      "      <span style={{ fontSize: 13, fontWeight: 800 }}>ボウリングニュース（Pro Bowling Info 最新5件）</span>",
      "      <a href=\"https://probowling.info/\" target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 11, color: \"#38bdf8\" }}>サイトを開く</a>",
      "    </div>",
      "    <div style={{ display: \"grid\", gap: 6 }}>",
      "      {proNewsItems.slice(0, 5).map((n, i) => (",
      "        <a key={i} href={n.url} target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 13, color: \"#38bdf8\", textDecoration: \"none\", display: \"flex\", justifyContent: \"space-between\", gap: 8 }}>",
      "          <span style={{ overflow: \"hidden\", textOverflow: \"ellipsis\", whiteSpace: \"nowrap\" }}>・{n.title}</span>",
      "          {n.date && <span style={{ fontSize: 11, color: \"#94a3b8\", flexShrink: 0 }}>{n.date}</span>}",
      "        </a>",
      "      ))}",
      "    </div>",
      "  </div>",
      ")}",
      ""
    ].join("\n");
    s = s.slice(0, pos) + jsx + s.slice(pos);
  }
}
fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("ニュース組み込み完了");
