import React, { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "bowling_locker_state_v10";
const IDB_NAME = "bowling_locker_idb";
const IDB_STORE = "kv";

const TABS = [
  { id: "stats", label: "成績", icon: "📊" },
  { id: "arsenal", label: "アーセナル", icon: "🎳" },
  { id: "home", label: "ホーム", icon: "🏠" },
  { id: "tools", label: "ツール", icon: "🧰" },
  { id: "adjust", label: "アジャスト", icon: "📐" },
];

const DISTRIBUTOR_GROUPS = {
  ABS系: ["MOTIV", "900GLOBAL", "NANODESU", "COLUMBIA 300", "PRO-am"],
  ハイスポーツ系: ["STORM", "ROTO GRIP"],
  サンブリッジ系: ["BRUNSWICK", "HAMMER", "RADICAL", "DV8", "EBONITE", "TRACK", "SUNBRIDGE"],
};

const ALL_MAKERS = [
  "MOTIV",
  "STORM",
  "ROTO GRIP",
  "900GLOBAL",
  "BRUNSWICK",
  "HAMMER",
  "RADICAL",
  "DV8",
  "EBONITE",
  "TRACK",
  "COLUMBIA 300",
  "PRO-am",
  "NANODESU",
  "SUNBRIDGE",
];

const EXTERNAL_LINKS = [
  { name: "ABS ボール一覧", url: "https://www.absbowling.co.jp/product-category/cat01/" },
  { name: "HI-SP ボール一覧", url: "https://hi-sp.co.jp/product-category/ball/" },
  { name: "サンブリッジ ボール一覧", url: "https://www.sunbridge-group.com/product/product_cat/ball/" },
];

const COVER_BADGE_COLORS = {
  ポリ: { bg: "#1e3a5f", text: "#93c5fd", border: "#3b82f6" },
  ウレタン: { bg: "#422006", text: "#fcd34d", border: "#f59e0b" },
  ソリッド: { bg: "#451a1a", text: "#fca5a5", border: "#ef4444" },
  ハイブリッド: { bg: "#064e3b", text: "#6ee7b7", border: "#10b981" },
  パール: { bg: "#311042", text: "#d8b4fe", border: "#a855f7" },
};

function inferMakerAndDistributor(name = "", enName = "", currentMaker = "") {
  const combined = `${name} ${enName}`.toUpperCase();
  if (/EVOKE|イヴォーク|VENOM|ベノム|TANK|タンク|JACKAL|ジャッカル|ASPIRE|アスパイア|PRIMAL|プライマル|SUPRA|スープラ|FORGE|フォージ|NUCLEAR|SUBZERO|MOTIV/.test(combined)) {
    return { maker: "MOTIV", distributor: "ABS系" };
  }
  if (/HONEY BADGER|ハニーバジャー|ZEN|ゼン|900GLOBAL/.test(combined)) {
    return { maker: "900GLOBAL", distributor: "ABS系" };
  }
  if (/NANODESU|ナノデス|ACCU|アキュ/.test(combined)) {
    return { maker: "NANODESU", distributor: "ABS系" };
  }
  if (/ELITE|エリートパフォーマー|PRO-AM/.test(combined)) {
    return { maker: "PRO-am", distributor: "ABS系" };
  }
  if (/JUSTAWAY|ジャスタウェイ|SUNBRIDGE/.test(combined)) {
    return { maker: "SUNBRIDGE", distributor: "サンブリッジ系" };
  }
  if (/WIDOW|ウィドー|HAMMER|ハンマー|PURPLE HAMMER/.test(combined)) {
    return { maker: "HAMMER", distributor: "サンブリッジ系" };
  }
  if (/MESMERIZE|メズマライズ|BRUNSWICK|ブランズウィック/.test(combined)) {
    return { maker: "BRUNSWICK", distributor: "サンブリッジ系" };
  }
  if (/ATTENTION|アテンション|IDOL|アイドル|ROTO|ロト/.test(combined)) {
    return { maker: "ROTO GRIP", distributor: "ハイスポーツ系" };
  }
  if (/PHAZE|フェイズ|PHYSIX|フィジックス|MARVEL|マーベル|ION|アイオン|STORM|ストーム/.test(combined)) {
    return { maker: "STORM", distributor: "ハイスポーツ系" };
  }
  const maker = currentMaker || "MOTIV";
  let distributor = "ABS系";
  if (DISTRIBUTOR_GROUPS.ハイスポーツ系.includes(maker)) distributor = "ハイスポーツ系";
  else if (DISTRIBUTOR_GROUPS.サンブリッジ系.includes(maker)) distributor = "サンブリッジ系";
  return { maker, distributor };
}

function getSpecsForWeight(ball, weightStr = "15P") {
  const w = String(weightStr || "15P").toUpperCase();
  if (ball?.weightSpecs && ball.weightSpecs[w]) {
    const ws = ball.weightSpecs[w];
    return {
      rg: Number(ws.rg),
      diff: Number(ws.diff),
      coreStrength: Number(ws.coreStrength ?? ball.coreStrength ?? 7.0),
      backendCut: Number(ws.backendCut ?? ball.backendCut ?? 7.0),
    };
  }
  const baseRg = Number(ball?.rg) || 2.5;
  const baseDiff = Number(ball?.diff) || 0.045;
  const baseCore = Number(ball?.coreStrength) || 7.0;
  const baseCut = Number(ball?.backendCut) || 7.0;
  const isSpare = ball?.type === "スペア" || ball?.isSpare || ball?.coverCategory === "ポリ";

  if (w === "15P") return { rg: baseRg, diff: baseDiff, coreStrength: baseCore, backendCut: baseCut };
  if (w === "16P") {
    return {
      rg: Number(Math.max(2.46, baseRg - 0.01).toFixed(2)),
      diff: Number(Math.max(0.01, baseDiff - 0.003).toFixed(3)),
      coreStrength: Number(Math.min(10, baseCore + 0.2).toFixed(1)),
      backendCut: baseCut,
    };
  }
  if (w === "14P") {
    return {
      rg: Number((baseRg + (isSpare ? 0.02 : 0.03)).toFixed(2)),
      diff: Number(Math.max(0.01, baseDiff - (isSpare ? 0.002 : 0.005)).toFixed(3)),
      coreStrength: Number(Math.max(1.0, baseCore - 0.4).toFixed(1)),
      backendCut: Number(Math.min(10, baseCut + 0.2).toFixed(1)),
    };
  }
  if (w === "13P") {
    return {
      rg: Number((baseRg + 0.08).toFixed(2)),
      diff: Number(Math.max(0.01, baseDiff - 0.013).toFixed(3)),
      coreStrength: Number(Math.max(1.0, baseCore - 1.1).toFixed(1)),
      backendCut: Number(Math.max(1.0, baseCut - 0.3).toFixed(1)),
    };
  }
  return {
    rg: Number((baseRg + 0.14).toFixed(2)),
    diff: Number(Math.max(0.008, baseDiff - 0.021).toFixed(3)),
    coreStrength: Number(Math.max(1.0, baseCore - 1.8).toFixed(1)),
    backendCut: Number(Math.max(1.0, baseCut - 0.7).toFixed(1)),
  };
}

const DEFAULT_CATALOG = [
  {
    id: "cat_abs_evoke_1",
    name: "イヴォーク・ヒステリア",
    enName: "EVOKE HYSTERIA",
    maker: "MOTIV",
    distributor: "ABS系",
    releaseYm: "2026",
    type: "非対称",
    coverCategory: "パール",
    coverName: "Propulsion MXV Pearl",
    coreName: "Overload Asymmetric",
    surface: "4000番",
    rg: 2.48,
    diff: 0.050,
    mbDiff: 0.015,
    weightSpecs: {
      "16P": { rg: 2.48, diff: 0.048, coreStrength: 8.8, backendCut: 8.7 },
      "15P": { rg: 2.48, diff: 0.050, coreStrength: 8.7, backendCut: 8.8 },
      "14P": { rg: 2.51, diff: 0.045, coreStrength: 8.3, backendCut: 8.9 },
      "13P": { rg: 2.57, diff: 0.036, coreStrength: 7.5, backendCut: 8.4 },
      "12P": { rg: 2.64, diff: 0.027, coreStrength: 6.7, backendCut: 7.9 },
    },
    coreStrength: 8.7,
    backendCut: 8.8,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_abs_1",
    name: "ロイヤル・ベノム",
    enName: "ROYAL VENOM",
    maker: "MOTIV",
    distributor: "ABS系",
    releaseYm: "2026",
    type: "対称",
    coverCategory: "ハイブリッド",
    coverName: "Propulsion MXV Hybrid",
    coreName: "Gear",
    surface: "3000番",
    rg: 2.49,
    diff: 0.046,
    mbDiff: 0,
    weightSpecs: {
      "16P": { rg: 2.49, diff: 0.044, coreStrength: 7.0, backendCut: 7.4 },
      "15P": { rg: 2.49, diff: 0.046, coreStrength: 6.8, backendCut: 7.5 },
      "14P": { rg: 2.52, diff: 0.042, coreStrength: 6.4, backendCut: 7.7 },
      "13P": { rg: 2.58, diff: 0.034, coreStrength: 5.7, backendCut: 7.2 },
      "12P": { rg: 2.65, diff: 0.026, coreStrength: 5.0, backendCut: 6.8 },
    },
    coreStrength: 6.8,
    backendCut: 7.5,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_abs_2",
    name: "ベノム・ショック",
    enName: "VENOM SHOCK",
    maker: "MOTIV",
    distributor: "ABS系",
    releaseYm: "定番",
    type: "対称",
    coverCategory: "ソリッド",
    coverName: "Turmoil MFS Solid",
    coreName: "Gear",
    surface: "4000番",
    rg: 2.48,
    diff: 0.034,
    mbDiff: 0,
    weightSpecs: {
      "16P": { rg: 2.48, diff: 0.032, coreStrength: 6.4, backendCut: 5.7 },
      "15P": { rg: 2.48, diff: 0.034, coreStrength: 6.2, backendCut: 5.8 },
      "14P": { rg: 2.51, diff: 0.031, coreStrength: 5.8, backendCut: 6.0 },
      "13P": { rg: 2.58, diff: 0.025, coreStrength: 5.1, backendCut: 5.5 },
      "12P": { rg: 2.65, diff: 0.020, coreStrength: 4.5, backendCut: 5.0 },
    },
    coreStrength: 6.2,
    backendCut: 5.8,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_abs_hyper",
    name: "ハイパー・ベノム",
    enName: "HYPER VENOM",
    maker: "MOTIV",
    distributor: "ABS系",
    releaseYm: "定番",
    type: "対称",
    coverCategory: "パール",
    coverName: "Propulsion MXR Pearl",
    coreName: "Gear",
    surface: "5500番LSP",
    rg: 2.48,
    diff: 0.034,
    mbDiff: 0,
    weightSpecs: {
      "16P": { rg: 2.48, diff: 0.032, coreStrength: 5.9, backendCut: 7.8 },
      "15P": { rg: 2.48, diff: 0.034, coreStrength: 5.7, backendCut: 7.9 },
      "14P": { rg: 2.51, diff: 0.031, coreStrength: 5.3, backendCut: 8.1 },
      "13P": { rg: 2.58, diff: 0.025, coreStrength: 4.7, backendCut: 7.6 },
      "12P": { rg: 2.65, diff: 0.020, coreStrength: 4.1, backendCut: 7.1 },
    },
    coreStrength: 5.7,
    backendCut: 7.9,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_abs_3",
    name: "シャドウ・タンク",
    enName: "SHADOW TANK",
    maker: "MOTIV",
    distributor: "ABS系",
    releaseYm: "2026",
    type: "対称",
    coverCategory: "ウレタン",
    coverName: "Frixion M5 Microcell",
    coreName: "Flux",
    surface: "1000番",
    rg: 2.57,
    diff: 0.015,
    mbDiff: 0,
    weightSpecs: {
      "16P": { rg: 2.56, diff: 0.015, coreStrength: 3.8, backendCut: 3.3 },
      "15P": { rg: 2.57, diff: 0.015, coreStrength: 3.6, backendCut: 3.4 },
      "14P": { rg: 2.57, diff: 0.015, coreStrength: 3.3, backendCut: 3.5 },
      "13P": { rg: 2.64, diff: 0.012, coreStrength: 2.9, backendCut: 3.2 },
      "12P": { rg: 2.70, diff: 0.010, coreStrength: 2.5, backendCut: 3.0 },
    },
    coreStrength: 3.6,
    backendCut: 3.4,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_abs_4",
    name: "ジャッカル・ゴースト",
    enName: "JACKAL GHOST",
    maker: "MOTIV",
    distributor: "ABS系",
    releaseYm: "定番",
    type: "非対称",
    coverCategory: "ソリッド",
    coverName: "Coercion HFS Solid",
    coreName: "Predator V2",
    surface: "2000番",
    rg: 2.47,
    diff: 0.054,
    mbDiff: 0.015,
    weightSpecs: {
      "16P": { rg: 2.47, diff: 0.052, coreStrength: 9.1, backendCut: 6.5 },
      "15P": { rg: 2.47, diff: 0.054, coreStrength: 9.0, backendCut: 6.6 },
      "14P": { rg: 2.50, diff: 0.049, coreStrength: 8.6, backendCut: 6.8 },
    },
    coreStrength: 9.0,
    backendCut: 6.6,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_abs_elite",
    name: "エリートパフォーマー・ハイブリッド",
    enName: "ELITE PERFORMER HYBRID",
    maker: "PRO-am",
    distributor: "ABS系",
    releaseYm: "定番",
    type: "対称",
    coverCategory: "ハイブリッド",
    coverName: "Performance Hybrid",
    coreName: "Symmetric Core",
    surface: "ポリッシュ",
    rg: 2.51,
    diff: 0.042,
    mbDiff: 0,
    weightSpecs: {
      "15P": { rg: 2.51, diff: 0.042, coreStrength: 6.0, backendCut: 7.0 },
      "14P": { rg: 2.54, diff: 0.038, coreStrength: 5.6, backendCut: 7.2 },
      "13P": { rg: 2.60, diff: 0.030, coreStrength: 5.0, backendCut: 6.8 },
    },
    coreStrength: 6.0,
    backendCut: 7.0,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_abs_5",
    name: "ハニーバジャー・ダークアウト",
    enName: "HONEY BADGER DARK OUT",
    maker: "900GLOBAL",
    distributor: "ABS系",
    releaseYm: "定番",
    type: "対称",
    coverCategory: "ハイブリッド",
    coverName: "S70R Hybrid",
    coreName: "Grapnel 2.0",
    surface: "3000番",
    rg: 2.50,
    diff: 0.048,
    mbDiff: 0,
    weightSpecs: {
      "15P": { rg: 2.50, diff: 0.048, coreStrength: 7.1, backendCut: 7.7 },
      "14P": { rg: 2.53, diff: 0.044, coreStrength: 6.7, backendCut: 7.9 },
      "13P": { rg: 2.58, diff: 0.037, coreStrength: 6.0, backendCut: 7.4 },
    },
    coreStrength: 7.1,
    backendCut: 7.7,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_abs_6",
    name: "ナノデス・アキュドライブ IV",
    enName: "NANODESU ACCU DRIVE IV",
    maker: "NANODESU",
    distributor: "ABS系",
    releaseYm: "定番",
    type: "対称",
    coverCategory: "ソリッド",
    coverName: "Nano Solid",
    coreName: "Accu Drive Core",
    surface: "2000番",
    rg: 2.49,
    diff: 0.044,
    mbDiff: 0,
    weightSpecs: {
      "15P": { rg: 2.49, diff: 0.044, coreStrength: 7.2, backendCut: 6.3 },
      "14P": { rg: 2.52, diff: 0.040, coreStrength: 6.8, backendCut: 6.5 },
    },
    coreStrength: 7.2,
    backendCut: 6.3,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_abs_7",
    name: "アスパイア（スペア）",
    enName: "ASPIRE",
    maker: "MOTIV",
    distributor: "ABS系",
    releaseYm: "定番",
    type: "スペア",
    coverCategory: "ポリ",
    coverName: "Polyester",
    coreName: "Turmoil Core",
    surface: "ポリッシュ",
    rg: 2.75,
    diff: 0.028,
    mbDiff: 0,
    weightSpecs: {
      "16P": { rg: 2.74, diff: 0.028, coreStrength: 1.8, backendCut: 1.5 },
      "15P": { rg: 2.75, diff: 0.028, coreStrength: 1.8, backendCut: 1.5 },
      "14P": { rg: 2.77, diff: 0.026, coreStrength: 1.6, backendCut: 1.4 },
    },
    coreStrength: 1.8,
    backendCut: 1.5,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_sb_justaway",
    name: "ジャスタウェイ",
    enName: "JUSTAWAY",
    maker: "SUNBRIDGE",
    distributor: "サンブリッジ系",
    releaseYm: "定番",
    type: "対称",
    coverCategory: "パール",
    coverName: "Reactive Pearl",
    coreName: "Symmetric Core",
    surface: "ポリッシュ",
    rg: 2.53,
    diff: 0.036,
    mbDiff: 0,
    weightSpecs: {
      "15P": { rg: 2.53, diff: 0.036, coreStrength: 5.5, backendCut: 6.8 },
      "14P": { rg: 2.56, diff: 0.033, coreStrength: 5.1, backendCut: 7.0 },
      "13P": { rg: 2.62, diff: 0.026, coreStrength: 4.6, backendCut: 6.5 },
    },
    coreStrength: 5.5,
    backendCut: 6.8,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_hisp_1",
    name: "フェイズ II",
    enName: "PHAZE II",
    maker: "STORM",
    distributor: "ハイスポーツ系",
    releaseYm: "定番",
    type: "対称",
    coverCategory: "ソリッド",
    coverName: "TX-16 Solid Reactive",
    coreName: "Velocity Core",
    surface: "3000番アブラロン",
    rg: 2.48,
    diff: 0.051,
    mbDiff: 0,
    weightSpecs: {
      "15P": { rg: 2.48, diff: 0.051, coreStrength: 8.2, backendCut: 6.4 },
      "14P": { rg: 2.51, diff: 0.046, coreStrength: 7.8, backendCut: 6.6 },
    },
    coreStrength: 8.2,
    backendCut: 6.4,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_hisp_2",
    name: "フィジックス・ブラックアウト",
    enName: "PHYSIX BLACKOUT",
    maker: "STORM",
    distributor: "ハイスポーツ系",
    releaseYm: "定番",
    type: "非対称",
    coverCategory: "ハイブリッド",
    coverName: "NeX Hybrid Reactive",
    coreName: "Atomic Core",
    surface: "4000番アブラロン",
    rg: 2.48,
    diff: 0.053,
    mbDiff: 0.017,
    weightSpecs: {
      "15P": { rg: 2.48, diff: 0.053, coreStrength: 8.7, backendCut: 7.8 },
      "14P": { rg: 2.52, diff: 0.048, coreStrength: 8.3, backendCut: 8.0 },
    },
    coreStrength: 8.7,
    backendCut: 7.8,
    imageUrl: "",
    imageUrls: [],
  },
  {
    id: "cat_sb_1",
    name: "ブラックウィドー 3.0",
    enName: "BLACK WIDOW 3.0",
    maker: "HAMMER",
    distributor: "サンブリッジ系",
    releaseYm: "定番",
    type: "非対称",
    coverCategory: "ソリッド",
    coverName: "HK22 - Aggression Solid",
    coreName: "Gas Mask",
    surface: "2000番",
    rg: 2.50,
    diff: 0.058,
    mbDiff: 0.016,
    weightSpecs: {
      "15P": { rg: 2.50, diff: 0.058, coreStrength: 8.8, backendCut: 7.2 },
      "14P": { rg: 2.53, diff: 0.053, coreStrength: 8.4, backendCut: 7.4 },
    },
    coreStrength: 8.8,
    backendCut: 7.2,
    imageUrl: "",
    imageUrls: [],
  },
];

const INITIAL_NEWS = [
  {
    id: "n1",
    date: "2026-12-02",
    title: "真正面3Dレーン図・オイルパターン画像AI分析・ボール詳細＆公式スペック照合搭載",
    source: "ホーム",
    summary: "アジャストシート下の真正面3Dレーン図解（右1枚目〜左39枚目）、ボウリング場のオイル表画像AI解析、マイボールタップ詳細＆公式サイト整合チェックを追加しました。",
  },
];

const ADJUST_ROWS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10-1", "10-2", "10-3"];

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatShortDate(dateStr) {
  if (!dateStr) return "";
  const parts = String(dateStr).split("-");
  if (parts.length === 3) return `${parts[1]}/${parts[2]}`;
  return dateStr;
}

function createEmptyGameEntries() {
  const obj = {};
  ADJUST_ROWS.forEach((r) => {
    obj[r] = { ballNo: "", pos: "", spat: "", hook: "", pin: "", note: "" };
  });
  return obj;
}

function createEmptyGameSlot(defaultBallIds = []) {
  return {
    mode: "total",
    totalScore: "",
    usedBallIds: [...defaultBallIds],
    frames: Array.from({ length: 10 }, () => ({ b1: "", b2: "", fScore: "" })),
    standingPins: Array.from({ length: 10 }, () => []),
  };
}

function calcGameScore(game) {
  if (!game) return 0;
  if (game.mode === "total") return Number(game.totalScore) || 0;
  if (game.mode === "frames") {
    const fScores = (game.frames || []).map((f) => Number(f.fScore) || 0);
    const maxF = Math.max(0, ...fScores);
    if (maxF >= 30) return Math.min(300, maxF);
    const sumF = fScores.reduce((a, b) => a + b, 0);
    if (sumF > 0) return Math.min(300, sumF);
    return Number(game.totalScore) || 0;
  }
  const pins = game.standingPins || [];
  const hasPinInput = pins.some((arr) => Array.isArray(arr) && arr.length > 0);
  if (hasPinInput) {
    const knocked = pins.reduce((sum, arr) => sum + (10 - Math.min(10, arr.length)), 0);
    return Math.max(Number(game.totalScore) || 0, knocked);
  }
  return Number(game.totalScore) || 0;
}

const DEFAULT_STATE = {
  activeTab: "stats",
  targetAverage: 200,
  maintThresholds: { polish: 15, oilPull: 30, resurface: 90 },
  aiConfig: {
    mode: "local_first",
    userApiKey: "",
  },
  balls: [],
  shoes: [{ id: "s1", name: "メインシューズ", slide: "S8", heel: "H2", games: 0, memo: "" }],
  drillSheet: { span: "", fingerHole: "", thumbHole: "", pitch: "" },
  sessions: [],
  maintLogs: [],
  catalog: DEFAULT_CATALOG,
  venues: [],
  tournaments: [],
  vouchers: [],
  finances: [],
  adjustSheets: [],
  dailyAdjustDraft: {
    sheetDay: getTodayStr(),
    date: getTodayStr(),
    center: "",
    length: "42",
    oilVol: "24",
    ratioLeft: "3",
    ratioRight: "1",
    balls: ["", "", "", ""],
    gameNo: "1",
    score: "200",
    entries: createEmptyGameEntries(),
    note: "",
  },
  news: INITIAL_NEWS,
};

function normalizeTabId(tabId) {
  return TABS.some((t) => t.id === tabId) ? tabId : "stats";
}

function mergeCatalogWithDefaults(savedCatalog = []) {
  const map = new Map();
  DEFAULT_CATALOG.forEach((item) => map.set(item.name, item));
  savedCatalog.forEach((item) => {
    if (!item?.name) return;
    const baseDef = map.get(item.name);
    const inferred = inferMakerAndDistributor(item.name, item.enName, item.maker);
    if (baseDef) {
      const mergedUrls = Array.from(
        new Set([...(baseDef.imageUrls || []), ...(item.imageUrls || []), item.imageUrl, baseDef.imageUrl].filter(Boolean))
      );
      map.set(item.name, {
        ...baseDef,
        ...item,
        imageUrl: item.imageUrl || baseDef.imageUrl || "",
        imageUrls: mergedUrls,
      });
    } else if (item.sourceUrl || item.isManual || item.weightSpecs) {
      map.set(item.name, {
        ...item,
        maker: inferred.maker,
        distributor: inferred.distributor,
      });
    }
  });
  return Array.from(map.values());
}

function fixBallMakersAndSpecs(balls = [], catalog = DEFAULT_CATALOG) {
  const catMap = new Map(catalog.map((c) => [c.name, c]));
  return balls.map((b) => {
    const inferred = inferMakerAndDistributor(b.name, b.enName, b.maker);
    const catItem = catMap.get(b.name);
    const sourceBall = catItem
      ? {
          ...catItem,
          ...b,
          weightSpecs: b.weightSpecs || catItem.weightSpecs,
          rg: b.rg || catItem.rg,
          diff: b.diff || catItem.diff,
          coreStrength: b.coreStrength || catItem.coreStrength,
          backendCut: b.backendCut || catItem.backendCut,
        }
      : b;
    const wSpecs = getSpecsForWeight(sourceBall, b.weight || "15P");
    const mergedImgs = Array.from(
      new Set([...(b.imageUrls || []), ...(catItem?.imageUrls || []), b.imageUrl, catItem?.imageUrl].filter(Boolean))
    );
    return {
      ...b,
      maker: b.maker || inferred.maker,
      distributor: inferred.distributor,
      coverName: b.coverName || catItem?.coverName || "",
      coreName: b.coreName || catItem?.coreName || "",
      mbDiff: b.mbDiff ?? catItem?.mbDiff ?? 0,
      weightSpecs: sourceBall.weightSpecs,
      rg: wSpecs.rg,
      diff: wSpecs.diff,
      coreStrength: wSpecs.coreStrength,
      backendCut: wSpecs.backendCut,
      imageUrl: b.imageUrl || catItem?.imageUrl || "",
      imageUrls: mergedImgs,
      maintDates: b.maintDates || {},
    };
  });
}

function applyDailyResetIfNeeded(stateObj) {
  const today = getTodayStr();
  const draft = stateObj.dailyAdjustDraft || DEFAULT_STATE.dailyAdjustDraft;
  if (draft.sheetDay !== today) {
    return {
      ...stateObj,
      dailyAdjustDraft: {
        ...DEFAULT_STATE.dailyAdjustDraft,
        sheetDay: today,
        date: today,
        center: stateObj.venues?.[0]?.name || "",
      },
    };
  }
  return stateObj;
}

function loadInitialState() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem("bowling_locker_state_v9") ||
      localStorage.getItem("bowling_locker_state_v8");
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    const mergedCatalog = mergeCatalogWithDefaults(Array.isArray(parsed.catalog) ? parsed.catalog : []);
    const merged = {
      ...DEFAULT_STATE,
      ...parsed,
      activeTab: normalizeTabId(parsed.activeTab),
      maintThresholds: { ...DEFAULT_STATE.maintThresholds, ...(parsed.maintThresholds || {}) },
      aiConfig: { ...DEFAULT_STATE.aiConfig, ...(parsed.aiConfig || {}) },
      dailyAdjustDraft: {
        ...DEFAULT_STATE.dailyAdjustDraft,
        ...(parsed.dailyAdjustDraft || {}),
        entries: {
          ...createEmptyGameEntries(),
          ...((parsed.dailyAdjustDraft && parsed.dailyAdjustDraft.entries) || {}),
        },
      },
      catalog: mergedCatalog,
      balls: fixBallMakersAndSpecs(Array.isArray(parsed.balls) ? parsed.balls : [], mergedCatalog),
      drillSheet: { ...DEFAULT_STATE.drillSheet, ...(parsed.drillSheet || {}) },
    };
    return applyDailyResetIfNeeded(merged);
  } catch {
    return DEFAULT_STATE;
  }
}

