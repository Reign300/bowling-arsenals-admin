const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");
const imp = 'import { GENERATED_BALL_IMAGES } from "./data/ballImages.generated";\n';
if (!s.includes("GENERATED_BALL_IMAGES")) {
  s = s.replace('import { BALLS_CATALOG } from "./data/ballCatalog";', 'import { BALLS_CATALOG } from "./data/ballCatalog";\n' + imp.trim());
}
const hookSnippet = `  const [proNewsItems, setProNewsItems] = useState([]);
  useEffect(() => {
    fetch("./news/probowling.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items)) setProNewsItems(d.items.slice(0, 5));
      })
      .catch(() => {});
  }, []);`;
if (!s.includes("proNewsItems") && s.includes("const [ballManifestItems, setBallManifestItems] = useState([]);")) {
  s = s.replace(
    "const [ballManifestItems, setBallManifestItems] = useState([]);",
    "const [ballManifestItems, setBallManifestItems] = useState([]);\n" + hookSnippet
  );
}
if (!s.includes("GENERATED_BALL_IMAGES[k]") && s.includes("const pickBallImg =")) {
  s = s.replace(
    "const pickBallImg = (obj, list) => {",
    `const pickBallImg = (obj, list) => {
  try {
    if (obj && typeof GENERATED_BALL_IMAGES === "object" && GENERATED_BALL_IMAGES) {
      const ks = [obj.name, obj.ballName, obj.enName, obj.id].map(normBallKey).filter(Boolean);
      for (const k of ks) {
        if (GENERATED_BALL_IMAGES[k]) return GENERATED_BALL_IMAGES[k];
      }
    }
  } catch (e) {}`
  );
}
const newsBlock = `{proNewsItems.length > 0 && (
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
if (!s.includes("proNewsItems.slice(0, 5)") && s.includes("setBallManifestItems")) {
  const anchor = s.lastIndexOf("</div>\n      )}");
  if (anchor !== -1) {
    s = s.slice(0, anchor + 12) + "\n      " + newsBlock + s.slice(anchor + 12);
  }
}
fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("App.jsx ニュース・画像連携完了");
