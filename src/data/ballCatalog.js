export const BALLS_CATALOG = [
  {
    id: "shadow-tank",
    name: "シャドウ・タンク",
    enName: "SHADOW TANK",
    maker: "MOTIV",
    type: "対称",
    coverCategory: "MCP",
    coverName: "Frixion M7 Pearl MCP",
    coreName: "Flux Symmetric",
    surface: "1000 Grit LSS",
    rg: 2.57,
    diff: 0.015,
    mbDiff: 0,
    weightSpecs: {
      "16P": { rg: 2.57, diff: 0.013 },
      "15P": { rg: 2.57, diff: 0.015 },
      "14P": { rg: 2.57, diff: 0.018 },
      "13P": { rg: null, diff: null },
      "12P": { rg: null, diff: null },
    },
    officialUrl: "https://www.absbowling.co.jp/product/product-537/",
  },
  {
    id: "aspire",
    name: "アスパイア",
    enName: "ASPIRE",
    maker: "MOTIV",
    type: "スペア",
    coverCategory: "ポリ",
    coverName: "Polyester",
    coreName: "Tyro",
    surface: "6000 Grit LSP",
    rg: null,
    diff: null,
    mbDiff: 0,
    weightSpecs: {
      "16P": { rg: null, diff: null },
      "15P": { rg: null, diff: null },
      "14P": { rg: null, diff: null },
      "13P": { rg: null, diff: null },
      "12P": { rg: null, diff: null },
    },
    officialUrl: "https://www.absbowling.co.jp/product/product-543/",
  },
  {
    id: "hyper-venom",
    name: "ハイパー・ベノム",
    enName: "HYPER VENOM",
    maker: "MOTIV",
    type: "対称",
    coverCategory: "パール",
    coverName: "Propulsion MXR Pearl Reactive",
    coreName: "Gear Symmetrical",
    surface: "5500 Grit LSP",
    rg: 2.48,
    diff: 0.034,
    mbDiff: 0,
    weightSpecs: {
      "16P": { rg: 2.48, diff: 0.031 },
      "15P": { rg: 2.48, diff: 0.034 },
      "14P": { rg: 2.52, diff: 0.029 },
      "13P": { rg: 2.58, diff: 0.023 },
      "12P": { rg: 2.65, diff: 0.016 },
    },
    officialUrl: "https://www.absbowling.co.jp/product/product-1084/",
  },
  {
    id: "royal-venom",
    name: "ロイヤル・ベノム",
    enName: "ROYAL VENOM",
    maker: "MOTIV",
    type: "対称",
    coverCategory: "ハイブリッド",
    coverName: "Propulsion MXV Hybrid Reactive",
    coreName: "Torx V3",
    surface: "3000 Grit LSS",
    rg: 2.48,
    diff: 0.056,
    mbDiff: 0,
    weightSpecs: {
      "16P": { rg: 2.49, diff: 0.046 },
      "15P": { rg: 2.48, diff: 0.056 },
      "14P": { rg: 2.51, diff: 0.051 },
      "13P": { rg: 2.58, diff: 0.023 },
      "12P": { rg: 2.65, diff: 0.016 },
    },
    officialUrl: "https://www.absbowling.co.jp/product/royal-venom/",
  },
  {
    id: "venom-shock",
    name: "ベノム・ショック",
    enName: "VENOM SHOCK",
    maker: "MOTIV",
    type: "対称",
    coverCategory: "ソリッド",
    coverName: "Turmoil MFS Reactive",
    coreName: "Gear",
    surface: "4000 Grit sand",
    rg: 2.48,
    diff: 0.034,
    mbDiff: 0,
    weightSpecs: {
      "16P": { rg: null, diff: null },
      "15P": { rg: 2.48, diff: 0.034 },
      "14P": { rg: null, diff: null },
      "13P": { rg: null, diff: null },
      "12P": { rg: null, diff: null },
    },
    officialUrl: "https://www.absbowling.co.jp/product/product-1114/",
  },
  {
    id: "evoke-hysteria",
    name: "イヴォーク・ヒステリア",
    enName: "EVOKE HYSTERIA",
    maker: "MOTIV",
    type: "非対称",
    coverCategory: "パール",
    coverName: "Propulsion MXV Pearl Reactive",
    coreName: "Overload",
    surface: "4000 Grit LSS",
    rg: 2.48,
    diff: 0.05,
    mbDiff: 0.015,
    weightSpecs: {
      "16P": { rg: 2.48, diff: 0.045 },
      "15P": { rg: 2.48, diff: 0.05 },
      "14P": { rg: 2.51, diff: 0.045 },
      "13P": { rg: null, diff: null },
      "12P": { rg: null, diff: null },
    },
    officialUrl: "https://www.absbowling.co.jp/product/product-1026/",
  },
  {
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
];

export function findCatalogBall({ name = "", enName = "", officialUrl = "" }) {
  const normName = String(name || "").trim().toLowerCase();
  const normEn = String(enName || "").trim().toLowerCase();
  const normUrl = String(officialUrl || "").trim().toLowerCase();

  return (
    BALLS_CATALOG.find((item) => {
      if (normUrl && item.officialUrl && item.officialUrl.toLowerCase() === normUrl) {
        return true;
      }
      if (normName && item.name.toLowerCase() === normName) {
        return true;
      }
      if (normEn && item.enName && item.enName.toLowerCase() === normEn) {
        return true;
      }
      return false;
    }) || null
  );
}