function openLockerDb() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) return reject(new Error("IndexedDB unavailable"));
    const req = indexedDB.open(IDB_NAME, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
      if (!db.objectStoreNames.contains("videos")) {
        db.createObjectStore("videos");
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveToIndexedDb(dataObj) {
  try {
    const db = await openLockerDb();
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(dataObj, "main_state");
  } catch {
    // ignore
  }
}

async function loadFromIndexedDb(onLoaded) {
  try {
    const db = await openLockerDb();
    const tx = db.transaction(IDB_STORE, "readonly");
    const getReq = tx.objectStore(IDB_STORE).get("main_state");
    getReq.onsuccess = () => {
      if (getReq.result) onLoaded(applyDailyResetIfNeeded(getReq.result));
    };
  } catch {
    // ignore
  }
}

async function saveVideoBlobToIdb(videoId, blob) {
  const db = await openLockerDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("videos", "readwrite");
    tx.objectStore("videos").put(blob, videoId);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

async function getVideoBlobFromIdb(videoId) {
  try {
    const db = await openLockerDb();
    return await new Promise((resolve) => {
      const tx = db.transaction("videos", "readonly");
      const req = tx.objectStore("videos").get(videoId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function deleteVideoBlobFromIdb(videoId) {
  try {
    const db = await openLockerDb();
    const tx = db.transaction("videos", "readwrite");
    tx.objectStore("videos").delete(videoId);
  } catch {
    // ignore
  }
}

function compressImageToDataUrl(file, maxSize = 640, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve({
          dataUrl,
          base64: dataUrl.split(",")[1] || "",
          mimeType: "image/jpeg",
        });
      };
      img.onerror = reject;
      img.src = String(reader.result || "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function compressVideoFile(file, onProgress) {
  if (typeof MediaRecorder === "undefined" || !document.createElement("canvas").captureStream) {
    return { blob: file, compressed: false };
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.src = objectUrl;
    video.muted = true;
    video.playsInline = true;
    await new Promise((res, rej) => {
      video.onloadedmetadata = () => res();
      video.onerror = () => rej(new Error("動画の読み込みに失敗しました"));
    });

    const maxDim = 720;
    let targetW = video.videoWidth || 720;
    let targetH = video.videoHeight || 1280;
    if (Math.max(targetW, targetH) > maxDim) {
      if (targetW > targetH) {
        targetH = Math.round((targetH * maxDim) / targetW);
        targetW = maxDim;
      } else {
        targetW = Math.round((targetW * maxDim) / targetH);
        targetH = maxDim;
      }
    }
    targetW = targetW % 2 === 0 ? targetW : targetW - 1;
    targetH = targetH % 2 === 0 ? targetH : targetH - 1;

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(30);

    const mimeCandidates = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
      "video/mp4",
    ];
    const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
    const recorder = new MediaRecorder(
      stream,
      chosenMime ? { mimeType: chosenMime, videoBitsPerSecond: 1800000 } : { videoBitsPerSecond: 1800000 }
    );

    const chunks = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise((resolve) => {
      recorder.onstop = () => {
        const outBlob = new Blob(chunks, { type: chosenMime || "video/webm" });
        if (outBlob.size > 0 && outBlob.size < file.size) {
          resolve({ blob: outBlob, compressed: true });
        } else {
          resolve({ blob: file, compressed: false });
        }
      };
    });

    recorder.start(250);
    await video.play();

    const drawLoop = () => {
      if (video.paused || video.ended) return;
      ctx.drawImage(video, 0, 0, targetW, targetH);
      if (onProgress && video.duration) {
        onProgress(Math.min(99, Math.round((video.currentTime / video.duration) * 100)));
      }
      requestAnimationFrame(drawLoop);
    };
    requestAnimationFrame(drawLoop);

    await new Promise((resolve) => {
      video.onended = () => resolve();
    });
    if (recorder.state !== "inactive") recorder.stop();
    if (onProgress) onProgress(100);
    return await donePromise;
  } catch {
    return { blob: file, compressed: false };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function VideoPlayerBox({ videoId, label = "投球動画", compact = false }) {
  const [srcUrl, setSrcUrl] = useState("");
  const [rate, setRate] = useState(1);
  const [lapStart, setLapStart] = useState(null);
  const [lapSec, setLapSec] = useState(null);
  const videoRef = useRef(null);

  useEffect(() => {
    let activeUrl = "";
    let mounted = true;
    if (!videoId) {
      setSrcUrl("");
      return;
    }
    getVideoBlobFromIdb(videoId).then((blob) => {
      if (!mounted || !blob) return;
      activeUrl = URL.createObjectURL(blob);
      setSrcUrl(activeUrl);
    });
    return () => {
      mounted = false;
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [videoId]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  }, [rate, srcUrl]);

  const handleLapTimer = () => {
    if (!lapStart) {
      setLapStart(performance.now());
      setLapSec(null);
    } else {
      const sec = (performance.now() - lapStart) / 1000;
      setLapSec(sec.toFixed(2));
      setLapStart(null);
    }
  };

  if (!srcUrl) {
    return (
      <div style={{ ...styles.innerBox, fontSize: 11, color: "#64748b", textAlign: "center", padding: 12 }}>
        動画データなし
      </div>
    );
  }

  return (
    <div style={{ ...styles.innerBox, display: "grid", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
        <strong style={{ fontSize: 11, color: "#38bdf8" }}>{label}</strong>
        <div style={{ display: "flex", gap: 3 }}>
          {[0.25, 0.5, 1].map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setRate(sp)}
              style={{
                padding: "2px 6px",
                borderRadius: 6,
                border: rate === sp ? "1px solid #38bdf8" : "1px solid #243454",
                background: rate === sp ? "rgba(56,189,248,0.2)" : "#070d19",
                color: rate === sp ? "#38bdf8" : "#cbd5e1",
                fontSize: 10,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {sp}x
            </button>
          ))}
        </div>
      </div>
      <video
        ref={videoRef}
        src={srcUrl}
        controls
        playsInline
        style={{
          width: "100%",
          maxHeight: compact ? 180 : 250,
          borderRadius: 8,
          background: "#000",
        }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={handleLapTimer}
          style={{
            padding: "4px 8px",
            borderRadius: 8,
            border: lapStart ? "1px solid #fbbf24" : "1px solid #243454",
            background: lapStart ? "rgba(251,191,36,0.2)" : "#0d1628",
            color: lapStart ? "#fde68a" : "#e2e8f0",
            fontSize: 10,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {lapStart ? "⏱ 計測中（タップで停止）" : "⏱ 投球/回転テンポ計測"}
        </button>
        {lapSec && (
          <span style={{ fontSize: 10, color: "#38bdf8", fontWeight: 700 }}>
            経過 {lapSec}s（目安球速 {Math.min(45, Math.max(15, Math.round((18.28 / Number(lapSec)) * 3.6)))}km/h）
          </span>
        )}
      </div>
    </div>
  );
}

// 真正面からレーンを見ている3Dパース図解（右側＝1枚目・外 / 中央＝20枚目 / 左側＝39枚目・内）
function LaneBoardGuide({ activeEntry = null }) {
  // 板番号(1〜39, 右が1, 左が39)を遠近パース上のX座標に変換する関数
  // t = 0 (手前ファールライン) 〜 1 (奥ピンデッキ)
  const boardToPerspectiveX = (boardNum, t) => {
    const b = Math.min(39, Math.max(1, Number(boardNum) || 20));
    // 右(1枚目) -> +1, 中央(20枚目) -> 0, 左(39枚目) -> -1
    const norm = (20 - b) / 19;
    const centerX = 280;
    const halfWidthNear = 195; // 手前幅 390px (x: 85..475)
    const halfWidthFar = 64;   // 奥ピン幅 128px (x: 216..344)
    const halfW = halfWidthNear * (1 - t) + halfWidthFar * t;
    return centerX + norm * halfW;
  };

  const posBoard = Number(activeEntry?.pos) || 0;
  const spatBoard = Number(activeEntry?.spat) || 0;
  const hookBoard = Number(activeEntry?.hook) || 0;
  const hasLine = posBoard > 0 || spatBoard > 0 || hookBoard > 0;

  // 投球ライン座標（手前t=0 → スパットt=0.32 → フッキングt=0.72 → ポケット17.5枚目t=0.96）
  const p0 = { x: boardToPerspectiveX(posBoard || 20, 0), y: 218 };
  const p1 = { x: boardToPerspectiveX(spatBoard || posBoard || 12, 0.34), y: 158 };
  const p2 = { x: boardToPerspectiveX(hookBoard || spatBoard || 8, 0.74), y: 88 };
  const p3 = { x: boardToPerspectiveX(17.5, 0.96), y: 48 };

  return (
    <div style={{ ...styles.card, background: "#f8fafc", color: "#0f172a", border: "1px solid #cbd5e1" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <strong style={{ fontSize: 14 }}>🎳 真正面3Dレーン図解＆板枚数の数え方ガイド</strong>
        {hasLine && (
          <span style={{ fontSize: 10, background: "#dbeafe", color: "#1d4ed8", padding: "2px 7px", borderRadius: 999, fontWeight: 700 }}>
            入力ライン反映中
          </span>
        )}
      </div>
      <p style={{ fontSize: 11, color: "#334155", margin: "0 0 8px", lineHeight: 1.5 }}>
        真正面からピンを見た視点です。<strong>右のガター際が「1枚目（外）」</strong>、<strong>中央が「20枚目」</strong>、<strong>左のガター際が「39枚目（内）」</strong>です。
      </p>

      <div style={{ background: "#09111f", borderRadius: 12, padding: 8, overflow: "hidden" }}>
        <svg viewBox="0 0 560 250" style={{ width: "100%", height: "auto", display: "block" }}>
          <defs>
            <linearGradient id="laneWood3d" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#eab676" />
              <stop offset="55%" stopColor="#d49653" />
              <stop offset="100%" stopColor="#b97a38" />
            </linearGradient>
            <linearGradient id="oilOverlay3d" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="rgba(56, 189, 248, 0.34)" />
              <stop offset="85%" stopColor="rgba(56, 189, 248, 0.16)" />
              <stop offset="100%" stopColor="rgba(56, 189, 248, 0.0)" />
            </linearGradient>
          </defs>

          {/* 背景ピンデッキ壁 */}
          <rect x="206" y="14" width="148" height="34" rx="4" fill="#1e293b" stroke="#334155" />

          {/* 左右ガター（3D台形） */}
          <polygon points="62,222 85,222 216,44 206,44" fill="#1e293b" />
          <polygon points="475,222 498,222 354,44 344,44" fill="#1e293b" />

          {/* レーン本体（台形3Dパース: 手前x=85..475, 奥x=216..344） */}
          <polygon points="85,222 475,222 344,44 216,44" fill="url(#laneWood3d)" />

          {/* オイルゾーン（手前〜約42ft付近まで） */}
          <polygon points="85,222 475,222 372,82 188,82" fill="url(#oilOverlay3d)" />

          {/* 遠近板目ライン（左39枚目〜中央20枚目〜右1枚目） */}
          {[39, 35, 30, 25, 20, 15, 10, 5, 1].map((bNum) => {
            const xNear = boardToPerspectiveX(bNum, 0);
            const xFar = boardToPerspectiveX(bNum, 1);
            const isCenter = bNum === 20;
            const isEdge = bNum === 1 || bNum === 39;
            return (
              <line
                key={bNum}
                x1={xNear}
                y1={222}
                x2={xFar}
                y2={44}
                stroke={isCenter ? "rgba(15, 23, 42, 0.55)" : isEdge ? "#0f172a" : "rgba(120, 66, 18, 0.35)"}
                strokeWidth={isCenter ? "1.6" : "1"}
                strokeDasharray={isCenter ? "4 3" : undefined}
              />
            );
          })}

          {/* ファールライン（手前） */}
          <line x1="62" y1="222" x2="498" y2="222" stroke="#ef4444" strokeWidth="3.5" />

          {/* スパット（7個・15ft付近 t=0.34, y=158） */}
          {[35, 30, 25, 20, 15, 10, 5].map((bNum) => {
            const sx = boardToPerspectiveX(bNum, 0.34);
            return (
              <polygon
                key={bNum}
                points={`${sx},153 ${sx - 3.5},161 ${sx + 3.5},161`}
                fill="#0f172a"
              />
            );
          })}

          {/* 奥のピン10本（真正面ピラミッド配列） */}
          {[
            // 4列目（7, 8, 9, 10番ピン）
            [236, 36], [265, 36], [295, 36], [324, 36],
            // 3列目（4, 5, 6番ピン）
            [250, 40], [280, 40], [310, 40],
            // 2列目（2, 3番ピン）
            [265, 44], [295, 44],
            // 1列目（1番ヘッドピン）
            [280, 48],
          ].map(([px, py], idx) => (
            <g key={idx}>
              <rect x={px - 2.5} y={py - 11} width="5" height="11" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="0.9" />
              <line x1={px - 2} y1={py - 8} x2={px + 2} y2={py - 8} stroke="#ef4444" strokeWidth="1" />
            </g>
          ))}

          {/* 入力中の軌道ライン（立ち位置 → スパット → フッキング → ポケット） */}
          {hasLine && (
            <g>
              <path
                d={`M ${p0.x} ${p0.y} L ${p1.x} ${p1.y} Q ${p2.x} ${p2.y} ${p3.x} ${p3.y}`}
                fill="none"
                stroke="#2563eb"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx={p0.x} cy={p0.y} r="4.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />
              <circle cx={p1.x} cy={p1.y} r="4" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.2" />
              <circle cx={p2.x} cy={p2.y} r="4" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.2" />
            </g>
          )}

          {/* 板枚数ラベル（左＝39枚目・内 / 中央＝20枚目 / 右＝1枚目・外） */}
          <text x="58" y="240" fill="#fbbf24" fontSize="11" fontWeight="bold" textAnchor="start">
            ◀ 左 39枚目（内・クロス）
          </text>
          <text x="280" y="240" fill="#f8fafc" fontSize="11" fontWeight="bold" textAnchor="middle">
            中央 20枚目
          </text>
          <text x="502" y="240" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="end">
            右 1枚目（外・ガター際） ▶
          </text>

          {/* 距離ガイド */}
          <text x="488" y="160" fill="#bae6fd" fontSize="9.5" textAnchor="end">スパット(15ft)</text>
          <text x="425" y="86" fill="#7dd3fc" fontSize="9.5" textAnchor="end">オイル終端(約42ft)</text>
        </svg>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 6, marginTop: 8, fontSize: 11 }}>
        <div style={{ background: "#e2e8f0", borderRadius: 8, padding: 6 }}>
          <strong>左 25〜39枚目（内側）</strong>
          <div>左ガター側。外が削れて中へ寄る時のインサイドライン。</div>
        </div>
        <div style={{ background: "#e2e8f0", borderRadius: 8, padding: 6 }}>
          <strong>中央 15〜22枚目</strong>
          <div>20枚目がレーンど真ん中。オイル厚めゾーンの基準。</div>
        </div>
        <div style={{ background: "#e2e8f0", borderRadius: 8, padding: 6 }}>
          <strong>右 1〜10枚目（外側）</strong>
          <div>右ガター際が1枚目。ドライで曲がりが早く出やすい。</div>
        </div>
      </div>
    </div>
  );
}

function ClearableInput({ value, onChange, placeholder, type = "text", style = {} }) {
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", width: "100%", minWidth: 0 }}>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        style={{
          ...styles.input,
          paddingRight: value ? 28 : 10,
          ...style,
        }}
      />
      {value !== "" && value !== undefined && value !== null && (
        <button
          type="button"
          aria-label="クリア"
          onClick={() => onChange({ target: { value: "" } })}
          style={{
            position: "absolute",
            right: 6,
            width: 18,
            height: 18,
            borderRadius: "50%",
            border: "none",
            background: "rgba(148, 163, 184, 0.25)",
            color: "#f8fafc",
            fontSize: 11,
            lineHeight: "18px",
            textAlign: "center",
            cursor: "pointer",
            padding: 0,
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}

function BallAvatar({ imageUrl, label, size = 46 }) {
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    setImgErr(false);
  }, [imageUrl]);

  if (imageUrl && !imgErr) {
    return (
      <img
        src={imageUrl}
        alt={label}
        onError={() => setImgErr(true)}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          objectFit: "cover",
          border: "1px solid #38bdf8",
          flexShrink: 0,
          background: "#0f172a",
        }}
      />
    );
  }
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "radial-gradient(circle at 30% 28%, #475569, #0f172a 72%)",
        border: "1px solid #334155",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 800,
        fontSize: Math.max(10, Math.round(size * 0.25)),
        color: "#38bdf8",
      }}
    >
      {label}
    </div>
  );
}

function TargetScrollPicker({ value, onChange, onClose }) {
  const listRef = useRef(null);
  const numbers = useMemo(() => Array.from({ length: 201 }, (_, i) => 100 + i), []);
  const ITEM_H = 44;

  useEffect(() => {
    const idx = Math.max(0, numbers.indexOf(Number(value)));
    if (listRef.current) listRef.current.scrollTop = idx * ITEM_H;
  }, [numbers, value]);

  const handleScroll = () => {
    if (!listRef.current) return;
    const idx = Math.round(listRef.current.scrollTop / ITEM_H);
    const picked = numbers[Math.min(numbers.length - 1, Math.max(0, idx))];
    if (picked && picked !== value) onChange(picked);
  };

  return (
    <div style={styles.modalBackdrop} onClick={onClose}>
      <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <strong style={{ fontSize: 15 }}>目標アベレージ（スクロール選択）</strong>
          <button type="button" onClick={onClose} style={styles.primaryGlowBtnSmall}>
            決定 ({value})
          </button>
        </div>
        <div style={{ position: "relative", height: ITEM_H * 5, overflow: "hidden", borderRadius: 12, background: "#060b14", border: "1px solid #1e293b" }}>
          <div
            style={{
              position: "absolute",
              top: ITEM_H * 2,
              left: 0,
              right: 0,
              height: ITEM_H,
              background: "rgba(56, 189, 248, 0.14)",
              borderTop: "1px solid #38bdf8",
              borderBottom: "1px solid #38bdf8",
              pointerEvents: "none",
            }}
          />
          <div
            ref={listRef}
            onScroll={handleScroll}
            style={{
              height: "100%",
              overflowY: "scroll",
              scrollSnapType: "y mandatory",
              paddingTop: ITEM_H * 2,
              paddingBottom: ITEM_H * 2,
            }}
          >
            {numbers.map((n) => {
              const selected = n === Number(value);
              return (
                <div
                  key={n}
                  onClick={() => {
                    onChange(n);
                    if (listRef.current) {
                      listRef.current.scrollTo({ top: (n - 100) * ITEM_H, behavior: "smooth" });
                    }
                  }}
                  style={{
                    height: ITEM_H,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    scrollSnapAlign: "center",
                    fontSize: selected ? 26 : 18,
                    fontWeight: selected ? 800 : 500,
                    color: selected ? "#38bdf8" : "#64748b",
                    cursor: "pointer",
                  }}
                >
                  {n}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  appShell: {
    minHeight: "100vh",
    background: "#070d19",
    color: "#f1f5f9",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Hiragino Kaku Gothic ProN', sans-serif",
    paddingBottom: 92,
    overflowX: "hidden",
  },
  container: {
    width: "100%",
    maxWidth: 680,
    margin: "0 auto",
    padding: "12px 12px 24px",
    boxSizing: "border-box",
  },
  topHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
    background: "#070d19",
  },
  card: {
    background: "linear-gradient(180deg, #0f192d 0%, #0b1322 100%)",
    border: "1px solid #1e2d4a",
    borderRadius: 16,
    padding: 12,
    boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
    minWidth: 0,
    boxSizing: "border-box",
  },
  innerBox: {
    background: "#080f1c",
    border: "1px solid #1b2842",
    borderRadius: 12,
    padding: 10,
    minWidth: 0,
    boxSizing: "border-box",
  },
  segmentWrap: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    background: "#0b1322",
    border: "1px solid #1e2d4a",
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  segmentBtn: (active) => ({
    padding: "8px 4px",
    borderRadius: 9,
    border: "none",
    background: active ? "#17253f" : "transparent",
    color: active ? "#f8fafc" : "#94a3b8",
    fontWeight: active ? 700 : 500,
    fontSize: 12,
    cursor: "pointer",
    minWidth: 0,
  }),
  pillBtn: (active) => ({
    padding: "6px 10px",
    borderRadius: 999,
    border: active ? "1px solid #38bdf8" : "1px solid #233354",
    background: active ? "rgba(56, 189, 248, 0.16)" : "#0d1628",
    color: active ? "#38bdf8" : "#cbd5e1",
    fontWeight: 600,
    fontSize: 12,
    cursor: "pointer",
  }),
  dangerBtnSmall: {
    padding: "4px 9px",
    borderRadius: 8,
    border: "1px solid #7f1d1d",
    background: "rgba(127, 29, 29, 0.28)",
    color: "#fca5a5",
    fontWeight: 700,
    fontSize: 11,
    cursor: "pointer",
  },
  primaryGlowBtn: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 12,
    border: "1px solid #38bdf8",
    background: "linear-gradient(180deg, #1d4ed8 0%, #173a9e 100%)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: 14,
    boxShadow: "0 0 16px rgba(56, 189, 248, 0.3)",
    cursor: "pointer",
    boxSizing: "border-box",
  },
  primaryGlowBtnSmall: {
    padding: "6px 12px",
    borderRadius: 999,
    border: "1px solid #38bdf8",
    background: "linear-gradient(180deg, #1d4ed8 0%, #173a9e 100%)",
    color: "#fff",
    fontWeight: 700,
    fontSize: 12,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  input: {
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    background: "#070d19",
    border: "1px solid #243454",
    borderRadius: 10,
    color: "#f8fafc",
    padding: "8px 10px",
    fontSize: 13,
    outline: "none",
  },
  bottomNav: {
    position: "fixed",
    bottom: 0,
    left: 0,
    right: 0,
    background: "#070d19",
    borderTop: "1px solid #1e2d4a",
    display: "grid",
    gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
    padding: "6px 2px 10px",
    zIndex: 50,
  },
  modalBackdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(2, 6, 23, 0.88)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    zIndex: 100,
  },
  modalCard: {
    width: "100%",
    maxWidth: 560,
    maxHeight: "90vh",
    overflowY: "auto",
    background: "#0f192d",
    border: "1px solid #293d66",
    borderRadius: 16,
    padding: 14,
    color: "#f8fafc",
    boxSizing: "border-box",
  },
};

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [showAdminDrawer, setShowAdminDrawer] = useState(false);

  const [statsScope, setStatsScope] = useState("all");
  const [showTargetPicker, setShowTargetPicker] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [listMode, setListMode] = useState("folder");
  const [recType, setRecType] = useState("practice");
  const [recDate, setRecDate] = useState(getTodayStr());
  const [recVenue, setRecVenue] = useState("");
  const [gamesList, setGamesList] = useState([createEmptyGameSlot()]);
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [recVideoId, setRecVideoId] = useState("");
  const [recVideoLabel, setRecVideoLabel] = useState("");
  const [videoCompressPct, setVideoCompressPct] = useState(null);
  const [compareVideoId, setCompareVideoId] = useState("");
  const [recMemo, setRecMemo] = useState("");

  const [statsCalYear, setStatsCalYear] = useState(() => Number(getTodayStr().slice(0, 4)));
  const [statsCalMonth, setStatsCalMonth] = useState(() => Number(getTodayStr().slice(5, 7)));
  const [statsSelectedDate, setStatsSelectedDate] = useState(getTodayStr());

  const [laneSortPreset, setLaneSortPreset] = useState("house");
  const [arsenalSubSection, setArsenalSubSection] = useState("balls");
  const [selectedDetailBallId, setSelectedDetailBallId] = useState(null);
  const [verifyingBallId, setVerifyingBallId] = useState(null);
  const [verifyFeedback, setVerifyFeedback] = useState("");

  const [showAddBallModal, setShowAddBallModal] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [modalMaker, setModalMaker] = useState("ALL");
  const [modalCore, setModalCore] = useState("ALL");
  const [modalCover, setModalCover] = useState("ALL");
  const [pickingBall, setPickingBall] = useState(null);
  const [pickWeight, setPickWeight] = useState("15P");
  const [pickSurface, setPickSurface] = useState("");
  const [pickImageUrl, setPickImageUrl] = useState("");
  const [pickIsSub, setPickIsSub] = useState(false);

  const [officialPageUrl, setOfficialPageUrl] = useState("");
  const [showManualBallForm, setShowManualBallForm] = useState(false);
  const [manualBall, setManualBall] = useState({
    name: "",
    maker: "MOTIV",
    type: "対称",
    coverCategory: "ハイブリッド",
    surface: "箱出し",
    rg: "2.49",
    diff: "0.045",
    imageUrl: "",
  });

  const [aiBusy, setAiBusy] = useState(false);
  const [aiMessage, setAiMessage] = useState("");

  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(12);
  const [selectedDay, setSelectedDay] = useState(2);
  const [venueForm, setVenueForm] = useState({
    name: "",
    lanes: "",
    oilMemo: "",
    oilImageUrl: "",
    oilAnalysis: null,
  });
  const [venueAnalyzing, setVenueAnalyzing] = useState(false);
  const [tourneyForm, setTourneyForm] = useState({ date: getTodayStr(), name: "", venue: "", fee: "", memo: "" });
  const [voucherForm, setVoucherForm] = useState({ shop: "", count: 1, expiry: "" });
  const [financeForm, setFinanceForm] = useState({
    date: getTodayStr(),
    kind: "expense",
    category: "ゲーム代",
    amount: "",
  });

  useEffect(() => {
    loadFromIndexedDb((idbState) => {
      setState((prev) => {
        if (prev.balls.length === 0 && prev.sessions.length === 0 && (idbState.balls?.length || idbState.sessions?.length)) {
          const cat = mergeCatalogWithDefaults(idbState.catalog || []);
          return {
            ...DEFAULT_STATE,
            ...idbState,
            catalog: cat,
            balls: fixBallMakersAndSpecs(idbState.balls || [], cat),
            activeTab: normalizeTabId(idbState.activeTab),
          };
        }
        return prev;
      });
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    saveToIndexedDb(state);
  }, [state]);

  const setTab = (tabId) => setState((prev) => ({ ...prev, activeTab: normalizeTabId(tabId) }));

  const draft = state.dailyAdjustDraft || DEFAULT_STATE.dailyAdjustDraft;

  const updateAdjustDraft = (updater) => {
    setState((prev) => {
      const curDraft = prev.dailyAdjustDraft || DEFAULT_STATE.dailyAdjustDraft;
      const nextDraft = typeof updater === "function" ? updater(curDraft) : { ...curDraft, ...updater };
      return { ...prev, dailyAdjustDraft: nextDraft };
    });
  };

  const syncAdjustScoreToStats = (targetDate, centerName, gameNumber, scoreNum) => {
    if (!scoreNum || scoreNum <= 0 || scoreNum > 300) return;
    const sessionId = `adj_ses_${targetDate}_g${gameNumber}`;
    setState((prev) => {
      const existingIdx = prev.sessions.findIndex((s) => s.id === sessionId);
      const newSession = {
        id: sessionId,
        date: targetDate,
        type: "practice",
        venue: centerName || "センター未設定",
        scores: [scoreNum],
        totalGames: 1,
        usedBallIds: [],
        gameBallIds: [[]],
        memo: `アジャストシート Game ${gameNumber} 自動連携`,
      };
      const nextSessions =
        existingIdx >= 0
          ? prev.sessions.map((s, i) => (i === existingIdx ? newSession : s))
          : [newSession, ...prev.sessions];
      return { ...prev, sessions: nextSessions };
    });
  };

  const handleAdjustDateChange = (newDate) => {
    updateAdjustDraft({ date: newDate, sheetDay: getTodayStr() });
    setRecDate(newDate);
    setStatsSelectedDate(newDate);
    const parts = String(newDate).split("-");
    if (parts.length === 3) {
      const y = Number(parts[0]);
      const m = Number(parts[1]);
      const d = Number(parts[2]);
      if (y >= 2025 && y <= 2030) {
        setCalYear(y);
        setStatsCalYear(y);
      }
      if (m >= 1 && m <= 12) {
        setCalMonth(m);
        setStatsCalMonth(m);
      }
      if (d >= 1 && d <= 31) setSelectedDay(d);
    }
  };

  const turnAdjustToPrevGame = () => {
    const curG = Number(draft.gameNo) || 1;
    if (curG <= 1) return;
    const prevGame = String(curG - 1);
    updateAdjustDraft((cur) => ({
      ...cur,
      gameNo: prevGame,
      entries: createEmptyGameEntries(),
      note: "",
    }));
    setAiMessage(`Game ${prevGame} へ戻りました。`);
  };

  const turnAdjustToNextGame = () => {
    const curG = Number(draft.gameNo) || 1;
    syncAdjustScoreToStats(draft.date, draft.center, curG, Number(draft.score));
    const nextGame = String(curG + 1);
    updateAdjustDraft((cur) => ({
      ...cur,
      gameNo: nextGame,
      score: "200",
      entries: createEmptyGameEntries(),
      note: "",
    }));
    setAiMessage(`Game ${curG} を成績へ保存し、Game ${nextGame} へめくりました。`);
  };

  const saveAdjustSheetToHistory = () => {
    const curG = Number(draft.gameNo) || 1;
    syncAdjustScoreToStats(draft.date, draft.center, curG, Number(draft.score));
    const record = {
      id: `adj_${Date.now()}`,
      ...draft,
    };
    setState((prev) => {
      const filteredOld = prev.adjustSheets.filter(
        (a) => !(a.date === draft.date && String(a.gameNo) === String(draft.gameNo))
      );
      return {
        ...prev,
        adjustSheets: [record, ...filteredOld],
      };
    });
    setAiMessage(`Game ${curG} を保存し、成績とカレンダーへ反映しました。`);
  };

  const deleteAdjustSheet = (sheet) => {
    if (sheet.isDraft) {
      updateAdjustDraft({
        center: "",
        entries: createEmptyGameEntries(),
        note: "",
      });
    } else {
      setState((prev) => ({
        ...prev,
        adjustSheets: prev.adjustSheets.filter((a) => a.id !== sheet.id),
      }));
    }
    setAiMessage("アジャストシートを削除しました。");
  };

  const adjustMoveSummary = useMemo(() => {
    const sheetsForDate = [
      ...state.adjustSheets.filter((a) => a.date === statsSelectedDate),
      ...(draft.date === statsSelectedDate ? [draft] : []),
    ].sort((a, b) => (Number(a.gameNo) || 0) - (Number(b.gameNo) || 0));

    const points = [];
    sheetsForDate.forEach((sh) => {
      ADJUST_ROWS.forEach((rk) => {
        const r = sh.entries?.[rk];
        if (r && (r.pos || r.spat || r.hook)) {
          points.push(`G${sh.gameNo}(${rk}F): 立ち${r.pos || "-"}→スパ${r.spat || "-"}→フ${r.hook || "-"}`);
        }
      });
    });
    return points;
  }, [state.adjustSheets, draft, statsSelectedDate]);

  // 現在のアジャストシートで最後に入力されたフレーム行を3Dレーン図にリアルタイム反映
  const latestAdjustRow = useMemo(() => {
    for (let i = ADJUST_ROWS.length - 1; i >= 0; i--) {
      const row = draft.entries?.[ADJUST_ROWS[i]];
      if (row && (row.pos || row.spat || row.hook)) return row;
    }
    return null;
  }, [draft.entries]);

  const scopedStats = useMemo(() => {
    const filtered =
      statsScope === "all"
        ? state.sessions
        : state.sessions.filter((s) => s.type === statsScope);
    const allScores = filtered.flatMap((s) =>
      (s.scores || []).map((n) => Number(n)).filter((n) => !Number.isNaN(n) && n > 0)
    );
    const totalGames = allScores.length;
    const avg = totalGames ? allScores.reduce((a, b) => a + b, 0) / totalGames : null;
    const high = totalGames ? Math.max(...allScores) : null;
    const diffToTarget = avg !== null ? avg - Number(state.targetAverage || 200) : null;

    let spareAttempts = 0;
    let tenPinAttempts = 0;
    let sevenPinAttempts = 0;

    filtered.forEach((ses) => {
      (ses.rawGames || []).forEach((g) => {
        const pinsArr = Array.isArray(g.standingPins) ? g.standingPins : [];
        pinsArr.forEach((st) => {
          if (Array.isArray(st) && st.length > 0) {
            spareAttempts += 1;
            if (st.length === 1 && st[0] === 10) tenPinAttempts += 1;
            if (st.length === 1 && st[0] === 7) sevenPinAttempts += 1;
          }
        });
      });
    });

    return {
      filtered,
      allScores,
      totalGames,
      avg,
      high,
      diffToTarget,
      spareAttempts,
      tenPinRate: tenPinAttempts > 0 ? `${tenPinAttempts}回記録` : "-",
      sevenPinRate: sevenPinAttempts > 0 ? `${sevenPinAttempts}回記録` : "-",
    };
  }, [state.sessions, statsScope, state.targetAverage]);

  const dailyAvgMap = useMemo(() => {
    const map = {};
    scopedStats.filtered.forEach((ses) => {
      if (!ses.date) return;
      const valid = (ses.scores || []).map(Number).filter((n) => !Number.isNaN(n) && n > 0);
      if (!valid.length) return;
      if (!map[ses.date]) map[ses.date] = { sum: 0, count: 0 };
      map[ses.date].sum += valid.reduce((a, b) => a + b, 0);
      map[ses.date].count += valid.length;
    });
    const out = {};
    Object.keys(map).forEach((d) => {
      out[d] = {
        avg: (map[d].sum / map[d].count).toFixed(1),
        games: map[d].count,
      };
    });
    return out;
  }, [scopedStats.filtered]);

  const statsCalendarCells = useMemo(() => {
    const firstDow = new Date(statsCalYear, statsCalMonth - 1, 1).getDay();
    const daysInMonth = new Date(statsCalYear, statsCalMonth, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDow; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [statsCalYear, statsCalMonth]);

  const selectedDateAdjustSheets = useMemo(() => {
    const saved = state.adjustSheets.filter((a) => a.date === statsSelectedDate);
    if (draft.date === statsSelectedDate) {
      const hasDraftContent =
        draft.center ||
        draft.note ||
        Object.values(draft.entries || {}).some((r) => r.ballNo || r.pos || r.spat || r.hook || r.pin || r.note);
      const alreadySavedSameGame = saved.some((s) => String(s.gameNo) === String(draft.gameNo));
      if (hasDraftContent && !alreadySavedSameGame) {
        return [{ id: "current_draft", isDraft: true, ...draft }, ...saved];
      }
    }
    return saved;
  }, [state.adjustSheets, statsSelectedDate, draft]);

  const selectedDateSessions = useMemo(
    () => scopedStats.filtered.filter((s) => s.date === statsSelectedDate),
    [scopedStats.filtered, statsSelectedDate]
  );

  const ballAnalyticsList = useMemo(() => {
    const venueOilMap = {};
    state.venues.forEach((v) => {
      if (v.name) {
        venueOilMap[v.name] = v.oilAnalysis?.lengthFt
          ? `${v.oilAnalysis.patternName || ""} ${v.oilAnalysis.lengthFt}ft`
          : v.oilMemo || "標準";
      }
    });
    state.adjustSheets.forEach((a) => {
      if (a.center && a.length) venueOilMap[a.center] = `${a.length}ft / ${a.ratioLeft}:${a.ratioRight}`;
    });

    return state.balls.map((b) => {
      let scoreSum = 0;
      let scoredGames = 0;
      const condScores = {};

      state.sessions.forEach((ses) => {
        const validScores = (ses.scores || []).map(Number).filter((n) => !Number.isNaN(n) && n > 0);
        const condTag = venueOilMap[ses.venue] || (ses.type === "tournament" ? "競技会" : "練習レーン");
        validScores.forEach((sc, idx) => {
          const gBalls = Array.isArray(ses.gameBallIds?.[idx])
            ? ses.gameBallIds[idx]
            : ses.usedBallIds || [];
          if (gBalls.includes(b.id)) {
            scoreSum += sc;
            scoredGames += 1;
            if (!condScores[condTag]) condScores[condTag] = { sum: 0, cnt: 0 };
            condScores[condTag].sum += sc;
            condScores[condTag].cnt += 1;
          }
        });
      });

      const avgScore = scoredGames > 0 ? (scoreSum / scoredGames).toFixed(1) : "-";
      const bestCondEntry = Object.entries(condScores)
        .map(([tag, st]) => ({ tag, avg: st.sum / st.cnt, cnt: st.cnt }))
        .sort((a, b2) => b2.avg - a.avg)[0];

      return {
        ...b,
        games: Number(b.totalGames || 0),
        avgScore,
        bestCond: bestCondEntry ? `${bestCondEntry.tag} (AVG ${bestCondEntry.avg.toFixed(1)})` : "データ蓄積中",
      };
    });
  }, [state.balls, state.sessions, state.venues, state.adjustSheets]);

  const ballStatsMap = useMemo(() => {
    const map = {};
    ballAnalyticsList.forEach((item) => {
      map[item.id] = item;
    });
    return map;
  }, [ballAnalyticsList]);

  const recordedVideos = useMemo(() => {
    return state.sessions
      .filter((s) => s.videoId)
      .map((s) => ({
        id: s.videoId,
        label: `${s.date} ${s.venue} (${s.videoLabel || "投球動画"})`,
      }));
  }, [state.sessions]);

  const handleScoreImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiBusy(true);
    setAiMessage("スコア写真を解析し、合計・フレーム・残りピンへ反映中...");
    try {
      const { base64, mimeType } = await compressImageToDataUrl(file, 1100, 0.8);
      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "score_image",
          provider: state.aiConfig.mode === "external_chatgpt" ? "chatgpt" : "gemini",
          userApiKey: (state.aiConfig.userApiKey || "").trim(),
          imageBase64: base64,
          mimeType,
        }),
      });

      const rawText = await res.text();
      let json = null;
      try {
        json = JSON.parse(rawText);
      } catch {
        throw new Error("サーバーからJSON以外の応答が返りました。");
      }

      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || `通信エラー (${res.status})`);
      }

      const d = json.data || {};
      const extractedGames = Array.isArray(d.games) ? d.games : [];

      if (extractedGames.length > 0) {
        const currentBalls = currentGame.usedBallIds || [];
        const nextSlots = extractedGames.map((eg) => {
          const parsedFrames = Array.from({ length: 10 }, (_, idx) => {
            const fr = eg.frames?.[idx] || {};
            return {
              b1: fr.b1 || "",
              b2: fr.b2 || "",
              fScore: fr.fScore || "",
            };
          });
          const parsedPins = Array.from({ length: 10 }, (_, idx) => {
            const st = eg.standingPins?.[idx];
            return Array.isArray(st) ? st : [];
          });
          const fallbackTotal =
            eg.totalScore ||
            String(
              Math.max(
                0,
                ...parsedFrames.map((f) => Number(f.fScore) || 0),
                parsedFrames.reduce((a, f) => a + (Number(f.fScore) || 0), 0)
              ) || ""
            );
          return {
            mode: "total",
            totalScore: String(fallbackTotal || ""),
            usedBallIds: [...currentBalls],
            frames: parsedFrames,
            standingPins: parsedPins,
          };
        });
        setGamesList(nextSlots);
        setActiveGameIdx(0);
        setAiMessage(
          `読取完了（${nextSlots.length}G分）：合計・各フレーム・残りピン（記載分のみ）へ反映しました。`
        );
      } else if (Array.isArray(d.scores) && d.scores.length > 0) {
        setGamesList(
          d.scores.map((sc) => ({
            ...createEmptyGameSlot(),
            mode: "total",
            totalScore: String(sc),
          }))
        );
        setActiveGameIdx(0);
        setAiMessage(`スコア読取完了：${d.scores.join(" / ")}`);
      } else {
        setAiMessage("スコアを読み取れませんでした。直接入力してください。");
      }

      if (d.venueHint) setRecVenue(d.venueHint);
    } catch (err) {
      setAiMessage(`読取エラー: ${err.message}`);
    } finally {
      setAiBusy(false);
      e.target.value = "";
    }
  };

  // ボウリング場登録：レーンコンディション画像アップロード＆AI分析
  const handleVenueConditionImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVenueAnalyzing(true);
    setAiMessage("レーンコンディション画像を圧縮・AI解析中...");
    try {
      const { dataUrl, base64, mimeType } = await compressImageToDataUrl(file, 960, 0.8);
      setVenueForm((prev) => ({ ...prev, oilImageUrl: dataUrl }));

      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "lane_condition",
          provider: state.aiConfig.mode === "external_chatgpt" ? "chatgpt" : "gemini",
          userApiKey: (state.aiConfig.userApiKey || "").trim(),
          imageBase64: base64,
          mimeType,
          venueName: venueForm.name,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok || !json.analysis) {
        throw new Error(json?.error || "レーンコンディション解析に失敗しました");
      }
      const an = json.analysis;
      const autoMemo = [
        an.patternName ? `【${an.patternName}】` : "",
        an.lengthFt ? `${an.lengthFt}ft` : "",
        an.oilVolumeMl ? `${an.oilVolumeMl}mL` : "",
        an.ratio ? `(${an.ratio})` : "",
        an.difficulty ? `[${an.difficulty}]` : "",
        an.summary,
      ]
        .filter(Boolean)
        .join(" ");

      setVenueForm((prev) => ({
        ...prev,
        oilImageUrl: dataUrl,
        oilAnalysis: an,
        oilMemo: autoMemo || prev.oilMemo,
      }));
      setAiMessage("レーンコンディション画像をAI分析し、オイルメモへ反映しました。");
    } catch (err) {
      setAiMessage(`オイル分析エラー: ${err.message}`);
    } finally {
      setVenueAnalyzing(false);
      e.target.value = "";
    }
  };

  // 登録済みボウリング場に後からレーンコンディション画像をアップロード＆分析する
  const handleAnalyzeExistingVenue = async (venueId, file) => {
    if (!file) return;
    const target = state.venues.find((v) => v.id === venueId);
    setVenueAnalyzing(true);
    setAiMessage(`「${target?.name || "センター"}」のレーンコンディション画像を解析中...`);
    try {
      const { dataUrl, base64, mimeType } = await compressImageToDataUrl(file, 960, 0.8);
      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "lane_condition",
          provider: state.aiConfig.mode === "external_chatgpt" ? "chatgpt" : "gemini",
          userApiKey: (state.aiConfig.userApiKey || "").trim(),
          imageBase64: base64,
          mimeType,
          venueName: target?.name || "",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok || !json.analysis) {
        throw new Error(json?.error || "解析エラー");
      }
      const an = json.analysis;
      setState((prev) => ({
        ...prev,
        venues: prev.venues.map((v) =>
          v.id === venueId
            ? {
                ...v,
                oilImageUrl: dataUrl,
                oilAnalysis: an,
                oilMemo: `${an.patternName ? `【${an.patternName}】` : ""}${an.lengthFt ? `${an.lengthFt}ft ` : ""}${an.summary}`,
              }
            : v
        ),
      }));
      setAiMessage(`「${target?.name}」のオイル分析を保存しました。`);
    } catch (err) {
      setAiMessage(`オイル分析エラー: ${err.message}`);
    } finally {
      setVenueAnalyzing(false);
    }
  };

  // マイボール詳細画面からAIで公式サイトスペックと整合チェック＆自動修正
  const handleVerifyBallWithOfficialAi = async (ball) => {
    if (!ball) return;
    setVerifyingBallId(ball.id);
    setVerifyFeedback("公式サイトの公表スペックとAIで照合中...");
    try {
      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "verify_ball_specs",
          provider: state.aiConfig.mode === "external_chatgpt" ? "chatgpt" : "gemini",
          userApiKey: (state.aiConfig.userApiKey || "").trim(),
          ballName: ball.name,
          enName: ball.enName || "",
          maker: ball.maker || "",
          weight: ball.weight || "15P",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok || !json.verified) {
        throw new Error(json?.error || "公式サイト照合に失敗しました");
      }

      const v = json.verified;
      const inferred = inferMakerAndDistributor(v.officialName || ball.name, v.enName, v.maker);

      setState((prev) => ({
        ...prev,
        balls: prev.balls.map((b) => {
          if (b.id !== ball.id) return b;
          const mergedBallForWeight = {
            ...b,
            rg: v.rg15,
            diff: v.diff15,
            weightSpecs: v.weightSpecs || b.weightSpecs,
          };
          const wSpecs = getSpecsForWeight(mergedBallForWeight, b.weight || "15P");
          return {
            ...b,
            name: v.officialName || b.name,
            enName: v.enName || b.enName,
            maker: v.maker || inferred.maker,
            distributor: inferred.distributor,
            coreType: v.coreType || b.coreType,
            coverCategory: v.coverCategory || b.coverCategory,
            coverName: v.coverName || b.coverName,
            coreName: v.coreName || b.coreName,
            surface: v.surface || b.surface,
            mbDiff: v.mbDiff15 ?? b.mbDiff,
            weightSpecs: v.weightSpecs || b.weightSpecs,
            rg: wSpecs.rg,
            diff: wSpecs.diff,
            coreStrength: wSpecs.coreStrength,
            backendCut: wSpecs.backendCut,
          };
        }),
      }));

      setVerifyFeedback(
        `照合完了（${v.maker} / 15P: RG ${v.rg15}・Diff ${v.diff15}）：${v.note}`
      );
    } catch (err) {
      setVerifyFeedback(`照合エラー: ${err.message}`);
    } finally {
      setVerifyingBallId(null);
    }
  };

  const handleVideoFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoCompressPct(5);
    setAiMessage("動画を画質を保ちつつ圧縮中...");
    try {
      const { blob, compressed } = await compressVideoFile(file, (pct) => setVideoCompressPct(pct));
      const vid = `vid_${Date.now()}`;
      await saveVideoBlobToIdb(vid, blob);
      if (recVideoId) await deleteVideoBlobFromIdb(recVideoId);
      setRecVideoId(vid);
      setRecVideoLabel(file.name || "投球動画");
      const mb = (blob.size / (1024 * 1024)).toFixed(1);
      setAiMessage(`動画を保存しました（${mb}MB${compressed ? "・圧縮済" : ""}）。`);
    } catch (err) {
      setAiMessage(`動画保存エラー: ${err.message}`);
    } finally {
      setVideoCompressPct(null);
      e.target.value = "";
    }
  };

  const updateActiveGame = (updater) => {
    setGamesList((prev) => prev.map((g, idx) => (idx === activeGameIdx ? updater(g) : g)));
  };

  const toggleBallForActiveGame = (ballId) => {
    updateActiveGame((g) => {
      const cur = Array.isArray(g.usedBallIds) ? g.usedBallIds : [];
      const next = cur.includes(ballId) ? cur.filter((id) => id !== ballId) : [...cur, ballId];
      return { ...g, usedBallIds: next };
    });
  };

  const toggleStandingPinDirect = (frameIdx, pinNum) => {
    updateActiveGame((g) => {
      const copyPins = [...(g.standingPins || Array.from({ length: 10 }, () => []))];
      const cur = Array.isArray(copyPins[frameIdx]) ? copyPins[frameIdx] : [];
      const next = cur.includes(pinNum)
        ? cur.filter((p) => p !== pinNum)
        : [...cur, pinNum].sort((a, b) => a - b);
      copyPins[frameIdx] = next;
      return { ...g, standingPins: copyPins };
    });
  };

  const startEditSession = (ses) => {
    setEditingSessionId(ses.id);
    setRecType(ses.type === "tournament" ? "tournament" : "practice");
    setRecDate(ses.date || getTodayStr());
    setRecVenue(ses.venue === "センター未設定" ? "" : ses.venue || "");
    setRecMemo(ses.memo || "");
    setRecVideoId(ses.videoId || "");
    setRecVideoLabel(ses.videoLabel || "");
    const slots = (ses.scores || [200]).map((sc, idx) => {
      const savedSlot = ses.rawGames?.[idx];
      if (savedSlot) return savedSlot;
      const gBalls = Array.isArray(ses.gameBallIds?.[idx])
        ? ses.gameBallIds[idx]
        : ses.usedBallIds || [];
      return {
        ...createEmptyGameSlot(gBalls),
        mode: "total",
        totalScore: String(sc),
      };
    });
    setGamesList(slots.length ? slots : [createEmptyGameSlot()]);
    setActiveGameIdx(0);
    setShowRecordForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteSession = async (sesId) => {
    const target = state.sessions.find((s) => s.id === sesId);
    if (target?.videoId) {
      await deleteVideoBlobFromIdb(target.videoId);
    }
    setState((prev) => {
      if (!target) return prev;
      const ballDecMap = {};
      (target.scores || []).forEach((_, idx) => {
        const gBalls = Array.isArray(target.gameBallIds?.[idx])
          ? target.gameBallIds[idx]
          : target.usedBallIds || [];
        gBalls.forEach((bId) => {
          ballDecMap[bId] = (ballDecMap[bId] || 0) + 1;
        });
      });
      return {
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== sesId),
        balls: prev.balls.map((b) => {
          const dec = ballDecMap[b.id] || 0;
          if (!dec) return b;
          return {
            ...b,
            gamesSinceMaint: Math.max(0, Number(b.gamesSinceMaint || 0) - dec),
            totalGames: Math.max(0, Number(b.totalGames || 0) - dec),
          };
        }),
      };
    });
    setAiMessage("ゲーム記録を削除しました。");
  };

  const handleSaveSession = (e) => {
    e.preventDefault();
    const validSlots = gamesList
      .map((g) => ({ slot: g, score: calcGameScore(g) }))
      .filter((x) => x.score > 0 && x.score <= 300);

    if (!validSlots.length) return;
    const computedScores = validSlots.map((x) => x.score);
    const gameBallIds = validSlots.map((x) => [...(x.slot.usedBallIds || [])]);
    const unionBallIds = Array.from(new Set(gameBallIds.flat()));

    const newBallAddMap = {};
    gameBallIds.forEach((ids) => {
      ids.forEach((bId) => {
        newBallAddMap[bId] = (newBallAddMap[bId] || 0) + 1;
      });
    });

    setState((prev) => {
      const oldSession = editingSessionId
        ? prev.sessions.find((s) => s.id === editingSessionId)
        : null;
      const oldBallSubMap = {};
      if (oldSession) {
        (oldSession.scores || []).forEach((_, idx) => {
          const oldIds = Array.isArray(oldSession.gameBallIds?.[idx])
            ? oldSession.gameBallIds[idx]
            : oldSession.usedBallIds || [];
          oldIds.forEach((bId) => {
            oldBallSubMap[bId] = (oldBallSubMap[bId] || 0) + 1;
          });
        });
      }

      const sessionObj = {
        id: editingSessionId || `ses_${Date.now()}`,
        date: recDate,
        type: recType === "tournament" ? "tournament" : "practice",
        venue: recVenue.trim() || "センター未設定",
        scores: computedScores,
        totalGames: computedScores.length,
        usedBallIds: unionBallIds,
        gameBallIds,
        rawGames: validSlots.map((x) => x.slot),
        videoId: recVideoId || "",
        videoLabel: recVideoLabel || "",
        memo: recMemo.trim(),
      };

      const nextSessions = editingSessionId
        ? prev.sessions.map((s) => (s.id === editingSessionId ? sessionObj : s))
        : [sessionObj, ...prev.sessions];

      const nextBalls = prev.balls.map((b) => {
        const delta = (newBallAddMap[b.id] || 0) - (oldBallSubMap[b.id] || 0);
        if (!delta) return b;
        return {
          ...b,
          gamesSinceMaint: Math.max(0, Number(b.gamesSinceMaint || 0) + delta),
          totalGames: Math.max(0, Number(b.totalGames || 0) + delta),
        };
      });

      return {
        ...prev,
        sessions: nextSessions,
        balls: nextBalls,
      };
    });

    setStatsSelectedDate(recDate);
    setEditingSessionId(null);
    setGamesList([createEmptyGameSlot()]);
    setActiveGameIdx(0);
    setRecVideoId("");
    setRecVideoLabel("");
    setRecMemo("");
    setShowRecordForm(false);
  };

  const handleMaintenanceAction = (ballId, maintKey, actionLabel, resetCounter = true) => {
    const targetBall = state.balls.find((b) => b.id === ballId);
    if (!targetBall) return;
    const today = getTodayStr();
    setState((prev) => ({
      ...prev,
      balls: prev.balls.map((b) =>
        b.id === ballId
          ? {
              ...b,
              gamesSinceMaint: resetCounter ? 0 : b.gamesSinceMaint,
              lastMaintType: actionLabel,
              maintDates: {
                ...(b.maintDates || {}),
                [maintKey]: today,
              },
            }
          : b
      ),
      maintLogs: [
        {
          id: `m_${Date.now()}`,
          date: today,
          ballId,
          ballName: targetBall.name,
          action: actionLabel,
          gamesAtAction: targetBall.gamesSinceMaint,
        },
        ...prev.maintLogs,
      ],
    }));
  };

  const handleChangeRegisteredBallWeight = (ballId, newWeight) => {
    setState((prev) => ({
      ...prev,
      balls: prev.balls.map((b) => {
        if (b.id !== ballId) return b;
        const catItem = prev.catalog.find((c) => c.name === b.name);
        const sourceBall = catItem
          ? {
              ...catItem,
              ...b,
              weightSpecs: b.weightSpecs || catItem.weightSpecs,
              rg: b.rg || catItem.rg,
              diff: b.diff || catItem.diff,
              coreStrength: b.coreStrength || catItem.coreStrength,
              backendCut: b.backendCut || catItem.backendCut,
            }
          : b;
        const wSpecs = getSpecsForWeight(sourceBall, newWeight);
        return {
          ...b,
          weight: newWeight,
          weightSpecs: sourceBall.weightSpecs,
          rg: wSpecs.rg,
          diff: wSpecs.diff,
          coreStrength: wSpecs.coreStrength,
          backendCut: wSpecs.backendCut,
        };
      }),
    }));
  };

  const handleAddPhotoToRegisteredBall = async (ballId, file) => {
    if (!file) return;
    const { dataUrl } = await compressImageToDataUrl(file, 640, 0.78);
    setState((prev) => ({
      ...prev,
      balls: prev.balls.map((b) => {
        if (b.id !== ballId) return b;
        const nextImgs = Array.from(new Set([...(b.imageUrls || []), b.imageUrl, dataUrl].filter(Boolean)));
        return { ...b, imageUrl: dataUrl, imageUrls: nextImgs };
      }),
    }));
  };

  const handleImportOfficialUrl = async () => {
    const trimmed = officialPageUrl.trim();
    if (!trimmed) return;
    setAiBusy(true);
    setAiMessage("メーカー公式サイトからスペック表・画像を抽出中...");
    try {
      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "official_url",
          url: trimmed,
        }),
      });
      const raw = await res.text();
      const json = JSON.parse(raw);
      if (!res.ok || !json?.ok || !json.ball) {
        throw new Error(json?.error || "公式ページの取得に失敗しました");
      }

      const b = json.ball;
      const inferred = inferMakerAndDistributor(b.name, b.enName, b.maker);
      const newCatItem = {
        id: `cat_url_${Date.now()}`,
        name: b.name,
        enName: b.enName || "",
        maker: inferred.maker,
        distributor: inferred.distributor,
        releaseYm: "公式取込",
        type: b.type || "対称",
        coverCategory: b.coverCategory || "ハイブリッド",
        surface: b.surface || "箱出し",
        rg: Number(b.rg) || 2.5,
        diff: Number(b.diff) || 0.045,
        weightSpecs: b.weightSpecs,
        coreStrength: b.type === "非対称" ? 8.2 : b.type === "スペア" ? 1.8 : 6.5,
        backendCut: b.coverCategory === "パール" ? 8.0 : b.coverCategory === "ソリッド" ? 6.2 : 7.2,
        imageUrl: b.imageUrl || "",
        imageUrls: Array.isArray(b.imageUrls) ? b.imageUrls : b.imageUrl ? [b.imageUrl] : [],
        sourceUrl: b.sourceUrl,
      };

      setState((prev) => {
        const filtered = prev.catalog.filter((c) => c.name !== newCatItem.name);
        return { ...prev, catalog: [newCatItem, ...filtered] };
      });
      setOfficialPageUrl("");
      setPickingBall(newCatItem);
      setPickWeight("15P");
      setPickSurface(newCatItem.surface || "箱出し");
      setPickImageUrl(newCatItem.imageUrl || "");
      setPickIsSub(false);
      setAiMessage(`「${newCatItem.name}」を取り込みました。`);
    } catch (err) {
      setAiMessage(`取込エラー: ${err.message}`);
    } finally {
      setAiBusy(false);
    }
  };

  const handleAddManualCatalogBall = (e) => {
    e.preventDefault();
    if (!manualBall.name.trim()) return;
    const inferred = inferMakerAndDistributor(manualBall.name, "", manualBall.maker);
    const newCatItem = {
      id: `cat_man_${Date.now()}`,
      name: manualBall.name.trim(),
      enName: "",
      maker: manualBall.maker || inferred.maker,
      distributor: inferred.distributor,
      releaseYm: "手動登録",
      type: manualBall.type,
      coverCategory: manualBall.coverCategory,
      surface: manualBall.surface.trim() || "箱出し",
      rg: Number(manualBall.rg) || 2.5,
      diff: Number(manualBall.diff) || 0.045,
      coreStrength: manualBall.type === "非対称" ? 8.2 : manualBall.type === "スペア" ? 1.8 : 6.5,
      backendCut: manualBall.coverCategory === "パール" ? 8.0 : 6.8,
      imageUrl: manualBall.imageUrl.trim(),
      imageUrls: manualBall.imageUrl.trim() ? [manualBall.imageUrl.trim()] : [],
      isManual: true,
    };
    setState((prev) => ({
      ...prev,
      catalog: [newCatItem, ...prev.catalog.filter((c) => c.name !== newCatItem.name)],
    }));
    setShowManualBallForm(false);
    setPickingBall(newCatItem);
    setPickWeight("15P");
    setPickSurface(newCatItem.surface);
    setPickImageUrl(newCatItem.imageUrl || "");
    setManualBall({
      name: "",
      maker: "MOTIV",
      type: "対称",
      coverCategory: "ハイブリッド",
      surface: "箱出し",
      rg: "2.49",
      diff: "0.045",
      imageUrl: "",
    });
  };

  const confirmAddBallToArsenal = () => {
    if (!pickingBall) return;
    const inferred = inferMakerAndDistributor(pickingBall.name, pickingBall.enName, pickingBall.maker);
    const wSpecs = getSpecsForWeight(pickingBall, pickWeight);
    const chosenImg = pickImageUrl || pickingBall.imageUrl || "";
    setState((prev) => ({
      ...prev,
      balls: [
        ...prev.balls,
        {
          id: `b_${Date.now()}`,
          slot: prev.balls.length + 1,
          name: pickingBall.name,
          enName: pickingBall.enName || "",
          maker: inferred.maker,
          distributor: inferred.distributor,
          weight: pickWeight,
          coreType: pickingBall.type || "対称",
          coverCategory: pickingBall.coverCategory || "ハイブリッド",
          coverName: pickingBall.coverName || "",
          coreName: pickingBall.coreName || "",
          surface: pickSurface.trim() || pickingBall.surface || "箱出し",
          rg: wSpecs.rg,
          diff: wSpecs.diff,
          mbDiff: pickingBall.mbDiff ?? 0,
          weightSpecs: pickingBall.weightSpecs || undefined,
          isSpare: pickingBall.type === "スペア" || pickingBall.coverCategory === "ポリ",
          isSub: pickIsSub,
          gamesSinceMaint: 0,
          totalGames: 0,
          lastMaintType: "新規登録",
          maintDates: {},
          coreStrength: wSpecs.coreStrength,
          backendCut: wSpecs.backendCut,
          imageUrl: chosenImg,
          imageUrls: Array.from(new Set([...(pickingBall.imageUrls || []), chosenImg].filter(Boolean))),
        },
      ],
    }));
    setPickingBall(null);
    setShowAddBallModal(false);
  };

  const filteredModalCatalog = useMemo(() => {
    return state.catalog.filter((item) => {
      if (modalMaker !== "ALL" && item.maker !== modalMaker) return false;
      if (modalCore !== "ALL" && item.type !== modalCore) return false;
      if (modalCover !== "ALL" && item.coverCategory !== modalCover) return false;
      const q = modalSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.enName || "").toLowerCase().includes(q) ||
        (item.maker || "").toLowerCase().includes(q)
      );
    });
  }, [state.catalog, modalMaker, modalCore, modalCover, modalSearch]);

  const sortedBalls = useMemo(() => {
    const list = [...ballAnalyticsList];
    if (laneSortPreset === "long") return list.sort((a, b) => Number(b.coreStrength || 0) - Number(a.coreStrength || 0));
    if (laneSortPreset === "short") return list.sort((a, b) => Number(a.coreStrength || 0) - Number(b.coreStrength || 0));
    if (laneSortPreset === "medium") {
      return list.sort(
        (a, b) =>
          Number(b.coreStrength || 0) + Number(b.backendCut || 0) - (Number(a.coreStrength || 0) + Number(a.backendCut || 0))
      );
    }
    return list.sort((a, b) => Number(b.backendCut || 0) - Number(a.backendCut || 0));
  }, [ballAnalyticsList, laneSortPreset]);

  const selectedDetailBall = useMemo(
    () => ballAnalyticsList.find((b) => b.id === selectedDetailBallId) || null,
    [ballAnalyticsList, selectedDetailBallId]
  );

  const calendarCells = useMemo(() => {
    const firstDow = new Date(calYear, calMonth - 1, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDow; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [calYear, calMonth]);

  const selectedDateStr = `${calYear}-${String(calMonth).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`;
  const dayTourneys = useMemo(() => state.tournaments.filter((t) => t.date === selectedDateStr), [state.tournaments, selectedDateStr]);
  const dayFinances = useMemo(() => state.finances.filter((f) => f.date === selectedDateStr), [state.finances, selectedDateStr]);

  const monthExpenseTotal = useMemo(() => {
    const prefix = `${calYear}-${String(calMonth).padStart(2, "0")}`;
    return state.finances
      .filter((f) => f.kind === "expense" && String(f.date || "").startsWith(prefix))
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);
  }, [state.finances, calYear, calMonth]);

  const exportBackupJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bowling-locker-${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackupJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const cat = mergeCatalogWithDefaults(parsed.catalog || []);
      const next = applyDailyResetIfNeeded({
        ...DEFAULT_STATE,
        ...parsed,
        catalog: cat,
        balls: fixBallMakersAndSpecs(parsed.balls || [], cat),
        activeTab: normalizeTabId(parsed.activeTab),
      });
      setState(next);
      setAiMessage("バックアップを復元しました。");
    } catch {
      setAiMessage("JSONの読み込みに失敗しました。");
    } finally {
      e.target.value = "";
    }
  };

  const currentTabTitle = TABS.find((t) => t.id === state.activeTab)?.label || "成績";
  const currentGame = gamesList[activeGameIdx] || createEmptyGameSlot();
  const activeBallIdsForGame = Array.isArray(currentGame.usedBallIds) ? currentGame.usedBallIds : [];
  const previewPickedSpecs = pickingBall ? getSpecsForWeight(pickingBall, pickWeight) : null;
  const candidateImages = pickingBall
    ? Array.from(new Set([...(pickingBall.imageUrls || []), pickingBall.imageUrl].filter(Boolean)))
    : [];

  return (
    <div style={styles.appShell}>
      <div style={styles.container}>
        <header style={styles.topHeader}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            <span style={{ fontSize: 19, fontWeight: 800, whiteSpace: "nowrap" }}>{currentTabTitle}</span>
            <span style={{ fontSize: 10, color: "#38bdf8", border: "1px solid #1e3a5f", padding: "2px 7px", borderRadius: 999, whiteSpace: "nowrap" }}>
              BOWLING LOCKER
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAdminDrawer(true)}
            style={{
              background: "#0f192d",
              border: "1px solid #293d66",
              color: "#e2e8f0",
              borderRadius: 999,
              padding: "6px 11px",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            ⚙ 公式URL・設定
          </button>
        </header>

        {state.activeTab === "stats" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <strong style={{ fontSize: 15 }}>◎ 目標アベレージ</strong>
                <button
                  type="button"
                  onClick={() => setShowTargetPicker(true)}
                  style={{ background: "transparent", border: "none", color: "#38bdf8", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                >
                  スクロール選択 ›
                </button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div onClick={() => setShowTargetPicker(true)} style={{ ...styles.innerBox, textAlign: "center", cursor: "pointer" }}>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>目標</div>
                  <div style={{ fontSize: 28, fontWeight: 800 }}>{state.targetAverage}</div>
                </div>
                <div style={{ ...styles.innerBox, textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>
                    {statsScope === "tournament" ? "競技会アベ" : statsScope === "practice" ? "練習アベ" : "合算アベ"}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "#38bdf8" }}>
                    {scopedStats.avg !== null ? scopedStats.avg.toFixed(1) : "-"}
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: "#cbd5e1", marginTop: 8 }}>
                {scopedStats.avg === null
                  ? "ゲームを記録すると、目標との差が表示されます。"
                  : scopedStats.diffToTarget >= 0
                  ? `目標達成中（+${scopedStats.diffToTarget.toFixed(1)}ピン） / ${scopedStats.totalGames}G`
                  : `目標まであと ${Math.abs(scopedStats.diffToTarget).toFixed(1)}ピン / ${scopedStats.totalGames}G`}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 6, marginTop: 8 }}>
                <div style={{ ...styles.innerBox, padding: 6, textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: "#94a3b8" }}>残ピン記録</div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#38bdf8" }}>{scopedStats.spareAttempts}F</div>
                </div>
                <div style={{ ...styles.innerBox, padding: 6, textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: "#94a3b8" }}>10ピン残</div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#fbbf24" }}>{scopedStats.tenPinRate}</div>
                </div>
                <div style={{ ...styles.innerBox, padding: 6, textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: "#94a3b8" }}>7ピン残</div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#34d399" }}>{scopedStats.sevenPinRate}</div>
                </div>
              </div>
            </div>

            <div style={styles.segmentWrap}>
              {[
                { id: "tournament", label: "競技会" },
                { id: "practice", label: "練習" },
                { id: "all", label: "合算" },
              ].map((seg) => (
                <button key={seg.id} type="button" onClick={() => setStatsScope(seg.id)} style={styles.segmentBtn(statsScope === seg.id)}>
                  {seg.label}
                </button>
              ))}
            </div>

            <div style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <strong style={{ fontSize: 15 }}>
                  {editingSessionId ? "スコア記録を再編集中" : "スコア記録"}
                </strong>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>HIGH: {scopedStats.high ?? "-"}</span>
              </div>

              {!showRecordForm ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingSessionId(null);
                    setRecType(statsScope === "tournament" ? "tournament" : "practice");
                    setShowRecordForm(true);
                  }}
                  style={styles.primaryGlowBtn}
                >
                  ゲームを記録する
                </button>
              ) : (
                <form onSubmit={handleSaveSession} style={{ display: "grid", gap: 10 }}>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                    <button type="button" onClick={() => setRecType("practice")} style={styles.pillBtn(recType === "practice")}>
                      練習
                    </button>
                    <button type="button" onClick={() => setRecType("tournament")} style={styles.pillBtn(recType === "tournament")}>
                      競技会
                    </button>
                    <input
                      type="date"
                      value={recDate}
                      onChange={(e) => handleAdjustDateChange(e.target.value)}
                      style={{ ...styles.input, width: "auto" }}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 6, alignItems: "center" }}>
                    <ClearableInput
                      placeholder="センター名"
                      value={recVenue}
                      onChange={(e) => setRecVenue(e.target.value)}
                    />
                    <label style={{ ...styles.pillBtn(false), cursor: "pointer" }}>
                      🖼 写真読取
                      <input type="file" accept="image/*" disabled={aiBusy} onChange={handleScoreImageUpload} style={{ display: "none" }} />
                    </label>
                    <label style={{ ...styles.pillBtn(false), cursor: "pointer" }}>
                      📷 撮影読取
                      <input type="file" accept="image/*" capture="environment" disabled={aiBusy} onChange={handleScoreImageUpload} style={{ display: "none" }} />
                    </label>
                  </div>

                  {aiMessage && <div style={{ fontSize: 12, color: "#38bdf8" }}>{aiMessage}</div>}

                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {gamesList.map((gItem, idx) => (
                          <button key={idx} type="button" onClick={() => setActiveGameIdx(idx)} style={styles.pillBtn(activeGameIdx === idx)}>
                            {idx + 1}G ({calcGameScore(gItem)})
                          </button>
                        ))}
                      </div>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button
                          type="button"
                          onClick={() => {
                            const prevBalls = currentGame.usedBallIds || [];
                            setGamesList((prev) => [...prev, createEmptyGameSlot(prevBalls)]);
                            setActiveGameIdx(gamesList.length);
                          }}
                          style={styles.pillBtn(true)}
                        >
                          + 1G追加
                        </button>
                        {gamesList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = gamesList.filter((_, i) => i !== activeGameIdx);
                              setGamesList(next);
                              setActiveGameIdx(Math.max(0, next.length - 1));
                            }}
                            style={styles.pillBtn(false)}
                          >
                            - 削除
                          </button>
                        )}
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 4, marginBottom: 8 }}>
                      {[
                        { id: "total", label: "合計スコア" },
                        { id: "frames", label: "各フレームスコア" },
                        { id: "pins", label: "残りピン" },
                      ].map((m) => (
                        <button key={m.id} type="button" onClick={() => updateActiveGame((g) => ({ ...g, mode: m.id }))} style={styles.segmentBtn(currentGame.mode === m.id)}>
                          {m.label}
                        </button>
                      ))}
                    </div>

                    {currentGame.mode === "total" && (
                      <div style={styles.innerBox}>
                        <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>{activeGameIdx + 1}G目 合計スコア</div>
                        <ClearableInput
                          type="number"
                          placeholder="例: 215"
                          value={currentGame.totalScore}
                          onChange={(e) => updateActiveGame((g) => ({ ...g, totalScore: e.target.value }))}
                          style={{ fontSize: 20, fontWeight: 800, textAlign: "center" }}
                        />
                      </div>
                    )}

                    {currentGame.mode === "frames" && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 6 }}>
                        {currentGame.frames.map((fr, fIdx) => (
                          <div key={fIdx} style={{ ...styles.innerBox, padding: 6 }}>
                            <div style={{ fontSize: 10, color: "#94a3b8", textAlign: "center", marginBottom: 3 }}>{fIdx + 1}F スコア</div>
                            <ClearableInput
                              type="number"
                              placeholder="スコア"
                              value={fr.fScore}
                              onChange={(e) => {
                                const copy = [...currentGame.frames];
                                copy[fIdx] = { ...copy[fIdx], fScore: e.target.value };
                                updateActiveGame((g) => ({ ...g, frames: copy }));
                              }}
                              style={{ padding: "5px", fontSize: 13, fontWeight: 700, textAlign: "center" }}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {currentGame.mode === "pins" && (
                      <div style={styles.innerBox}>
                        <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 6 }}>
                          {activeGameIdx + 1}G目 残りピン（写真に表記がなければ空欄のままでOK・タップで残ピン切替）
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 6 }}>
                          {(currentGame.standingPins || Array.from({ length: 10 }, () => [])).map((stArr, fIdx) => (
                            <div key={fIdx} style={{ background: "#060b14", border: "1px solid #1e2d4a", borderRadius: 8, padding: 6 }}>
                              <div style={{ fontSize: 10, color: "#94a3b8", textAlign: "center", marginBottom: 4 }}>
                                {fIdx + 1}F {stArr.length ? `(${stArr.join(",")})` : "(未入力/X)"}
                              </div>
                              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 2 }}>
                                {[7, 8, 9, 10, 4, 5, 6, 2, 3, 1].map((p) => {
                                  const isStanding = stArr.includes(p);
                                  return (
                                    <button
                                      key={p}
                                      type="button"
                                      onClick={() => toggleStandingPinDirect(fIdx, p)}
                                      style={{
                                        padding: "2px 0",
                                        fontSize: 10,
                                        borderRadius: 4,
                                        border: isStanding ? "1px solid #fbbf24" : "1px solid #1e293b",
                                        background: isStanding ? "rgba(251,191,36,0.25)" : "#0f172a",
                                        color: isStanding ? "#fde68a" : "#64748b",
                                        cursor: "pointer",
                                      }}
                                    >
                                      {p}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div style={styles.innerBox}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <strong style={{ fontSize: 12, color: "#38bdf8" }}>🎬 投球動画（自動圧縮保存・振り返り対応）</strong>
                      <div style={{ display: "flex", gap: 6 }}>
                        <label style={{ ...styles.pillBtn(false), cursor: "pointer", padding: "4px 9px", fontSize: 11 }}>
                          📹 カメラ撮影
                          <input
                            type="file"
                            accept="video/*"
                            capture="environment"
                            disabled={videoCompressPct !== null}
                            onChange={handleVideoFileChange}
                            style={{ display: "none" }}
                          />
                        </label>
                        <label style={{ ...styles.pillBtn(false), cursor: "pointer", padding: "4px 9px", fontSize: 11 }}>
                          📁 動画選択
                          <input
                            type="file"
                            accept="video/*"
                            disabled={videoCompressPct !== null}
                            onChange={handleVideoFileChange}
                            style={{ display: "none" }}
                          />
                        </label>
                      </div>
                    </div>
                    {videoCompressPct !== null && (
                      <div style={{ fontSize: 11, color: "#fbbf24", marginTop: 4 }}>圧縮中... {videoCompressPct}%</div>
                    )}
                    {recVideoId && (
                      <div style={{ marginTop: 6 }}>
                        <VideoPlayerBox videoId={recVideoId} label={recVideoLabel || "登録予定の動画"} compact />
                      </div>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: 12, color: "#cbd5e1", fontWeight: 700, marginBottom: 6 }}>
                      {activeGameIdx + 1}G目で使ったボールを選択
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {state.balls.map((ball) => {
                        const active = activeBallIdsForGame.includes(ball.id);
                        return (
                          <button
                            key={ball.id}
                            type="button"
                            onClick={() => toggleBallForActiveGame(ball.id)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                              padding: "6px 10px",
                              borderRadius: 999,
                              border: active ? "1.5px solid #38bdf8" : "1px solid #243454",
                              background: active ? "rgba(56,189,248,0.18)" : "#080f1c",
                              color: "#f8fafc",
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            <BallAvatar imageUrl={ball.imageUrl} label={ball.weight} size={20} />
                            <span>{ball.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <ClearableInput
                    placeholder="メモ"
                    value={recMemo}
                    onChange={(e) => setRecMemo(e.target.value)}
                  />

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setShowRecordForm(false);
                        setEditingSessionId(null);
                      }}
                      style={{ ...styles.pillBtn(false), borderRadius: 12 }}
                    >
                      閉じる
                    </button>
                    <button type="submit" style={styles.primaryGlowBtn}>
                      {editingSessionId ? "変更を保存する ✓" : "保存する ✓"}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {recordedVideos.length > 0 && (
              <div style={styles.card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                  <strong style={{ fontSize: 14 }}>🎥 投球動画プレイヤー＆2画面比較</strong>
                  <select
                    value={compareVideoId}
                    onChange={(e) => setCompareVideoId(e.target.value)}
                    style={{ ...styles.input, width: "auto", fontSize: 11, padding: "4px 8px" }}
                  >
                    <option value="">比較動画を並べる（任意）</option>
                    {recordedVideos.map((v) => (
                      <option key={v.id} value={v.id}>{v.label}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: compareVideoId ? "1fr 1fr" : "1fr", gap: 8 }}>
                  <VideoPlayerBox
                    videoId={recordedVideos[0].id}
                    label={recordedVideos[0].label}
                    compact={Boolean(compareVideoId)}
                  />
                  {compareVideoId && (
                    <VideoPlayerBox
                      videoId={compareVideoId}
                      label={recordedVideos.find((x) => x.id === compareVideoId)?.label || "比較動画"}
                      compact
                    />
                  )}
                </div>
              </div>
            )}

            <div style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                <strong style={{ fontSize: 15 }}>📅 成績カレンダー</strong>
                <div style={{ display: "flex", gap: 6 }}>
                  <select
                    value={statsCalYear}
                    onChange={(e) => setStatsCalYear(Number(e.target.value))}
                    style={{ ...styles.input, width: "auto", padding: "4px 8px" }}
                  >
                    {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                      <option key={y} value={y}>{y}年</option>
                    ))}
                  </select>
                  <select
                    value={statsCalMonth}
                    onChange={(e) => setStatsCalMonth(Number(e.target.value))}
                    style={{ ...styles.input, width: "auto", padding: "4px 8px" }}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>{m}月</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 3, textAlign: "center", fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>
                {["日", "月", "火", "水", "木", "金", "土"].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 3 }}>
                {statsCalendarCells.map((day, idx) => {
                  if (!day) return <div key={`st_empty_${idx}`} />;
                  const dStr = `${statsCalYear}-${String(statsCalMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  const dayStat = dailyAvgMap[dStr];
                  const hasAdjust =
                    state.adjustSheets.some((a) => a.date === dStr) ||
                    (draft.date === dStr && Boolean(draft.center || draft.note));
                  const hasVideo = state.sessions.some((s) => s.date === dStr && s.videoId);
                  const isSel = statsSelectedDate === dStr;

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setStatsSelectedDate(dStr)}
                      style={{
                        minHeight: 48,
                        padding: "4px 2px",
                        borderRadius: 8,
                        border: isSel ? "1.5px solid #38bdf8" : "1px solid #1b2842",
                        background: isSel ? "rgba(56,189,248,0.18)" : "#080f1c",
                        color: "#f8fafc",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span style={{ fontSize: 11, fontWeight: 700 }}>
                        {day}
                        {hasAdjust ? "📐" : ""}
                        {hasVideo ? "🎬" : ""}
                      </span>
                      <span style={{ fontSize: 10, fontWeight: 800, color: dayStat ? "#38bdf8" : "#475569", lineHeight: 1.1 }}>
                        {dayStat ? dayStat.avg : "-"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ ...styles.innerBox, marginTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <strong style={{ fontSize: 13, color: "#38bdf8" }}>
                    🎳 {statsSelectedDate} のゲーム記録
                    {dailyAvgMap[statsSelectedDate] ? `（AVG ${dailyAvgMap[statsSelectedDate].avg}）` : ""}
                  </strong>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSessionId(null);
                      setRecDate(statsSelectedDate);
                      setGamesList([createEmptyGameSlot()]);
                      setActiveGameIdx(0);
                      setShowRecordForm(true);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    style={{ ...styles.pillBtn(true), padding: "3px 8px", fontSize: 11 }}
                  >
                    + この日に追加
                  </button>
                </div>

                {selectedDateSessions.length === 0 ? (
                  <div style={{ fontSize: 11, color: "#64748b" }}>この日のスコア記録はありません。</div>
                ) : (
                  <div style={{ display: "grid", gap: 6 }}>
                    {selectedDateSessions.map((ses) => {
                      const sAvg = (ses.scores.reduce((a, b) => a + b, 0) / ses.scores.length).toFixed(1);
                      return (
                        <div key={ses.id} style={{ background: "#060b14", border: "1px solid #1e2d4a", borderRadius: 10, padding: 8 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            <div style={{ fontSize: 12, fontWeight: 700 }}>
                              [{ses.type === "tournament" ? "競技会" : "練習"}] {ses.venue} ・ {ses.scores.length}G ・ AVG {sAvg}
                            </div>
                            <div style={{ display: "flex", gap: 4 }}>
                              <button
                                type="button"
                                onClick={() => startEditSession(ses)}
                                style={{ ...styles.pillBtn(true), padding: "4px 9px", fontSize: 11 }}
                              >
                                再編集
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteSession(ses.id)}
                                style={styles.dangerBtnSmall}
                              >
                                削除
                              </button>
                            </div>
                          </div>
                          <div style={{ fontSize: 11, color: "#cbd5e1", marginTop: 4 }}>
                            スコア: {ses.scores.join(" / ")}
                          </div>
                          {ses.videoId && (
                            <div style={{ marginTop: 6 }}>
                              <VideoPlayerBox videoId={ses.videoId} label={ses.videoLabel || "当日の投球動画"} compact />
                            </div>
                          )}
                          {ses.memo && <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>メモ: {ses.memo}</div>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {adjustMoveSummary.length > 0 && (
                <div style={{ ...styles.innerBox, marginTop: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#34d399", marginBottom: 4 }}>
                    🧭 レーン変化の移動履歴サマリー
                  </div>
                  <div style={{ fontSize: 11, color: "#cbd5e1", lineHeight: 1.5 }}>
                    {adjustMoveSummary.join("  ⇒  ")}
                  </div>
                </div>
              )}

              <div style={{ ...styles.innerBox, marginTop: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                  <strong style={{ fontSize: 13, color: "#38bdf8" }}>
                    📐 {statsSelectedDate} のアジャストシート
                  </strong>
                  <button
                    type="button"
                    onClick={() => {
                      handleAdjustDateChange(statsSelectedDate);
                      setTab("adjust");
                    }}
                    style={{ ...styles.pillBtn(true), padding: "4px 9px", fontSize: 11 }}
                  >
                    シートを編集 ↗
                  </button>
                </div>

                {selectedDateAdjustSheets.length === 0 ? (
                  <div style={{ fontSize: 11, color: "#64748b" }}>この日のアジャストシートはありません。</div>
                ) : (
                  <div style={{ display: "grid", gap: 8 }}>
                    {selectedDateAdjustSheets.map((sheet) => {
                      const activeRows = ADJUST_ROWS.filter((rk) => {
                        const r = sheet.entries?.[rk];
                        return r && (r.ballNo || r.pos || r.spat || r.hook || r.pin || r.note);
                      });
                      return (
                        <div key={sheet.id} style={{ background: "#f8fafc", color: "#0f172a", borderRadius: 10, padding: 8, fontSize: 11 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, marginBottom: 4 }}>
                            <div style={{ fontWeight: 800 }}>
                              Game {sheet.gameNo}（SCORE: {sheet.score}） / {sheet.center || "センター未設定"} ・ {sheet.length}ft {sheet.oilVol}mm ({sheet.ratioLeft}:{sheet.ratioRight})
                            </div>
                            <button
                              type="button"
                              onClick={() => deleteAdjustSheet(sheet)}
                              style={{
                                padding: "3px 8px",
                                borderRadius: 6,
                                border: "1px solid #dc2626",
                                background: "#fee2e2",
                                color: "#b91c1c",
                                fontWeight: 700,
                                fontSize: 10,
                                cursor: "pointer",
                                flexShrink: 0,
                              }}
                            >
                              削除
                            </button>
                          </div>
                          {activeRows.length > 0 ? (
                            <div style={{ display: "grid", gap: 2, borderTop: "1px solid #cbd5e1", paddingTop: 4 }}>
                              {activeRows.map((rk) => {
                                const r = sheet.entries[rk];
                                return (
                                  <div key={rk}>
                                    <strong>{rk}F:</strong> {r.ballNo} 立ち{r.pos || "-"} / スパット{r.spat || "-"} / フック{r.hook || "-"} {r.pin} {r.note}
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div style={{ color: "#64748b" }}>フレーム別数値の入力なし</div>
                          )}
                          {sheet.note && <div style={{ marginTop: 4, color: "#0369a1" }}>Note: {sheet.note}</div>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div style={styles.card}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>ゲーム一覧</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, marginBottom: 8, background: "#080f1c", padding: 4, borderRadius: 10 }}>
                <button type="button" onClick={() => setListMode("folder")} style={styles.segmentBtn(listMode === "folder")}>
                  まとめて見る
                </button>
                <button type="button" onClick={() => setListMode("flat")} style={styles.segmentBtn(listMode === "flat")}>
                  ずらっと並べる
                </button>
              </div>
              {scopedStats.filtered.length === 0 ? (
                <div style={{ fontSize: 12, color: "#64748b" }}>まだ記録がありません。</div>
              ) : listMode === "folder" ? (
                <div style={{ display: "grid", gap: 8 }}>
                  {scopedStats.filtered.map((ses) => {
                    const sAvg = (ses.scores.reduce((a, b) => a + b, 0) / ses.scores.length).toFixed(1);
                    return (
                      <div key={ses.id} style={styles.innerBox}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>
                            📁 [{ses.type === "tournament" ? "競技会" : "練習"}] {ses.date} {ses.venue} ・ {ses.scores.length}G ・ AVG {sAvg} {ses.videoId ? "🎬" : ""}
                          </div>
                          <div style={{ display: "flex", gap: 4 }}>
                            <button type="button" onClick={() => startEditSession(ses)} style={{ ...styles.pillBtn(true), padding: "3px 8px", fontSize: 11 }}>
                              再編集
                            </button>
                            <button type="button" onClick={() => deleteSession(ses.id)} style={styles.dangerBtnSmall}>
                              削除
                            </button>
                          </div>
                        </div>
                        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>スコア: {ses.scores.join(" / ")}</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ display: "grid", gap: 6 }}>
                  {scopedStats.filtered.flatMap((ses) =>
                    ses.scores.map((sc, idx) => (
                      <div key={`${ses.id}_${idx}`} style={{ ...styles.innerBox, display: "flex", justifyContent: "space-between", padding: "8px 10px" }}>
                        <span style={{ fontSize: 12 }}>{ses.date} {ses.venue} ({idx + 1}G)</span>
                        <strong style={{ fontSize: 15, color: "#38bdf8" }}>{sc}</strong>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {state.activeTab === "arsenal" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" onClick={() => setArsenalSubSection("balls")} style={styles.pillBtn(arsenalSubSection === "balls")}>
                マイボール＆2D分析
              </button>
              <button type="button" onClick={() => setArsenalSubSection("gear")} style={styles.pillBtn(arsenalSubSection === "gear")}>
                シューズ＆メジャーシート
              </button>
            </div>

            {arsenalSubSection === "balls" && (
              <>
                <div style={styles.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <strong style={{ fontSize: 16 }}>マイボール（{state.balls.length}球）</strong>
                    <button
                      type="button"
                      onClick={() => {
                        setPickingBall(null);
                        setShowAddBallModal(true);
                      }}
                      style={styles.primaryGlowBtnSmall}
                    >
                      + ボールを追加
                    </button>
                  </div>
                  <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 8 }}>
                    ※ ボールをタップすると詳細スペック表示＆公式サイトAI照合ができます
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 4, marginBottom: 10 }}>
                    {[
                      { id: "house", label: "ハウス" },
                      { id: "short", label: "ショート" },
                      { id: "medium", label: "ミディアム" },
                      { id: "long", label: "ロング" },
                    ].map((p) => (
                      <button key={p.id} type="button" onClick={() => setLaneSortPreset(p.id)} style={{ ...styles.pillBtn(laneSortPreset === p.id), padding: "6px 4px", fontSize: 11 }}>
                        {p.label}
                      </button>
                    ))}
                  </div>

                  {sortedBalls.length === 0 ? (
                    <div style={{ ...styles.innerBox, textAlign: "center", padding: 20 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>ボールが未登録です</div>
                      <button
                        type="button"
                        onClick={() => {
                          setPickingBall(null);
                          setShowAddBallModal(true);
                        }}
                        style={styles.primaryGlowBtn}
                      >
                        + ボールを追加
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gap: 8 }}>
                      {sortedBalls.map((b) => {
                        const info = ballStatsMap[b.id] || {};
                        const cumGames = info.games ?? Number(b.totalGames || 0);
                        const sinceG = Number(b.gamesSinceMaint || 0);
                        const remPolish = Math.max(0, Number(state.maintThresholds.polish || 15) - sinceG);
                        const remOil = Math.max(0, Number(state.maintThresholds.oilPull || 30) - sinceG);
                        const remResurf = Math.max(0, Number(state.maintThresholds.resurface || 90) - sinceG);
                        const badge = COVER_BADGE_COLORS[b.coverCategory] || COVER_BADGE_COLORS["ハイブリッド"];
                        const mDates = b.maintDates || {};
                        const imgs = Array.from(new Set([...(b.imageUrls || []), b.imageUrl].filter(Boolean)));

                        return (
                          <div
                            key={b.id}
                            onClick={() => {
                              setVerifyFeedback("");
                              setSelectedDetailBallId(b.id);
                            }}
                            style={{ ...styles.innerBox, cursor: "pointer" }}
                          >
                            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                              <BallAvatar imageUrl={b.imageUrl} label={b.weight} size={50} />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4 }}>
                                  <div>
                                    <strong style={{ fontSize: 14 }}>{b.name}</strong>
                                    <span style={{ fontSize: 11, color: "#94a3b8", marginLeft: 6 }}>{b.maker}</span>
                                  </div>
                                  <div style={{ display: "flex", alignItems: "center", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                                    <select
                                      value={b.weight || "15P"}
                                      onChange={(e) => handleChangeRegisteredBallWeight(b.id, e.target.value)}
                                      style={{ ...styles.input, width: "auto", padding: "2px 6px", fontSize: 11 }}
                                    >
                                      {["12P", "13P", "14P", "15P", "16P"].map((w) => (
                                        <option key={w} value={w}>{w}</option>
                                      ))}
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => setState((prev) => ({ ...prev, balls: prev.balls.filter((x) => x.id !== b.id) }))}
                                      style={{ background: "transparent", border: "none", color: "#64748b", fontSize: 11, cursor: "pointer" }}
                                    >
                                      削除
                                    </button>
                                  </div>
                                </div>

                                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
                                  {b.weight}公式値: RG {b.rg} / Diff {b.diff} / {b.surface} <span style={{ color: "#38bdf8" }}>› 詳細</span>
                                </div>

                                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginTop: 4 }}>
                                  <span style={{ fontSize: 10, padding: "1px 6px", borderRadius: 5, background: badge.bg, color: badge.text, border: `1px solid ${badge.border}` }}>
                                    {b.coverCategory}
                                  </span>
                                  <span style={{ fontSize: 12, color: "#38bdf8", fontWeight: 700 }}>
                                    累計 {cumGames}G（AVG {info.avgScore || "-"} / 現周期 {sinceG}G）
                                  </span>
                                </div>

                                <div style={{ fontSize: 11, color: "#34d399", marginTop: 3 }}>
                                  相性ベスト: {info.bestCond || "データ蓄積中"}
                                </div>

                                <div style={{ display: "flex", gap: 4, alignItems: "center", flexWrap: "wrap", marginTop: 6 }} onClick={(e) => e.stopPropagation()}>
                                  {imgs.map((u, idx) => (
                                    <button
                                      key={u}
                                      type="button"
                                      onClick={() =>
                                        setState((prev) => ({
                                          ...prev,
                                          balls: prev.balls.map((x) => (x.id === b.id ? { ...x, imageUrl: u } : x)),
                                        }))
                                      }
                                      style={{
                                        padding: "2px 7px",
                                        borderRadius: 999,
                                        border: b.imageUrl === u ? "1px solid #38bdf8" : "1px solid #243454",
                                        background: b.imageUrl === u ? "rgba(56,189,248,0.2)" : "#070d19",
                                        color: b.imageUrl === u ? "#38bdf8" : "#cbd5e1",
                                        fontSize: 10,
                                        cursor: "pointer",
                                      }}
                                    >
                                      色{idx + 1}
                                    </button>
                                  ))}
                                  <label style={{ ...styles.pillBtn(false), padding: "2px 7px", fontSize: 10, cursor: "pointer" }}>
                                    + 写真追加
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) handleAddPhotoToRegisteredBall(b.id, f);
                                        e.target.value = "";
                                      }}
                                      style={{ display: "none" }}
                                    />
                                  </label>
                                </div>

                                {b.isSpare ? (
                                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>スペア：拭き取りのみ</div>
                                ) : (
                                  <div style={{ fontSize: 11, color: "#cbd5e1", marginTop: 6, lineHeight: 1.5 }}>
                                    手磨きまで: <strong style={{ color: remPolish === 0 ? "#fbbf24" : "#38bdf8" }}>{remPolish}G</strong> /{" "}
                                    オイル抜きまで: <strong style={{ color: remOil === 0 ? "#fbbf24" : "#38bdf8" }}>{remOil}G</strong> /{" "}
                                    リサーフェスまで: <strong style={{ color: remResurf === 0 ? "#f87171" : "#38bdf8" }}>{remResurf}G</strong>
                                  </div>
                                )}

                                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 5, marginTop: 8 }} onClick={(e) => e.stopPropagation()}>
                                  {[
                                    { key: "polish", label: "手磨き", date: mDates.polish },
                                    { key: "oilPull", label: "オイル抜き", date: mDates.oilPull },
                                    { key: "resurface", label: "リサーフェス", date: mDates.resurface },
                                  ].map((mBtn) => (
                                    <button
                                      key={mBtn.key}
                                      type="button"
                                      onClick={() => handleMaintenanceAction(b.id, mBtn.key, mBtn.label, true)}
                                      style={{
                                        padding: "6px 4px",
                                        borderRadius: 10,
                                        border: mBtn.date ? "1px solid #38bdf8" : "1px solid #233354",
                                        background: mBtn.date ? "rgba(56, 189, 248, 0.14)" : "#0d1628",
                                        color: "#f8fafc",
                                        cursor: "pointer",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        gap: 2,
                                      }}
                                    >
                                      <span style={{ fontSize: 11, fontWeight: 700 }}>{mBtn.label}実施</span>
                                      <span style={{ fontSize: 10, fontWeight: 700, color: mBtn.date ? "#38bdf8" : "#64748b" }}>
                                        {mBtn.date ? `済 ${formatShortDate(mBtn.date)}` : "未実施"}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div style={styles.card}>
                  <strong style={{ fontSize: 15 }}>強さの地図（2D分析・ポンド反映）</strong>
                  <div
                    style={{
                      position: "relative",
                      height: 220,
                      marginTop: 8,
                      borderRadius: 12,
                      backgroundColor: "#080f1c",
                      backgroundImage:
                        "linear-gradient(to right, #162238 1px, transparent 1px), linear-gradient(to bottom, #162238 1px, transparent 1px)",
                      backgroundSize: "20% 25%",
                      border: "1px solid #223354",
                      overflow: "hidden",
                    }}
                  >
                    {state.balls.map((b) => {
                      const leftPct = Math.min(85, Math.max(14, Number(b.backendCut ?? 5) * 9));
                      const bottomPct = Math.min(85, Math.max(14, Number(b.coreStrength ?? 5) * 9));
                      return (
                        <div
                          key={b.id}
                          onClick={() => {
                            setVerifyFeedback("");
                            setSelectedDetailBallId(b.id);
                          }}
                          style={{
                            position: "absolute",
                            left: `${leftPct}%`,
                            bottom: `${bottomPct}%`,
                            transform: "translate(-50%, 50%)",
                            background: "rgba(15, 25, 45, 0.9)",
                            border: "1px solid #38bdf8",
                            borderRadius: 999,
                            padding: "2px 7px",
                            fontSize: 10,
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            cursor: "pointer",
                          }}
                        >
                          {b.name} ({b.weight})
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {arsenalSubSection === "gear" && (
              <div style={styles.card}>
                <strong style={{ fontSize: 15 }}>シューズ＆ドリルメジャーシート</strong>
                <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
                  {state.shoes.map((s) => (
                    <div key={s.id} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 6 }}>
                      <ClearableInput
                        value={s.name}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            shoes: prev.shoes.map((item) => (item.id === s.id ? { ...item, name: e.target.value } : item)),
                          }))
                        }
                      />
                      <ClearableInput
                        placeholder="スライド"
                        value={s.slide}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            shoes: prev.shoes.map((item) => (item.id === s.id ? { ...item, slide: e.target.value } : item)),
                          }))
                        }
                      />
                      <ClearableInput
                        placeholder="ヒール"
                        value={s.heel}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            shoes: prev.shoes.map((item) => (item.id === s.id ? { ...item, heel: e.target.value } : item)),
                          }))
                        }
                      />
                    </div>
                  ))}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                    <ClearableInput
                      placeholder="スパン"
                      value={state.drillSheet.span}
                      onChange={(e) => setState((prev) => ({ ...prev, drillSheet: { ...prev.drillSheet, span: e.target.value } }))}
                    />
                    <ClearableInput
                      placeholder="フィンガー穴"
                      value={state.drillSheet.fingerHole}
                      onChange={(e) => setState((prev) => ({ ...prev, drillSheet: { ...prev.drillSheet, fingerHole: e.target.value } }))}
                    />
                    <ClearableInput
                      placeholder="サム穴"
                      value={state.drillSheet.thumbHole}
                      onChange={(e) => setState((prev) => ({ ...prev, drillSheet: { ...prev.drillSheet, thumbHole: e.target.value } }))}
                    />
                    <ClearableInput
                      placeholder="ピッチ・PAP"
                      value={state.drillSheet.pitch}
                      onChange={(e) => setState((prev) => ({ ...prev, drillSheet: { ...prev.drillSheet, pitch: e.target.value } }))}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {state.activeTab === "home" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div style={styles.card}>
              <strong style={{ fontSize: 16 }}>メンテ周期設定（自分のルールで変更可）</strong>
              <p style={{ fontSize: 12, color: "#94a3b8", margin: "4px 0 10px" }}>
                設定したゲーム数に応じて、アーセナル画面に「メンテまであと何G」が表示されます。
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                <div style={styles.innerBox}>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>手磨き</div>
                  <select
                    value={state.maintThresholds.polish}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        maintThresholds: { ...prev.maintThresholds, polish: Number(e.target.value) },
                      }))
                    }
                    style={{ ...styles.input, marginTop: 4 }}
                  >
                    {[5, 10, 15, 20, 25, 30].map((n) => (
                      <option key={n} value={n}>{n}G</option>
                    ))}
                  </select>
                </div>
                <div style={styles.innerBox}>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>オイル抜き</div>
                  <select
                    value={state.maintThresholds.oilPull}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        maintThresholds: { ...prev.maintThresholds, oilPull: Number(e.target.value) },
                      }))
                    }
                    style={{ ...styles.input, marginTop: 4 }}
                  >
                    {[20, 25, 30, 40, 50, 60].map((n) => (
                      <option key={n} value={n}>{n}G</option>
                    ))}
                  </select>
                </div>
                <div style={styles.innerBox}>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>フルリサーフェス</div>
                  <select
                    value={state.maintThresholds.resurface}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        maintThresholds: { ...prev.maintThresholds, resurface: Number(e.target.value) },
                      }))
                    }
                    style={{ ...styles.input, marginTop: 4 }}
                  >
                    {[50, 60, 75, 90, 100, 120].map((n) => (
                      <option key={n} value={n}>{n}G</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div style={styles.card}>
              <strong style={{ fontSize: 16 }}>ボウリングニュース</strong>
              <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
                {state.news.map((n) => (
                  <article key={n.id} style={styles.innerBox}>
                    <div style={{ fontSize: 11, color: "#38bdf8" }}>{n.date} ・ {n.source}</div>
                    <h3 style={{ margin: "4px 0", fontSize: 14 }}>{n.title}</h3>
                    <p style={{ margin: 0, fontSize: 12, color: "#cbd5e1" }}>{n.summary}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {state.activeTab === "tools" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                <strong style={{ fontSize: 15 }}>カレンダー（大会・支出）</strong>
                <div style={{ display: "flex", gap: 6 }}>
                  <select
                    value={calYear}
                    onChange={(e) => setCalYear(Number(e.target.value))}
                    style={{ ...styles.input, width: "auto", padding: "5px 8px" }}
                  >
                    {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                      <option key={y} value={y}>{y}年</option>
                    ))}
                  </select>
                  <select
                    value={calMonth}
                    onChange={(e) => setCalMonth(Number(e.target.value))}
                    style={{ ...styles.input, width: "auto", padding: "5px 8px" }}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>{m}月</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ fontSize: 12, color: "#fbbf24", marginBottom: 8 }}>
                {calYear}年{calMonth}月の支出合計: ¥{monthExpenseTotal.toLocaleString()}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 3, textAlign: "center", fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>
                {["日", "月", "火", "水", "木", "金", "土"].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 3 }}>
                {calendarCells.map((day, i) => {
                  if (!day) return <div key={`empty_${i}`} />;
                  const dStr = `${calYear}-${String(calMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  const hasTourney = state.tournaments.some((t) => t.date === dStr);
                  const dayExp = state.finances
                    .filter((f) => f.date === dStr && f.kind === "expense")
                    .reduce((s, f) => s + Number(f.amount || 0), 0);
                  const isSelected = day === selectedDay;

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => {
                        setSelectedDay(day);
                        handleAdjustDateChange(dStr);
                      }}
                      style={{
                        minHeight: 42,
                        padding: "3px 2px",
                        borderRadius: 8,
                        border: isSelected ? "1.5px solid #38bdf8" : "1px solid #1b2842",
                        background: isSelected ? "rgba(56,189,248,0.18)" : "#080f1c",
                        color: "#f8fafc",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span style={{ fontSize: 11, fontWeight: 700 }}>{day}</span>
                      <span style={{ fontSize: 9, color: hasTourney ? "#34d399" : "#fbbf24", lineHeight: 1 }}>
                        {hasTourney ? "大会" : dayExp > 0 ? `¥${Math.round(dayExp / 1000)}k` : ""}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ ...styles.innerBox, marginTop: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#38bdf8" }}>{selectedDateStr} の予定・支出</div>
                {dayTourneys.map((t) => (
                  <div key={t.id} style={{ fontSize: 12, marginTop: 4 }}>🏆 {t.name}（{t.venue}）</div>
                ))}
                {dayFinances.map((f) => (
                  <div key={f.id} style={{ fontSize: 12, marginTop: 4 }}>
                    {f.kind === "expense" ? "💸 支出" : "💰 収入"}：{f.category} ¥{Number(f.amount).toLocaleString()}
                  </div>
                ))}
                {dayTourneys.length === 0 && dayFinances.length === 0 && (
                  <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>この日の登録はありません。</div>
                )}
              </div>
            </div>

            {/* ボウリング場登録（レーンコンディション画像アップロード＆AI分析つき） */}
            <div style={styles.card}>
              <strong style={{ fontSize: 15 }}>ボウリング場登録＆レーンコンディションAI分析</strong>
              <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)", gap: 6 }}>
                  <ClearableInput
                    placeholder="センター名"
                    value={venueForm.name}
                    onChange={(e) => setVenueForm({ ...venueForm, name: e.target.value })}
                  />
                  <ClearableInput
                    type="number"
                    placeholder="レーン数"
                    value={venueForm.lanes}
                    onChange={(e) => setVenueForm({ ...venueForm, lanes: e.target.value })}
                  />
                </div>

                {/* オイルパターン表画像アップロード＆分析 */}
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                  <label style={{ ...styles.pillBtn(true), cursor: "pointer" }}>
                    📊 {venueAnalyzing ? "AI分析中..." : "レーンコンディション画像を載せて分析"}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={venueAnalyzing}
                      onChange={handleVenueConditionImageUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                  {venueForm.oilImageUrl && (
                    <span style={{ fontSize: 11, color: "#34d399", fontWeight: 700 }}>✓ 画像添付済</span>
                  )}
                </div>

                {venueForm.oilAnalysis && (
                  <div style={{ ...styles.innerBox, background: "#060b14", border: "1px solid #0284c7", fontSize: 11, lineHeight: 1.5 }}>
                    <div style={{ fontWeight: 800, color: "#38bdf8" }}>
                      AI分析結果: {venueForm.oilAnalysis.patternName || "パターン"} ({venueForm.oilAnalysis.lengthFt}ft / {venueForm.oilAnalysis.oilVolumeMl}mL / {venueForm.oilAnalysis.ratio} / {venueForm.oilAnalysis.difficulty})
                    </div>
                    <div style={{ color: "#e2e8f0", marginTop: 3 }}>{venueForm.oilAnalysis.summary}</div>
                    {venueForm.oilAnalysis.recommendedLine && (
                      <div style={{ color: "#fbbf24", marginTop: 2 }}>推奨ライン: {venueForm.oilAnalysis.recommendedLine}</div>
                    )}
                    {venueForm.oilAnalysis.recommendedCover && (
                      <div style={{ color: "#34d399", marginTop: 2 }}>推奨ボール: {venueForm.oilAnalysis.recommendedCover}</div>
                    )}
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 6 }}>
                  <ClearableInput
                    placeholder="オイル傾向メモ（画像分析すると自動入力）"
                    value={venueForm.oilMemo}
                    onChange={(e) => setVenueForm({ ...venueForm, oilMemo: e.target.value })}
                  />
                  <button
                    type="button"
                    style={styles.primaryGlowBtnSmall}
                    onClick={() => {
                      if (!venueForm.name.trim()) return;
                      const vName = venueForm.name.trim();
                      setState((prev) => ({
                        ...prev,
                        venues: [{ id: `v_${Date.now()}`, ...venueForm }, ...prev.venues],
                        dailyAdjustDraft: {
                          ...prev.dailyAdjustDraft,
                          center: prev.dailyAdjustDraft?.center || vName,
                        },
                      }));
                      setVenueForm({ name: "", lanes: "", oilMemo: "", oilImageUrl: "", oilAnalysis: null });
                    }}
                  >
                    追加
                  </button>
                </div>

                {aiMessage && <div style={{ fontSize: 12, color: "#38bdf8" }}>{aiMessage}</div>}

                {state.venues.map((v) => (
                  <div key={v.id} style={styles.innerBox}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <div>
                        <strong style={{ fontSize: 13 }}>{v.name}</strong>（{v.lanes || "-"}L）
                      </div>
                      <label style={{ ...styles.pillBtn(false), padding: "3px 8px", fontSize: 10, cursor: "pointer" }}>
                        📊 オイル表をAI分析
                        <input
                          type="file"
                          accept="image/*"
                          disabled={venueAnalyzing}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleAnalyzeExistingVenue(v.id, f);
                            e.target.value = "";
                          }}
                          style={{ display: "none" }}
                        />
                      </label>
                    </div>
                    {v.oilMemo && <div style={{ fontSize: 11, color: "#cbd5e1", marginTop: 4 }}>{v.oilMemo}</div>}
                    {v.oilAnalysis && (
                      <div style={{ fontSize: 11, color: "#38bdf8", marginTop: 4, lineHeight: 1.4 }}>
                        {v.oilAnalysis.recommendedLine && <div>・推奨ライン: {v.oilAnalysis.recommendedLine}</div>}
                        {v.oilAnalysis.recommendedCover && <div>・推奨ボール: {v.oilAnalysis.recommendedCover}</div>}
                      </div>
                    )}
                    {v.oilImageUrl && (
                      <img
                        src={v.oilImageUrl}
                        alt={`${v.name} オイルパターン`}
                        style={{ width: "100%", maxHeight: 170, objectFit: "contain", borderRadius: 8, marginTop: 6, background: "#000" }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.card}>
              <strong style={{ fontSize: 15 }}>大会スケジュール登録</strong>
              <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.5fr)", gap: 6 }}>
                  <input type="date" value={tourneyForm.date} style={styles.input} onChange={(e) => setTourneyForm({ ...tourneyForm, date: e.target.value })} />
                  <ClearableInput
                    placeholder="大会名"
                    value={tourneyForm.name}
                    onChange={(e) => setTourneyForm({ ...tourneyForm, name: e.target.value })}
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 6 }}>
                  <ClearableInput
                    placeholder="会場"
                    value={tourneyForm.venue}
                    onChange={(e) => setTourneyForm({ ...tourneyForm, venue: e.target.value })}
                  />
                  <button
                    type="button"
                    style={styles.primaryGlowBtnSmall}
                    onClick={() => {
                      if (!tourneyForm.name.trim() || !tourneyForm.date) return;
                      setState((prev) => ({
                        ...prev,
                        tournaments: [{ id: `t_${Date.now()}`, ...tourneyForm }, ...prev.tournaments],
                      }));
                      setTourneyForm({ ...tourneyForm, name: "", venue: "" });
                    }}
                  >
                    追加
                  </button>
                </div>
                {state.tournaments.map((t) => (
                  <div key={t.id} style={styles.innerBox}>
                    <span style={{ fontSize: 11, color: "#38bdf8" }}>{t.date}</span> <strong style={{ fontSize: 13 }}>{t.name}</strong> @ {t.venue}
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.card}>
              <strong style={{ fontSize: 15 }}>金券管理（お店ごと）</strong>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.8fr) minmax(0, 0.7fr) auto", gap: 6, marginTop: 8 }}>
                <ClearableInput
                  placeholder="お店名"
                  value={voucherForm.shop}
                  onChange={(e) => setVoucherForm({ ...voucherForm, shop: e.target.value })}
                />
                <input
                  type="number"
                  min="1"
                  value={voucherForm.count}
                  style={styles.input}
                  onChange={(e) => setVoucherForm({ ...voucherForm, count: Number(e.target.value) })}
                />
                <button
                  type="button"
                  style={styles.primaryGlowBtnSmall}
                  onClick={() => {
                    if (!voucherForm.shop.trim()) return;
                    setState((prev) => ({
                      ...prev,
                      vouchers: [{ id: `vc_${Date.now()}`, ...voucherForm }, ...prev.vouchers],
                    }));
                    setVoucherForm({ shop: "", count: 1, expiry: "" });
                  }}
                >
                  追加
                </button>
              </div>
              <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
                {state.vouchers.map((vc) => (
                  <div key={vc.id} style={{ ...styles.innerBox, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13 }}><strong>{vc.shop}</strong>：残り <strong style={{ color: "#38bdf8" }}>{vc.count}枚</strong></span>
                    <button
                      type="button"
                      style={styles.pillBtn(false)}
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          vouchers: prev.vouchers.map((x) => (x.id === vc.id ? { ...x, count: Math.max(0, x.count - 1) } : x)),
                        }))
                      }
                    >
                      1枚使う
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.card}>
              <strong style={{ fontSize: 15 }}>お金の管理</strong>
              <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 6 }}>
                  <input type="date" value={financeForm.date} style={styles.input} onChange={(e) => setFinanceForm({ ...financeForm, date: e.target.value })} />
                  <select value={financeForm.kind} style={styles.input} onChange={(e) => setFinanceForm({ ...financeForm, kind: e.target.value })}>
                    <option value="expense">支出</option>
                    <option value="income">収入</option>
                  </select>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1fr) auto", gap: 6 }}>
                  <ClearableInput
                    placeholder="項目（ゲーム代等）"
                    value={financeForm.category}
                    onChange={(e) => setFinanceForm({ ...financeForm, category: e.target.value })}
                  />
                  <ClearableInput
                    type="number"
                    placeholder="金額"
                    value={financeForm.amount}
                    onChange={(e) => setFinanceForm({ ...financeForm, amount: e.target.value })}
                  />
                  <button
                    type="button"
                    style={styles.primaryGlowBtnSmall}
                    onClick={() => {
                      const amt = Number(financeForm.amount);
                      if (!amt) return;
                      setState((prev) => ({
                        ...prev,
                        finances: [{ id: `f_${Date.now()}`, ...financeForm, amount: amt }, ...prev.finances],
                      }));
                      setFinanceForm({ ...financeForm, amount: "" });
                    }}
                  >
                    記録
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {state.activeTab === "adjust" && (
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ ...styles.card, background: "#f8fafc", color: "#0f172a", border: "1px solid #cbd5e1" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    type="button"
                    onClick={turnAdjustToPrevGame}
                    disabled={(Number(draft.gameNo) || 1) <= 1}
                    style={{
                      padding: "6px 9px",
                      borderRadius: 8,
                      border: "1px solid #64748b",
                      background: "#e2e8f0",
                      color: "#0f172a",
                      fontWeight: 700,
                      fontSize: 11,
                      cursor: "pointer",
                    }}
                  >
                    ← 前ゲーム
                  </button>
                  <button
                    type="button"
                    onClick={turnAdjustToNextGame}
                    style={{
                      padding: "6px 9px",
                      borderRadius: 8,
                      border: "1px solid #0284c7",
                      background: "#e0f2fe",
                      color: "#0369a1",
                      fontWeight: 700,
                      fontSize: 11,
                      cursor: "pointer",
                    }}
                  >
                    次ゲーム →
                  </button>
                </div>
                <button
                  type="button"
                  onClick={saveAdjustSheetToHistory}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 8,
                    border: "1px solid #1d4ed8",
                    background: "#1d4ed8",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  保存・成績反映
                </button>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, fontSize: 13, fontWeight: 700 }}>
                <span>Date:</span>
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) => handleAdjustDateChange(e.target.value)}
                  style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #94a3b8", fontSize: 13 }}
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, fontSize: 13, fontWeight: 700 }}>
                <span>Center:</span>
                <select
                  value={draft.center}
                  onChange={(e) => updateAdjustDraft({ center: e.target.value })}
                  style={{ flex: 1, padding: "5px 8px", borderRadius: 6, border: "1px solid #94a3b8", fontSize: 13 }}
                >
                  <option value="">選択してください</option>
                  {state.venues.map((v) => (
                    <option key={v.id} value={v.name}>{v.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 8, fontSize: 13, fontWeight: 700 }}>
                <span>Pattern:</span>
                <select
                  value={draft.length}
                  onChange={(e) => updateAdjustDraft({ length: e.target.value })}
                  style={{ padding: "4px 6px", borderRadius: 6, border: "1px solid #94a3b8" }}
                >
                  {Array.from({ length: 25 }, (_, i) => 30 + i).map((n) => (
                    <option key={n} value={String(n)}>{n}</option>
                  ))}
                </select>
                <span>ft</span>
                <select
                  value={draft.oilVol}
                  onChange={(e) => updateAdjustDraft({ oilVol: e.target.value })}
                  style={{ padding: "4px 6px", borderRadius: 6, border: "1px solid #94a3b8" }}
                >
                  {Array.from({ length: 26 }, (_, i) => 15 + i).map((n) => (
                    <option key={n} value={String(n)}>{n}</option>
                  ))}
                </select>
                <span>mm  </span>
                <select
                  value={draft.ratioLeft}
                  onChange={(e) => updateAdjustDraft({ ratioLeft: e.target.value })}
                  style={{ padding: "4px 6px", borderRadius: 6, border: "1px solid #94a3b8" }}
                >
                  {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={String(n)}>{n}</option>
                  ))}
                </select>
                <span>:</span>
                <select
                  value={draft.ratioRight}
                  onChange={(e) => updateAdjustDraft({ ratioRight: e.target.value })}
                  style={{ padding: "4px 6px", borderRadius: 6, border: "1px solid #94a3b8" }}
                >
                  {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={String(n)}>{n}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 10, fontSize: 12, fontWeight: 700 }}>
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span>{["①", "②", "③", "④"][idx]}</span>
                    <select
                      value={draft.balls[idx] || ""}
                      onChange={(e) => {
                        const copy = [...(draft.balls || ["", "", "", ""])];
                        copy[idx] = e.target.value;
                        updateAdjustDraft({ balls: copy });
                      }}
                      style={{ flex: 1, minWidth: 0, padding: "4px 6px", borderRadius: 6, border: "1px solid #94a3b8", fontSize: 12 }}
                    >
                      <option value="">-</option>
                      {state.balls.map((b) => (
                        <option key={b.id} value={b.name}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10, fontSize: 13, fontWeight: 700 }}>
                <span>【Game</span>
                <select
                  value={draft.gameNo}
                  onChange={(e) => updateAdjustDraft({ gameNo: e.target.value })}
                  style={{ padding: "4px 6px", borderRadius: 6, border: "1px solid #94a3b8" }}
                >
                  {Array.from({ length: 20 }, (_, i) => i + 1).map((g) => (
                    <option key={g} value={String(g)}>{g}</option>
                  ))}
                </select>
                <span>】 SCORE:</span>
                <select
                  value={draft.score}
                  onChange={(e) => {
                    const nextSc = e.target.value;
                    updateAdjustDraft({ score: nextSc });
                    syncAdjustScoreToStats(draft.date, draft.center, Number(draft.gameNo) || 1, Number(nextSc));
                  }}
                  style={{ padding: "4px 6px", borderRadius: 6, border: "1px solid #94a3b8" }}
                >
                  {Array.from({ length: 241 }, (_, i) => 60 + i).map((sc) => (
                    <option key={sc} value={String(sc)}>{sc}</option>
                  ))}
                </select>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, minWidth: 420 }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid #334155" }}>
                      <th style={{ padding: "4px 2px" }}>F</th>
                      <th style={{ padding: "4px 2px" }}>Ball</th>
                      <th style={{ padding: "4px 2px" }}>Pos</th>
                      <th style={{ padding: "4px 2px" }}>Spat</th>
                      <th style={{ padding: "4px 2px" }}>Hook</th>
                      <th style={{ padding: "4px 2px" }}>Pin/Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ADJUST_ROWS.map((rowKey) => {
                      const row = draft.entries[rowKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", note: "" };
                      const setRowField = (field, val) =>
                        updateAdjustDraft((cur) => ({
                          ...cur,
                          entries: {
                            ...cur.entries,
                            [rowKey]: { ...(cur.entries[rowKey] || {}), [field]: val },
                          },
                        }));
                      return (
                        <tr key={rowKey} style={{ borderBottom: "1px solid #cbd5e1" }}>
                          <td style={{ textAlign: "center", fontWeight: 700, padding: 3 }}>{rowKey}</td>
                          <td style={{ padding: 2 }}>
                            <select value={row.ballNo} onChange={(e) => setRowField("ballNo", e.target.value)} style={{ width: "100%", padding: 2, fontSize: 11 }}>
                              <option value="">-</option>
                              <option value="①">①</option>
                              <option value="②">②</option>
                              <option value="③">③</option>
                              <option value="④">④</option>
                            </select>
                          </td>
                          <td style={{ padding: 2 }}>
                            <select value={row.pos} onChange={(e) => setRowField("pos", e.target.value)} style={{ width: "100%", padding: 2, fontSize: 11 }}>
                              <option value="">-</option>
                              {Array.from({ length: 40 }, (_, i) => i + 1).map((n) => (
                                <option key={n} value={String(n)}>{n}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding: 2 }}>
                            <select value={row.spat} onChange={(e) => setRowField("spat", e.target.value)} style={{ width: "100%", padding: 2, fontSize: 11 }}>
                              <option value="">-</option>
                              {Array.from({ length: 40 }, (_, i) => i + 1).map((n) => (
                                <option key={n} value={String(n)}>{n}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding: 2 }}>
                            <select value={row.hook} onChange={(e) => setRowField("hook", e.target.value)} style={{ width: "100%", padding: 2, fontSize: 11 }}>
                              <option value="">-</option>
                              {Array.from({ length: 40 }, (_, i) => i + 1).map((n) => (
                                <option key={n} value={String(n)}>{n}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding: 2 }}>
                            <div style={{ display: "flex", gap: 3 }}>
                              <select value={row.pin} onChange={(e) => setRowField("pin", e.target.value)} style={{ padding: 2, fontSize: 11 }}>
                                <option value="">Pin</option>
                                <option value="ジャスト">ジャスト</option>
                                <option value="薄目">薄目</option>
                                <option value="厚め">厚め</option>
                              </select>
                              <input
                                type="text"
                                placeholder="メモ"
                                value={row.note}
                                onChange={(e) => setRowField("note", e.target.value)}
                                style={{ width: "100%", minWidth: 46, padding: "2px 4px", fontSize: 11 }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>【Note】</span>
                  {draft.note && (
                    <button
                      type="button"
                      onClick={() => updateAdjustDraft({ note: "" })}
                      style={{ border: "none", background: "transparent", color: "#0369a1", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
                    >
                      × 消去
                    </button>
                  )}
                </div>
                <textarea
                  rows={3}
                  placeholder="自由記入欄"
                  value={draft.note}
                  onChange={(e) => updateAdjustDraft({ note: e.target.value })}
                  style={{ width: "100%", boxSizing: "border-box", borderRadius: 8, border: "1px solid #94a3b8", padding: 8, fontSize: 13 }}
                />
              </div>
              {aiMessage && <div style={{ fontSize: 12, color: "#0369a1", marginTop: 6 }}>{aiMessage}</div>}
            </div>

            {/* 真正面3Dパース レーン図解＆板枚数ガイド（右側＝1枚目・外 / 左側＝39枚目・内） */}
            <LaneBoardGuide activeEntry={latestAdjustRow} />
          </div>
        )}
      </div>

      {/* マイボール詳細モーダル＆AI公式サイト整合チェック */}
      {selectedDetailBall && (
        <div style={styles.modalBackdrop} onClick={() => setSelectedDetailBallId(null)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 16 }}>🎳 ボール詳細＆公式スペック照合</strong>
              <button type="button" onClick={() => setSelectedDetailBallId(null)} style={styles.pillBtn(false)}>
                ✕ 閉じる
              </button>
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              <div style={{ ...styles.innerBox, display: "flex", gap: 12, alignItems: "center" }}>
                <BallAvatar imageUrl={selectedDetailBall.imageUrl} label={selectedDetailBall.weight} size={62} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 800 }}>{selectedDetailBall.name}</div>
                  {selectedDetailBall.enName && (
                    <div style={{ fontSize: 11, color: "#94a3b8" }}>{selectedDetailBall.enName}</div>
                  )}
                  <div style={{ fontSize: 12, color: "#38bdf8", fontWeight: 700, marginTop: 2 }}>
                    {selectedDetailBall.maker} / {selectedDetailBall.weight} / {selectedDetailBall.coreType} / {selectedDetailBall.coverCategory}
                  </div>
                </div>
              </div>

              {/* AIで公式サイトとスペック整合チェック */}
              <div style={{ ...styles.innerBox, border: "1px solid #0284c7" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#38bdf8", marginBottom: 6 }}>
                  数値が間違ってそうならAIで公式サイト公表値と照合・自動修正
                </div>
                <button
                  type="button"
                  disabled={verifyingBallId === selectedDetailBall.id}
                  onClick={() => handleVerifyBallWithOfficialAi(selectedDetailBall)}
                  style={styles.primaryGlowBtn}
                >
                  {verifyingBallId === selectedDetailBall.id
                    ? "公式サイトと照合中..."
                    : "🔍 AIで公式サイトとスペック整合を取る"}
                </button>
                {verifyFeedback && (
                  <div style={{ fontSize: 12, color: "#34d399", marginTop: 8, lineHeight: 1.5 }}>
                    {verifyFeedback}
                  </div>
                )}
              </div>

              {/* 詳細スペック一覧 */}
              <div style={styles.innerBox}>
                <strong style={{ fontSize: 13 }}>スペック詳細</strong>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 8, fontSize: 12 }}>
                  <div>RG ({selectedDetailBall.weight}): <strong>{selectedDetailBall.rg}</strong></div>
                  <div>Diff ({selectedDetailBall.weight}): <strong>{selectedDetailBall.diff}</strong></div>
                  <div>MB Diff: <strong>{selectedDetailBall.mbDiff || "0 (対称)"}</strong></div>
                  <div>表面仕上げ: <strong>{selectedDetailBall.surface}</strong></div>
                  <div>カバーストック: <strong>{selectedDetailBall.coverName || selectedDetailBall.coverCategory}</strong></div>
                  <div>コア名: <strong>{selectedDetailBall.coreName || selectedDetailBall.coreType}</strong></div>
                  <div>累計投球: <strong>{selectedDetailBall.games}G</strong></div>
                  <div>実測AVG: <strong>{selectedDetailBall.avgScore}</strong></div>
                </div>
                <div style={{ fontSize: 12, color: "#34d399", marginTop: 6 }}>
                  相性ベストコンディション: {selectedDetailBall.bestCond}
                </div>
              </div>

              {/* ポンド別公式スペック表 */}
              <div style={styles.innerBox}>
                <strong style={{ fontSize: 13 }}>ポンド別 RG / Diff 一覧</strong>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 4, marginTop: 8, textAlign: "center" }}>
                  {["16P", "15P", "14P", "13P", "12P"].map((wKey) => {
                    const ws = getSpecsForWeight(selectedDetailBall, wKey);
                    const isMine = selectedDetailBall.weight === wKey;
                    return (
                      <div
                        key={wKey}
                        style={{
                          padding: 6,
                          borderRadius: 8,
                          border: isMine ? "1.5px solid #38bdf8" : "1px solid #1e2d4a",
                          background: isMine ? "rgba(56,189,248,0.15)" : "#060b14",
                          fontSize: 11,
                        }}
                      >
                        <div style={{ fontWeight: 800, color: isMine ? "#38bdf8" : "#e2e8f0" }}>{wKey}</div>
                        <div style={{ marginTop: 2 }}>RG {ws.rg}</div>
                        <div>Diff {ws.diff}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAdminDrawer && (
        <div style={styles.modalBackdrop} onClick={() => setShowAdminDrawer(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 16 }}>公式サイト連携・保存管理</strong>
              <button type="button" onClick={() => setShowAdminDrawer(false)} style={styles.pillBtn(false)}>
                ✕ 閉じる
              </button>
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              <div style={styles.innerBox}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>公式サイトURLから実在モデルを直接取込</div>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 6 }}>
                  <ClearableInput
                    placeholder="https://www.absbowling.co.jp/..."
                    value={officialPageUrl}
                    onChange={(e) => setOfficialPageUrl(e.target.value)}
                  />
                  <button type="button" disabled={aiBusy} onClick={handleImportOfficialUrl} style={styles.primaryGlowBtnSmall}>
                    公式抽出
                  </button>
                </div>
                {aiMessage && <div style={{ fontSize: 12, color: "#38bdf8", marginTop: 6 }}>{aiMessage}</div>}
              </div>

              <div style={styles.innerBox}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>メーカー公式ボール一覧</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {EXTERNAL_LINKS.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" style={{ ...styles.pillBtn(false), textDecoration: "none" }}>
                      {l.name} ↗
                    </a>
                  ))}
                </div>
              </div>

<div style={styles.innerBox}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>画像・スペック解析用 AI設定</div>
                <div style={{ fontSize: 11, color: "#cbd5e1", lineHeight: 1.5, marginBottom: 8 }}>
                  AI機能を使うには、ご自身のAPIキーが必要です。
                  <br />
                  1.{" "}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "#38bdf8", fontWeight: 700, textDecoration: "underline" }}
                  >
                    Google AI Studio（APIキー発行） ↗
                  </a>{" "}
                  を開く
                  <br />
                  2. 「APIキーを作成」でキーを発行してコピー
                  <br />
                  3. 下欄に貼り付け（端末内のみ保存・外部送信されません）
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...prev.aiConfig, mode: "local_first" } }))}
                    style={styles.pillBtn(state.aiConfig.mode === "local_first")}
                  >
                    Gemini（標準）
                  </button>
                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...prev.aiConfig, mode: "external_chatgpt" } }))}
                    style={styles.pillBtn(state.aiConfig.mode === "external_chatgpt")}
                  >
                    ChatGPT（自分のキー）
                  </button>
                </div>
                <ClearableInput
                  type="password"
                  placeholder="APIキーを貼り付け（AIza... または sk-...）"
                  value={state.aiConfig.userApiKey}
                  onChange={(e) =>
                    setState((prev) => ({ ...prev, aiConfig: { ...prev.aiConfig, userApiKey: e.target.value } }))
                  }
                />
              </div>

              <div style={styles.innerBox}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>端末バックアップ（JSON）</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" onClick={exportBackupJson} style={styles.primaryGlowBtnSmall}>JSON保存</button>
                  <label style={{ ...styles.pillBtn(false), cursor: "pointer" }}>
                    JSON復元
                    <input type="file" accept="application/json" onChange={importBackupJson} style={{ display: "none" }} />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddBallModal && (
        <div style={styles.modalBackdrop} onClick={() => setShowAddBallModal(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 17 }}>ボールを選ぶ（{filteredModalCatalog.length}件）</strong>
              <button type="button" onClick={() => setShowAddBallModal(false)} style={styles.pillBtn(false)}>
                ✕ 閉じる
              </button>
            </div>

            {pickingBall ? (
              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ ...styles.innerBox, display: "flex", gap: 10, alignItems: "center" }}>
                  <BallAvatar imageUrl={pickImageUrl || pickingBall.imageUrl} label={pickingBall.maker.slice(0, 3)} size={54} />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>{pickingBall.name}</div>
                    <div style={{ fontSize: 12, color: "#38bdf8", fontWeight: 700 }}>
                      {pickingBall.maker} ・ {pickWeight}公式値: RG {previewPickedSpecs?.rg} / Diff {previewPickedSpecs?.diff}
                    </div>
                  </div>
                </div>

                <div style={styles.innerBox}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#cbd5e1" }}>
                      カラー・画像選択（{candidateImages.length}枚）
                    </span>
                    <label style={{ ...styles.pillBtn(false), padding: "3px 8px", fontSize: 11, cursor: "pointer" }}>
                      + 端末から画像追加
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const { dataUrl } = await compressImageToDataUrl(f, 640, 0.78);
                          setPickingBall((prev) => ({
                            ...prev,
                            imageUrl: dataUrl,
                            imageUrls: Array.from(new Set([...(prev.imageUrls || []), prev.imageUrl, dataUrl].filter(Boolean))),
                          }));
                          setPickImageUrl(dataUrl);
                          e.target.value = "";
                        }}
                        style={{ display: "none" }}
                      />
                    </label>
                  </div>
                  {candidateImages.length > 0 && (
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {candidateImages.map((imgUrl, idx) => {
                        const selected = (pickImageUrl || candidateImages[0]) === imgUrl;
                        return (
                          <button
                            key={imgUrl}
                            type="button"
                            onClick={() => setPickImageUrl(imgUrl)}
                            style={{
                              padding: 4,
                              borderRadius: 12,
                              border: selected ? "2px solid #38bdf8" : "1px solid #243454",
                              background: selected ? "rgba(56,189,248,0.18)" : "#070d19",
                              cursor: "pointer",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            <BallAvatar imageUrl={imgUrl} label={`色${idx + 1}`} size={44} />
                            <span style={{ fontSize: 10, color: selected ? "#38bdf8" : "#94a3b8" }}>色{idx + 1}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {["12P", "13P", "14P", "15P", "16P"].map((w) => (
                    <button key={w} type="button" onClick={() => setPickWeight(w)} style={styles.pillBtn(pickWeight === w)}>{w}</button>
                  ))}
                </div>
                <ClearableInput
                  value={pickSurface}
                  onChange={(e) => setPickSurface(e.target.value)}
                  placeholder="表面仕上げ"
                />
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                  <input type="checkbox" checked={pickIsSub} onChange={(e) => setPickIsSub(e.target.checked)} />
                  サブ保管として追加
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 8 }}>
                  <button type="button" onClick={() => setPickingBall(null)} style={{ ...styles.pillBtn(false), borderRadius: 12 }}>戻る</button>
                  <button type="button" onClick={confirmAddBallToArsenal} style={styles.primaryGlowBtn}>追加する ✓</button>
                </div>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                <ClearableInput
                  placeholder="部分一致で検索（例: イヴォーク、ベノム、4000）"
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                />

                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 6 }}>
                  <select value={modalMaker} onChange={(e) => setModalMaker(e.target.value)} style={styles.input}>
                    <option value="ALL">全メーカー</option>
                    {ALL_MAKERS.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <select value={modalCore} onChange={(e) => setModalCore(e.target.value)} style={styles.input}>
                    <option value="ALL">全コア</option>
                    <option value="対称">対称</option>
                    <option value="非対称">非対称</option>
                    <option value="スペア">スペア</option>
                  </select>
                  <select value={modalCover} onChange={(e) => setModalCover(e.target.value)} style={styles.input}>
                    <option value="ALL">全カバー</option>
                    <option value="ソリッド">ソリッド</option>
                    <option value="ハイブリッド">ハイブリッド</option>
                    <option value="パール">パール</option>
                    <option value="ウレタン">ウレタン</option>
                    <option value="ポリ">ポリ</option>
                  </select>
                </div>

                <div style={{ ...styles.innerBox, padding: 8 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>
                    公式URL取込または手動登録：
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto auto", gap: 4 }}>
                    <ClearableInput
                      placeholder="https://www.absbowling.co.jp/..."
                      value={officialPageUrl}
                      onChange={(e) => setOfficialPageUrl(e.target.value)}
                      style={{ fontSize: 11, padding: "6px 8px" }}
                    />
                    <button type="button" disabled={aiBusy} onClick={handleImportOfficialUrl} style={styles.primaryGlowBtnSmall}>
                      URL取込
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowManualBallForm((v) => !v)}
                      style={styles.pillBtn(showManualBallForm)}
                    >
                      手動
                    </button>
                  </div>

                  {showManualBallForm && (
                    <form onSubmit={handleAddManualCatalogBall} style={{ display: "grid", gap: 6, marginTop: 8, borderTop: "1px solid #1e2d4a", paddingTop: 8 }}>
                      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 4 }}>
                        <ClearableInput
                          placeholder="ボール名（必須）"
                          value={manualBall.name}
                          onChange={(e) => setManualBall({ ...manualBall, name: e.target.value })}
                        />
                        <select value={manualBall.maker} onChange={(e) => setManualBall({ ...manualBall, maker: e.target.value })} style={styles.input}>
                          {ALL_MAKERS.map((m) => <option key={m} value={m}>{m}</option>)}
                        </select>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 4 }}>
                        <select value={manualBall.type} onChange={(e) => setManualBall({ ...manualBall, type: e.target.value })} style={styles.input}>
                          <option value="対称">対称</option>
                          <option value="非対称">非対称</option>
                          <option value="スペア">スペア</option>
                        </select>
                        <select value={manualBall.coverCategory} onChange={(e) => setManualBall({ ...manualBall, coverCategory: e.target.value })} style={styles.input}>
                          <option value="ソリッド">ソリッド</option>
                          <option value="ハイブリッド">ハイブリッド</option>
                          <option value="パール">パール</option>
                          <option value="ウレタン">ウレタン</option>
                          <option value="ポリ">ポリ</option>
                        </select>
                        <ClearableInput
                          placeholder="RG (2.49)"
                          value={manualBall.rg}
                          onChange={(e) => setManualBall({ ...manualBall, rg: e.target.value })}
                        />
                        <ClearableInput
                          placeholder="Diff (0.045)"
                          value={manualBall.diff}
                          onChange={(e) => setManualBall({ ...manualBall, diff: e.target.value })}
                        />
                      </div>
                      <button type="submit" style={styles.primaryGlowBtnSmall}>カタログへ登録して選択へ進む</button>
                    </form>
                  )}
                </div>

                {aiMessage && <div style={{ fontSize: 12, color: "#38bdf8" }}>{aiMessage}</div>}

                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8, marginTop: 2 }}>
                  {filteredModalCatalog.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setPickingBall(item);
                        setPickWeight("15P");
                        setPickSurface(item.surface || "箱出し");
                        setPickImageUrl(item.imageUrl || "");
                        setPickIsSub(false);
                      }}
                      style={{ ...styles.innerBox, textAlign: "center", cursor: "pointer" }}
                    >
                      <div style={{ display: "flex", justifyContent: "center" }}>
                        <BallAvatar imageUrl={item.imageUrl} label={item.maker.slice(0, 3)} size={50} />
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 800, marginTop: 6 }}>{item.name}</div>
                      <div style={{ fontSize: 11, color: "#94a3b8" }}>{item.maker} ・ {item.coverCategory}</div>
                      <div style={{ fontSize: 11, color: "#cbd5e1" }}>15P: RG {item.rg} / Diff {item.diff}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showTargetPicker && (
        <TargetScrollPicker
          value={state.targetAverage}
          onChange={(val) => setState((prev) => ({ ...prev, targetAverage: val }))}
          onClose={() => setShowTargetPicker(false)}
        />
      )}

      <nav style={styles.bottomNav}>
        {TABS.map((t) => {
          const active = state.activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                background: "transparent",
                border: "none",
                color: active ? "#38bdf8" : "#94a3b8",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                fontSize: 10,
                fontWeight: active ? 700 : 500,
                cursor: "pointer",
                minWidth: 0,
              }}
            >
              <span style={{ fontSize: 17 }}>{t.icon}</span>
              <span style={{ whiteSpace: "nowrap" }}>{t.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}