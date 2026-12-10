const fs = require("fs");
let lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

const idx = lines.findIndex((l) => /強さの地図/.test(l));
if (idx === -1) {
  throw new Error("強さの地図が見つかりませんでした");
}

const mapDivStart = lines.findIndex((l, i) => i > idx && /<div\b/.test(l));
let depth = 0;
let mapDivEnd = -1;
for (let i = mapDivStart; i < lines.length; i++) {
  const opens = (lines[i].match(/<div\b/g) || []).length;
  const closes = (lines[i].match(/<\/div>/g) || []).length;
  depth += opens - closes;
  if (i > mapDivStart && depth <= 0) {
    mapDivEnd = i;
    break;
  }
}
if (mapDivEnd === -1) {
  throw new Error("強さの地図の描画div終了行が特定できませんでした");
}

// マップの描画div内に上下左右の軸ガイドを追加
const innerGuides = [
  '              <span style={{ position: "absolute", top: 6, left: "50%", transform: "translateX(-50%)", fontSize: 10, fontWeight: 700, color: ui.textMuted, pointerEvents: "none" }}>↑ 縦軸（上側）</span>',
  '              <span style={{ position: "absolute", bottom: 6, left: "50%", transform: "translateX(-50%)", fontSize: 10, fontWeight: 700, color: ui.textMuted, pointerEvents: "none" }}>↓ 縦軸（下側）</span>',
  '              <span style={{ position: "absolute", top: "50%", left: 8, transform: "translateY(-50%)", fontSize: 10, fontWeight: 700, color: ui.textMuted, pointerEvents: "none" }}>← 横軸（左）</span>',
  '              <span style={{ position: "absolute", top: "50%", right: 8, transform: "translateY(-50%)", fontSize: 10, fontWeight: 700, color: ui.textMuted, pointerEvents: "none" }}>横軸（右） →</span>'
];
lines.splice(mapDivEnd, 0, ...innerGuides);

// マップ外の上下に横軸・縦軸の凡例を明記
const topAxisLegend = [
  '            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 6, fontSize: 11, color: ui.textMuted }}>',
  '              <span><strong>縦軸（Y）</strong>：キャッチ力・曲がり強さ（上：強い／下：緩やか・走りを重視）</span>',
  '              <span><strong>横軸（X）</strong>：レングス・曲がり幅（左：手前・安定／右：奥・シャープ）</span>',
  '            </div>'
];
lines.splice(mapDivStart, 0, ...topAxisLegend);

fs.writeFileSync("src/App.jsx", lines.join("\n"), "utf8");
console.log("Added axis labels to 強さの地図");
