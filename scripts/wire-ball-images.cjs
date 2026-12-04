const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

const helperCode = `
const normalizeBallNameForImage = (s) =>
  String(s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\\s・･\\-_（）()【】\\[\\]]+/g, "");

const resolveMatchedBallImage = (ballObj, manifestItems = []) => {
  const src = ballObj || {};
  const existing = src.imageUrl || src.img || src.image || "";
  if (typeof existing === "string" && existing.trim() !== "") return existing.trim();

  const candidates = [src.name, src.ballName, src.enName]
    .map(normalizeBallNameForImage)
    .filter(Boolean);
  if (!candidates.length || !Array.isArray(manifestItems) || !manifestItems.length) return "";

  const hit = manifestItems.find((item) => item && item.norm && candidates.includes(item.norm));
  return hit ? hit.url : "";
};
`;

if (!code.includes("resolveMatchedBallImage")) {
  const anchor = "const calcBall2DPercent = (b) => {";
  const idx = code.indexOf(anchor);
  if (idx !== -1) {
    code = code.slice(0, idx) + helperCode + "\n" + code.slice(idx);
  } else {
    const fallbackAnchor = "function mergeVenuesWithDefaults(";
    const fIdx = code.indexOf(fallbackAnchor);
    if (fIdx !== -1) {
      code = code.slice(0, fIdx) + helperCode + "\n" + code.slice(fIdx);
    }
  }
}

if (!code.includes("ballManifestItems")) {
  const stateAnchor = "const [selectedDetailBallId, setSelectedDetailBallId] = useState(null);";
  if (code.includes(stateAnchor)) {
    code = code.replace(
      stateAnchor,
      stateAnchor + '\n  const [ballManifestItems, setBallManifestItems] = useState([]);'
    );
  }
  const effectAnchor = "useEffect(() => {";
  const eIdx = code.indexOf(effectAnchor);
  if (eIdx !== -1 && !code.includes("/balls/manifest.json")) {
    const fetchEffect = `  useEffect(() => {
    fetch("./balls/manifest.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items)) setBallManifestItems(d.items);
      })
      .catch(() => {});
  }, []);\n\n  `;
    code = code.slice(0, eIdx) + fetchEffect + code.slice(eIdx);
  }
}

code = code.replace(
  /(src=\{)([^}\n]+?\.imageUrl)([^}\n]*?\})/g,
  (m, p1, p2, p3) => {
    if (p2.includes("resolveMatchedBallImage")) return m;
    return `${p1}(resolveMatchedBallImage({ name: ${p2.replace(/\.imageUrl$/, "")}.name, imageUrl: ${p2} }, ballManifestItems) || ${p2})${p3}`;
  }
);

fs.writeFileSync(path, code, "utf8");
console.log("同名ボール画像自動表示の組み込み完了");
