const fs = require("fs");
let s = fs.readFileSync("src/data/ballCatalog.js", "utf8");

if (!s.includes('id: "nebula"')) {
  const nebulaEntry = `  {
    id: "nebula",
    name: "ネビュラ",
    enName: "NEBULA",
    maker: "MOTIV",
    type: "対称",
    coverCategory: "Pearl",
    coverName: "Dark Matter Propulsion Pearl Reactive",
    coreName: "Hadron Symmetrical",
    surface: "5500 Grit LSP",
    rg: 2.5,
    diff: 0.045,
    mbDiff: 0,
    weightSpecs: {
      "16P": { rg: 2.5, diff: 0.038 },
      "15P": { rg: 2.5, diff: 0.045 },
      "14P": { rg: 2.51, diff: 0.049 },
      "13P": { rg: 2.65, diff: 0.02 },
      "12P": { rg: 2.65, diff: 0.02 },
    },
    officialUrl: "https://www.absbowling.co.jp/",
  },
`;
  const idx = s.lastIndexOf("];");
  if (idx !== -1) {
    s = s.slice(0, idx) + nebulaEntry + s.slice(idx);
    fs.writeFileSync("src/data/ballCatalog.js", s, "utf8");
    console.log("ネビュラ追加完了");
  }
}
