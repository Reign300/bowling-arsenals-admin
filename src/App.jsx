import React, { useEffect, useMemo, useRef, useState } from "react";
import bundledBgmUrl from "./assets/videoplayback.mp3";
import { BALLS_CATALOG } from "./data/ballCatalog";

const STORAGE_KEY = "bowling_locker_state_v10";
const IDB_NAME = "bowling_locker_idb";
const IDB_STORE = "kv";
const DOUBOX_VENUES_URL = "https://www.doubox-app.com/venues";

const TABS = [
  { id: "stats", label: "成績", icon: "📊" },
  { id: "arsenal", label: "アーセナル", icon: "🎳" },
  { id: "home", label: "ホーム", icon: "🏠" },
  { id: "tools", label: "ツール", icon: "🧰" },
  { id: "adjust", label: "アジャスト", icon: "📐" },
];

const CIRCLED_NUMS = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];
const REACTION_OPTIONS = ["X", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

const THEMES = {
  night: {
    id: "night",
    label: "🌙 ナイト",
    shellBg: "#070d19",
    text: "#f1f5f9",
    textMuted: "#94a3b8",
    textSub: "#cbd5e1",
    cardBg: "linear-gradient(180deg, #0f192d 0%, #0b1322 100%)",
    cardBorder: "#1e2d4a",
    innerBg: "#080f1c",
    innerBorder: "#1b2842",
    inputBg: "#070d19",
    inputBorder: "#243454",
    accent: "#38bdf8",
    accentSoft: "rgba(56, 189, 248, 0.16)",
    primaryBg: "linear-gradient(180deg, #1d4ed8 0%, #173a9e 100%)",
    primaryText: "#ffffff",
    navBg: "#070d19",
    modalBg: "#0f192d",
    modalBorder: "#293d66",
    sheetBg: "#f8fafc",
    sheetText: "#0f172a",
    sheetBorder: "#cbd5e1",
  },
  light: {
    id: "light",
    label: "☀️ ライト",
    shellBg: "#f8fafc",
    text: "#0f172a",
    textMuted: "#64748b",
    textSub: "#334155",
    cardBg: "#ffffff",
    cardBorder: "#cbd5e1",
    innerBg: "#f1f5f9",
    innerBorder: "#cbd5e1",
    inputBg: "#ffffff",
    inputBorder: "#94a3b8",
    accent: "#0284c7",
    accentSoft: "rgba(2, 132, 199, 0.14)",
    primaryBg: "linear-gradient(180deg, #0284c7 0%, #0369a1 100%)",
    primaryText: "#ffffff",
    navBg: "#ffffff",
    modalBg: "#ffffff",
    modalBorder: "#cbd5e1",
    sheetBg: "#ffffff",
    sheetText: "#0f172a",
    sheetBorder: "#cbd5e1",
  },
  cute: {
    id: "cute",
    label: "🩷 キュート",
    shellBg: "#fff5f8",
    text: "#3b1528",
    textMuted: "#9d4edd",
    textSub: "#6b2d4c",
    cardBg: "#ffffff",
    cardBorder: "#fbcfe8",
    innerBg: "#fdf2f8",
    innerBorder: "#f9a8d4",
    inputBg: "#ffffff",
    inputBorder: "#f472b6",
    accent: "#ec4899",
    accentSoft: "rgba(236, 72, 153, 0.15)",
    primaryBg: "linear-gradient(180deg, #ec4899 0%, #db2777 100%)",
    primaryText: "#ffffff",
    navBg: "#fff0f6",
    modalBg: "#fff5f8",
    modalBorder: "#f472b6",
    sheetBg: "#fffafd",
    sheetText: "#3b1528",
    sheetBorder: "#f9a8d4",
  },
};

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
  { name: "Doubox ボウリング場・オイル一覧", url: DOUBOX_VENUES_URL },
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

const DEFAULT_VENUES = [
  {
    id: "v_def_corona_sendai",
    name: "コロナキャットボウル仙台店",
    prefecture: "宮城県",
    lanes: "36",
    oilMemo: "ホームセンター / 各種チャレンジ・スポーツコンディション実施",
    douboxUrl: DOUBOX_VENUES_URL,
    oilImageUrl: "",
    oilAnalysis: null,
  },
  {
    id: "v_def_bogey_sendai",
    name: "ボウルサンシャイン仙台",
    prefecture: "宮城県",
    lanes: "32",
    oilMemo: "",
    douboxUrl: DOUBOX_VENUES_URL,
    oilImageUrl: "",
    oilAnalysis: null,
  },
  {
    id: "v_def_round1_sendai_kurumi",
    name: "ラウンドワンスタジアム 仙台苦竹店",
    prefecture: "宮城県",
    lanes: "36",
    oilMemo: "",
    douboxUrl: DOUBOX_VENUES_URL,
    oilImageUrl: "",
    oilAnalysis: null,
  },
  {
    id: "v_def_round1_sendai_izumi",
    name: "ラウンドワン 仙台泉店",
    prefecture: "宮城県",
    lanes: "32",
    oilMemo: "",
    douboxUrl: DOUBOX_VENUES_URL,
    oilImageUrl: "",
    oilAnalysis: null,
  },
  {
    id: "v_def_tsuruoka_yamate",
    name: "鶴岡ヤマテボウル",
    prefecture: "山形県",
    lanes: "24",
    oilMemo: "山形遠征・プロチャレ会場",
    douboxUrl: DOUBOX_VENUES_URL,
    oilImageUrl: "",
    oilAnalysis: null,
  },
  {
    id: "v_def_yamagata_family",
    name: "山形ファミリーボウル",
    prefecture: "山形県",
    lanes: "32",
    oilMemo: "",
    douboxUrl: DOUBOX_VENUES_URL,
    oilImageUrl: "",
    oilAnalysis: null,
  },
  {
    id: "v_def_utsunomiya_gold",
    name: "宇都宮ゴールドレーン",
    prefecture: "栃木県",
    lanes: "36",
    oilMemo: "",
    douboxUrl: DOUBOX_VENUES_URL,
    oilImageUrl: "",
    oilAnalysis: null,
  },
  {
    id: "v_def_oyama_gold",
    name: "小山ゴールドレーン",
    prefecture: "栃木県",
    lanes: "36",
    oilMemo: "",
    douboxUrl: DOUBOX_VENUES_URL,
    oilImageUrl: "",
    oilAnalysis: null,
  },
];


const readSavedApiKey = (provider) => {
  try {
    const keyName = provider === "chatgpt" ? "chatgpt" : "gemini";
    const map = JSON.parse(localStorage.getItem("bowling_app_api_keys_v2") || "{}");
    return typeof map[keyName] === "string" ? map[keyName] : "";
  } catch (_) {
    return "";
  }
};

const writeSavedApiKey = (provider, val) => {
  try {
    const keyName = provider === "chatgpt" ? "chatgpt" : "gemini";
    const map = JSON.parse(localStorage.getItem("bowling_app_api_keys_v2") || "{}");
    if (typeof val === "string" && val.trim() !== "") {
      map[keyName] = val;
    } else {
      delete map[keyName];
    }
    localStorage.setItem("bowling_app_api_keys_v2", JSON.stringify(map));
  } catch (_) {}
};


const filterDeletedVenues = (list) => {
  if (!Array.isArray(list)) return [];
  try {
    const delSet = new Set(JSON.parse(localStorage.getItem("bowling_app_deleted_venues_v1") || "[]"));
    return list.filter((v) => {
      const idStr = String(v?.id ?? "").trim();
      const nameStr = String(v?.name ?? v ?? "").trim();
      if (idStr && delSet.has("id:" + idStr)) return false;
      if (nameStr && delSet.has("name:" + nameStr)) return false;
      return true;
    });
  } catch (_) {
    return list;
  }
};

const markVenueDeleted = (venueOrId) => {
  try {
    const delSet = new Set(JSON.parse(localStorage.getItem("bowling_app_deleted_venues_v1") || "[]"));
    if (venueOrId && typeof venueOrId === "object") {
      if (venueOrId.id) delSet.add("id:" + String(venueOrId.id).trim());
      if (venueOrId.name) delSet.add("name:" + String(venueOrId.name).trim());
    } else if (venueOrId != null) {
      const s = String(venueOrId).trim();
      if (s) {
        delSet.add("id:" + s);
        delSet.add("name:" + s);
      }
    }
    localStorage.setItem("bowling_app_deleted_venues_v1", JSON.stringify(Array.from(delSet)));
  } catch (_) {}
};

const recordDeletedVenue = (idVal, nameVal) => {
  try {
    const set = new Set(JSON.parse(localStorage.getItem("bowling_app_deleted_venues_v1") || "[]"));
    if (idVal !== undefined && idVal !== null && String(idVal).trim() !== "") set.add("id:" + String(idVal).trim());
    if (nameVal !== undefined && nameVal !== null && String(nameVal).trim() !== "") set.add("name:" + String(nameVal).trim());
    localStorage.setItem("bowling_app_deleted_venues_v1", JSON.stringify(Array.from(set)));
  } catch (_) {}
};


const normalizeBallNameForImage = (s) =>
  String(s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・･\-_（）()【】\[\]]+/g, "");

const applyManifestToBall = (ballObj, manifestItems = []) => { const m = resolveMatchedBallImage(ballObj, manifestItems); return m ? { ...(ballObj || {}), imageUrl: m } : (ballObj || {}); };
const normBallKey = (v) => {
  try {
    return String(v || "").normalize("NFKC").toLowerCase().replace(/[\s・･\-_（）()【】\[\]]+/g, "");
  } catch (e) {
    return "";
  }
};
const pickBallImg = (obj, list) => {
  try {
    if (!obj || typeof obj !== "object") return "";
    const cur = obj.imageUrl || obj.img || obj.image;
    if (typeof cur === "string" && cur.trim()) return cur.trim();
    const keys = [obj.name, obj.ballName, obj.enName, obj.id]
      .map(normBallKey)
      .filter(Boolean);
    if (!keys.length) return "";
    if (typeof DIRECT_BALL_IMAGE_MAP === "object" && DIRECT_BALL_IMAGE_MAP) {
      for (const k of keys) {
        if (DIRECT_BALL_IMAGE_MAP[k]) return DIRECT_BALL_IMAGE_MAP[k];
      }
    }
    if (Array.isArray(list)) {
      const exact = list.find((x) => x && x.norm && keys.includes(x.norm));
      if (exact && exact.url) return exact.url;
      const partial = list.find((x) => x && x.norm && keys.some((k) => k.includes(x.norm) || x.norm.includes(k)));
      if (partial && partial.url) return partial.url;
    }
    return "";
  } catch (e) {
    return "";
  }
};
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

const calcBall2DPercent = (b) => {
  const src = b || {};
  const rgVal = Number(src.rg ?? src.wSpecs?.rg ?? src.catItem?.rg);
  const diffVal = Number(src.diff ?? src.wSpecs?.diff ?? src.catItem?.diff);
  const clampPct = (v) => Math.max(8, Math.min(92, v));

  if (Number.isFinite(rgVal) && rgVal > 1.8 && rgVal < 3.2 && Number.isFinite(diffVal) && diffVal > 0 && diffVal < 0.2) {
    const leftPct = clampPct(((diffVal - 0.01) / (0.06 - 0.01)) * 84 + 8);
    const bottomPct = clampPct(((2.6 - rgVal) / (2.6 - 2.44)) * 84 + 8);
    return { leftPct, bottomPct };
  }

  return { leftPct: 6, bottomPct: 6 };
};

function mergeVenuesWithDefaults(savedVenues = []) {
  const map = new Map();
  DEFAULT_VENUES.forEach((v) => map.set(v.name, v));
  savedVenues.forEach((v) => {
    if (!v?.name) return;
    const base = map.get(v.name);
    map.set(v.name, {
      ...(base || {}),
      ...v,
      douboxUrl: v.douboxUrl || base?.douboxUrl || DOUBOX_VENUES_URL,
    });
  });
  return Array.from(map.values());
}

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

function findCatalogEntry(ballOrName, extraCatalog = []) {
  const name = typeof ballOrName === "string" ? ballOrName : ballOrName?.name;
  const id = typeof ballOrName === "object" ? ballOrName?.catalogId || ballOrName?.id : null;
  if (!name && !id) return null;
  return (
    BALLS_CATALOG.find((c) => (name && c.name === name) || (id && c.id === id)) ||
    extraCatalog.find((c) => (name && c.name === name) || (id && c.id === id)) ||
    null
  );
}

function findWeightSpecEntry(weightSpecs, weightStr = "15P") {
  if (!weightSpecs || typeof weightSpecs !== "object") return null;
  const upper = String(weightStr || "15P").trim().toUpperCase();
  const numOnly = upper.replace(/[^0-9]/g, "");
  const candidates = [
    upper,
    `${numOnly}P`,
    `${numOnly}p`,
    `${numOnly}LB`,
    `${numOnly}LBS`,
    numOnly,
    Number(numOnly),
  ].filter((k) => k !== "" && k !== undefined && !Number.isNaN(k));

  for (const key of candidates) {
    if (Object.prototype.hasOwnProperty.call(weightSpecs, key) && weightSpecs[key]) {
      return weightSpecs[key];
    }
  }
  for (const [k, val] of Object.entries(weightSpecs)) {
    if (String(k).replace(/[^0-9]/g, "") === numOnly && val) {
      return val;
    }
  }
  return null;
}

function getSpecsForWeight(ball, weightStr = "15P") {
  const cat = findCatalogEntry(ball);
  const src = cat ? { ...ball, ...cat, weightSpecs: cat.weightSpecs || ball?.weightSpecs } : ball;
  const w = String(weightStr || "15P").trim().toUpperCase();
  const ws = findWeightSpecEntry(src?.weightSpecs, w);

  if (ws && (ws.rg !== undefined || ws.diff !== undefined)) {
    return {
      rg: ws.rg !== undefined ? Number(ws.rg) : Number(src?.rg) || 2.5,
      diff: ws.diff !== undefined ? Number(ws.diff) : Number(src?.diff) || 0.045,
      mbDiff: ws.mbDiff !== undefined ? Number(ws.mbDiff) : Number(src?.mbDiff) || 0,
      coreStrength: Number(ws.coreStrength ?? src?.coreStrength ?? 7.0),
      backendCut: Number(ws.backendCut ?? src?.backendCut ?? 7.0),
    };
  }

  const baseRg = Number(src?.rg) || 2.5;
  const baseDiff = Number(src?.diff) || 0.045;
  const baseMb = Number(src?.mbDiff) || 0;
  const baseCore = Number(src?.coreStrength) || 7.0;
  const baseCut = Number(src?.backendCut) || 7.0;
  const isSpare = src?.type === "スペア" || src?.isSpare || src?.coverCategory === "ポリ";

  if (w === "15P") return { rg: baseRg, diff: baseDiff, mbDiff: baseMb, coreStrength: baseCore, backendCut: baseCut };
  if (w === "16P") {
    return {
      rg: Number(Math.max(2.46, baseRg - 0.01).toFixed(2)),
      diff: Number(Math.max(0.01, baseDiff - 0.003).toFixed(3)),
      mbDiff: baseMb,
      coreStrength: Number(Math.min(10, baseCore + 0.2).toFixed(1)),
      backendCut: baseCut,
    };
  }
  if (w === "14P") {
    return {
      rg: Number((baseRg + (isSpare ? 0.02 : 0.03)).toFixed(2)),
      diff: Number(Math.max(0.01, baseDiff - (isSpare ? 0.002 : 0.005)).toFixed(3)),
      mbDiff: baseMb,
      coreStrength: Number(Math.max(1.0, baseCore - 0.4).toFixed(1)),
      backendCut: Number(Math.min(10, baseCut + 0.2).toFixed(1)),
    };
  }
  if (w === "13P") {
    return {
      rg: Number((baseRg + 0.08).toFixed(2)),
      diff: Number(Math.max(0.01, baseDiff - 0.013).toFixed(3)),
      mbDiff: baseMb,
      coreStrength: Number(Math.max(1.0, baseCore - 1.1).toFixed(1)),
      backendCut: Number(Math.max(1.0, baseCut - 0.3).toFixed(1)),
    };
  }
  return {
    rg: Number((baseRg + 0.14).toFixed(2)),
    diff: Number(Math.max(0.008, baseDiff - 0.021).toFixed(3)),
    mbDiff: baseMb,
    coreStrength: Number(Math.max(1.0, baseCore - 1.8).toFixed(1)),
    backendCut: Number(Math.max(1.0, baseCut - 0.7).toFixed(1)),
  };
}

const INITIAL_NEWS = [
  {
    id: "n1",
    date: "2026-12-03",
    title: "3Dアプローチ（5枚毎黒ドット・全39枚板目）＆各自APIキー設定対応",
    source: "ホーム",
    summary:
      "アジャスト画面の3D図にアプローチ（5枚ごとの黒ドット・39枚の板目描写）を追加し、設定から各自取得したGemini/OpenAI APIキーを登録できるようにしました。",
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

const ODD_ADJUST_CHAIN = ["1", "3", "5", "7", "9"];
const EVEN_ADJUST_CHAIN = ["2", "4", "6", "8", "10-1", "10-2", "10-3"];

function getAmericanSideOrder(entries) {
  const e = entries || {};
  const hasAny = (k) => {
    const r = e[k];
    return Boolean(r && (String(r.ballNo || "").trim() || String(r.pos || "").trim() || String(r.spat || "").trim() || String(r.hook || "").trim()));
  };
  const twoFirst = !hasAny("1") && hasAny("2");
  const oddKeys = ["1", "3", "5", "7", "9"];
  const evenKeys = ["2", "4", "6", "8", "10-1", "10-2", "10-3"];
  const redKeys = twoFirst ? evenKeys : oddKeys;
  const blueKeys = twoFirst ? oddKeys : evenKeys;
  return { redKeys, blueKeys, twoFirst };
}

function applyAmericanAutoInherit(prevEntries, changedRowKey, patch) {
  const base = { ...(prevEntries || createEmptyGameEntries()) };
  const prevRow = base[changedRowKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" };
  const currentRow = { ...prevRow, ...patch };
  base[changedRowKey] = currentRow;

  const chain = ODD_ADJUST_CHAIN.includes(changedRowKey)
    ? ODD_ADJUST_CHAIN
    : EVEN_ADJUST_CHAIN.includes(changedRowKey)
      ? EVEN_ADJUST_CHAIN
      : null;

  if (!chain) return base;

  const startPos = chain.indexOf(changedRowKey);
  const fields = ["ballNo", "pos", "spat", "hook"];

  for (let i = startPos + 1; i < chain.length; i++) {
    const targetKey = chain[i];
    const targetRow = { ...(base[targetKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" }) };
    let changed = false;

    for (const f of fields) {
      if (!Object.prototype.hasOwnProperty.call(patch, f)) continue;
      const nextVal = currentRow[f];
      const prevVal = prevRow[f];
      const curTargetVal = targetRow[f];

      const isTargetEmptyOrInherited =
        String(curTargetVal || "").trim() === "" ||
        String(curTargetVal || "").trim() === "---" ||
        curTargetVal === prevVal;

      if (isTargetEmptyOrInherited && curTargetVal !== nextVal) {
        targetRow[f] = nextVal;
        changed = true;
      }
    }

    if (changed) {
      base[targetKey] = targetRow;
    }
  }

  return base;
}

function createEmptyGameEntries() {
  const obj = {};
  ADJUST_ROWS.forEach((r) => { obj[r] = { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" }; });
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

function normalizeTenBallSlots(rawArr = []) {
  const arr = Array.isArray(rawArr) ? rawArr.slice(0, 10) : [];
  while (arr.length < 10) arr.push("");
  return arr;
}

const DEFAULT_STATE = {
  activeTab: "home",
  theme: "night",
  bgmConfig: {
    trackTitle: "videoplayback",
    loop: true,
    volume: 0.4,
    muted: false,
  },
  targetAverage: 200,
  maintThresholds: { polish: 15, oilPull: 30, resurface: 90 },
  aiConfig: {
    provider: "gemini",
    userApiKey: "",
  },
  balls: [],
  bagBallIds: [],
  shoes: [{ id: "s1", name: "メインシューズ", slide: "S8", heel: "H2", games: 0, memo: "" }],
  drillSheet: { span: "", fingerHole: "", thumbHole: "", pitch: "" },
  sessions: [],
  maintLogs: [],
  catalog: BALLS_CATALOG,
  venues: DEFAULT_VENUES,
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
    balls: Array(10).fill(""),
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
  BALLS_CATALOG.forEach((item) => {
    map.set(item.name, {
      ...item,
      surface: "箱出し",
    });
  });
  savedCatalog.forEach((item) => {
    if (!item?.name) return;
    const baseDef = map.get(item.name);
    const inferred = inferMakerAndDistributor(item.name, item.enName, item.maker);
    if (baseDef) {
      const mergedUrls = Array.from(
        new Set([...(baseDef.imageUrls || []), ...(item.imageUrls || []), item.imageUrl, baseDef.imageUrl].filter(Boolean))
      );
      map.set(item.name, {
        ...item,
        ...baseDef,
        surface: "箱出し",
        imageUrl: item.imageUrl || baseDef.imageUrl || "",
        imageUrls: mergedUrls,
      });
    } else if (item.sourceUrl || item.isManual || item.weightSpecs) {
      map.set(item.name, {
        ...item,
        maker: inferred.maker,
        distributor: inferred.distributor,
        surface: "箱出し",
      });
    }
  });
  return Array.from(map.values());
}

function fixBallMakersAndSpecs(balls = [], catalog = BALLS_CATALOG) {
  return balls.map((b) => {
    const inferred = inferMakerAndDistributor(b.name, b.enName, b.maker);
    const catItem = findCatalogEntry(b, catalog);
    const sourceBall = catItem
      ? {
          ...b,
          ...catItem,
          id: b.id,
          slot: b.slot,
          weight: b.weight,
          surface: b.surface || "箱出し",
          gamesSinceMaint: b.gamesSinceMaint,
          totalGames: b.totalGames,
          lastMaintType: b.lastMaintType,
          maintDates: b.maintDates,
          surfaceHistory: b.surfaceHistory,
        }
      : b;
    const wSpecs = getSpecsForWeight(sourceBall, b.weight || "15P");
    const mergedImgs = Array.from(
      new Set([...(catItem?.imageUrls || []), ...(b.imageUrls || []), b.imageUrl, catItem?.imageUrl].filter(Boolean))
    );
    return {
      ...b,
      maker: catItem?.maker || b.maker || inferred.maker,
      distributor: catItem?.distributor || inferred.distributor,
      coreType: catItem?.type || b.coreType || "対称",
      coverCategory: catItem?.coverCategory || b.coverCategory || "ハイブリッド",
      coverName: catItem?.coverName || b.coverName || "",
      coreName: catItem?.coreName || b.coreName || "",
      surface: b.surface || "箱出し",
      mbDiff: wSpecs.mbDiff ?? catItem?.mbDiff ?? b.mbDiff ?? 0,
      weightSpecs: sourceBall.weightSpecs,
      rg: wSpecs.rg,
      diff: wSpecs.diff,
      coreStrength: wSpecs.coreStrength,
      backendCut: wSpecs.backendCut,
      officialUrl: catItem?.officialUrl || catItem?.sourceUrl || b.officialUrl || "",
      imageUrl: b.imageUrl || catItem?.imageUrl || "",
      imageUrls: mergedImgs,
      maintDates: b.maintDates || {},
      surfaceHistory: Array.isArray(b.surfaceHistory) ? b.surfaceHistory : [],
    };
  });
}

function applyDailyResetIfNeeded(stateObj) {
  const today = getTodayStr();
  const draft = stateObj.dailyAdjustDraft || DEFAULT_STATE.dailyAdjustDraft;
  const bagNames = (stateObj.bagBallIds || [])
    .map((id) => stateObj.balls?.find((b) => b.id === id)?.name || "")
    .filter(Boolean)
    .slice(0, 10);

  if (draft.sheetDay !== today) {
    return {
      ...stateObj,
      dailyAdjustDraft: {
        ...DEFAULT_STATE.dailyAdjustDraft,
        sheetDay: today,
        date: today,
        center: stateObj.venues?.[0]?.name || "",
        balls: normalizeTenBallSlots(bagNames),
      },
    };
  }
  return {
    ...stateObj,
    dailyAdjustDraft: {
      ...draft,
      balls: normalizeTenBallSlots(draft.balls),
    },
  };
}

function loadInitialState() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem("bowling_locker_state_v9") ||
      localStorage.getItem("bowling_locker_state_v8");
    if (!raw) {
      return {
        ...DEFAULT_STATE,
        catalog: mergeCatalogWithDefaults([]),
      };
    }
    const parsed = JSON.parse(raw);
    const mergedCatalog = mergeCatalogWithDefaults(Array.isArray(parsed.catalog) ? parsed.catalog : []);
    const fixedBalls = fixBallMakersAndSpecs(Array.isArray(parsed.balls) ? parsed.balls : [], mergedCatalog);
    const mergedVenues = filterDeletedVenues(mergeVenuesWithDefaults(Array.isArray(parsed.venues) ? parsed.venues : []));
    const merged = {
      ...DEFAULT_STATE,
      ...parsed,
      theme: THEMES[parsed.theme] ? parsed.theme : "night",
      bgmConfig: { ...DEFAULT_STATE.bgmConfig, ...(parsed.bgmConfig || {}) },
      activeTab: normalizeTabId(parsed.activeTab),
      maintThresholds: { ...DEFAULT_STATE.maintThresholds, ...(parsed.maintThresholds || {}) },
      aiConfig: {
        provider: parsed.aiConfig?.provider === "chatgpt" ? "chatgpt" : "gemini",
        userApiKey: parsed.aiConfig?.userApiKey || readSavedApiKey(parsed.aiConfig?.provider === "chatgpt" ? "chatgpt" : "gemini"),
      },
      bagBallIds: Array.isArray(parsed.bagBallIds)
        ? parsed.bagBallIds.filter((id) => fixedBalls.some((b) => b.id === id)).slice(0, 10)
        : [],
      dailyAdjustDraft: {
        ...DEFAULT_STATE.dailyAdjustDraft,
        ...(parsed.dailyAdjustDraft || {}),
        balls: normalizeTenBallSlots(parsed.dailyAdjustDraft?.balls),
        entries: {
          ...createEmptyGameEntries(),
          ...((parsed.dailyAdjustDraft && parsed.dailyAdjustDraft.entries) || {}),
        },
      },
      catalog: mergedCatalog,
      balls: fixedBalls,
      venues: mergedVenues,
      drillSheet: { ...DEFAULT_STATE.drillSheet, ...(parsed.drillSheet || {}) },
    };
    return applyDailyResetIfNeeded(merged);
  } catch {
    return {
      ...DEFAULT_STATE,
      catalog: mergeCatalogWithDefaults([]),
    };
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

function VideoPlayerBox({ videoId, label = "投球動画", compact = false, ui, styles }) {
  const [srcUrl, setSrcUrl] = useState("");
  const [rate, setRate] = useState(1);
  const [lapStart, setLapStart] = useState(null);
  const [lapSec, setLapSec] = useState(null);
  const videoRef = useRef(null);

    useEffect(() => {
    fetch("./balls/manifest.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items)) setBallManifestItems(d.items);
      })
      .catch(() => {});
  }, []);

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
      <div style={{ ...styles.innerBox, fontSize: 11, color: ui.textMuted, textAlign: "center", padding: 12 }}>
        動画データなし
      </div>
    );
  }

  return (
    <div style={{ ...styles.innerBox, display: "grid", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
        <strong style={{ fontSize: 11, color: ui.accent }}>{label}</strong>
        <div style={{ display: "flex", gap: 3 }}>
          {[0.25, 0.5, 1].map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setRate(sp)}
              style={{
                padding: "2px 6px",
                borderRadius: 6,
                border: rate === sp ? `1px solid ${ui.accent}` : `1px solid ${ui.inputBorder}`,
                background: rate === sp ? ui.accentSoft : ui.inputBg,
                color: rate === sp ? ui.accent : ui.textSub,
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
            border: lapStart ? "1px solid #fbbf24" : `1px solid ${ui.inputBorder}`,
            background: lapStart ? "rgba(251,191,36,0.2)" : ui.innerBg,
            color: lapStart ? "#d97706" : ui.text,
            fontSize: 10,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {lapStart ? "⏱ 計測中（タップで停止）" : "⏱ 投球/回転テンポ計測"}
        </button>
        {lapSec && (
          <span style={{ fontSize: 10, color: ui.accent, fontWeight: 700 }}>
            経過 {lapSec}s（目安球速 {Math.min(45, Math.max(15, Math.round((18.28 / Number(lapSec)) * 3.6)))}km/h）
          </span>
        )}
      </div>
    </div>
  );
}

function ScoreTrendChart({ points = [], targetAvg = 200, title = "ゲーム別スコア推移", ui, styles }) {
  if (!points.length) {
    return (
      <div style={{ ...styles.innerBox, fontSize: 11, color: ui.textMuted, textAlign: "center", padding: 14 }}>
        該当するスコアデータがありません（記録すると推移グラフが表示されます）。
      </div>
    );
  }

  const recent = points.slice(-24);
  const W = 520;
  const H = 165;
  const padL = 34;
  const padR = 14;
  const padT = 16;
  const padB = 24;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const minVal = Math.min(100, ...recent.map((p) => p.score), Number(targetAvg) || 200);
  const maxVal = Math.max(250, ...recent.map((p) => p.score), Number(targetAvg) || 200);
  const span = Math.max(30, maxVal - minVal);

  const toX = (i) => (recent.length === 1 ? padL + plotW / 2 : padL + (i / (recent.length - 1)) * plotW);
  const toY = (sc) => padT + plotH - ((sc - minVal) / span) * plotH;

  const targetY = toY(Number(targetAvg) || 200);
  const polyPoints = recent.map((p, i) => `${toX(i).toFixed(1)},${toY(p.score).toFixed(1)}`).join(" ");

  return (
    <div style={styles.innerBox}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, flexWrap: "wrap", gap: 4 }}>
        <strong style={{ fontSize: 12, color: ui.accent }}>📈 {title}（直近{recent.length}G）</strong>
        <span style={{ fontSize: 10, color: "#f59e0b", fontWeight: 700 }}>--- 目標 {targetAvg}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }}>
        {[minVal, Math.round((minVal + maxVal) / 2), maxVal].map((tick) => {
          const y = toY(tick);
          return (
            <g key={tick}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke={ui.innerBorder} strokeWidth="1" />
              <text x={padL - 5} y={y + 3} fill={ui.textMuted} fontSize="9.5" textAnchor="end">
                {tick}
              </text>
            </g>
          );
        })}

        <line
          x1={padL}
          y1={targetY}
          x2={W - padR}
          y2={targetY}
          stroke="#f59e0b"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />

        {recent.length > 1 && (
          <polyline
            fill="none"
            stroke={ui.accent}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyPoints}
          />
        )}

        {recent.map((p, i) => {
          const cx = toX(i);
          const cy = toY(p.score);
          const isOver = p.score >= Number(targetAvg || 200);
          return (
            <g key={`${p.date}_${i}`}>
              <circle cx={cx} cy={cy} r="4" fill={isOver ? "#10b981" : ui.accent} stroke={ui.cardBg} strokeWidth="1.2" />
              {(recent.length <= 12 || i === 0 || i === recent.length - 1 || p.score >= Number(targetAvg || 200) + 15) && (
                <text x={cx} y={cy - 7} fill={ui.text} fontSize="9.5" fontWeight="bold" textAnchor="middle">
                  {p.score}
                </text>
              )}
              {(i === 0 || i === recent.length - 1 || i === Math.floor(recent.length / 2)) && (
                <text x={cx} y={H - 6} fill={ui.textMuted} fontSize="9" textAnchor="middle">
                  {formatShortDate(p.date)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function LaneBoardGuide({ activeEntry = null, styles }) {
  const boardToPerspectiveX = (boardNum, t) => {
    const b = Math.min(39.5, Math.max(0.5, Number(boardNum) || 20));
    const norm = (20 - b) / 19.5;
    const centerX = 280;
    const halfWidthFoul = 188;
    const halfWidthPin = 64;
    const halfW = halfWidthFoul * (1 - t) + halfWidthPin * t;
    return centerX + norm * halfW;
  };

  const posBoard = Number(activeEntry?.pos) || 0;
  const spatBoard = Number(activeEntry?.spat) || 0;
  const hookBoard = Number(activeEntry?.hook) || 0;
  const hasLine = posBoard > 0 || spatBoard > 0 || hookBoard > 0;

  const pApproach = { x: boardToPerspectiveX(posBoard || 20, -0.24), y: 252 };
  const p0 = { x: boardToPerspectiveX(posBoard || 20, 0), y: 210 };
  const p1 = { x: boardToPerspectiveX(spatBoard || posBoard || 12, 0.34), y: 152 };
  const p2 = { x: boardToPerspectiveX(hookBoard || spatBoard || 8, 0.78), y: 78 };
  const p3 = { x: boardToPerspectiveX(17.5, 0.96), y: 46 };

  const hookZoneLeftNear = boardToPerspectiveX(39, 0.72);
  const hookZoneRightNear = boardToPerspectiveX(1, 0.72);
  const hookZoneRightFar = boardToPerspectiveX(1, 0.85);
  const hookZoneLeftFar = boardToPerspectiveX(39, 0.85);

  const allBoards = useMemo(() => Array.from({ length: 39 }, (_, i) => i + 1), []);
  const dotBoards = [5, 10, 15, 20, 25, 30, 35];

  return (
    <div style={{ ...styles.card, background: "#f8fafc", color: "#0f172a", border: "1px solid #cbd5e1" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <strong style={{ fontSize: 14 }}>🎳 真正面3Dレーン＆アプローチ板目図解</strong>
        {hasLine && (
          <span style={{ fontSize: 10, background: "#dbeafe", color: "#1d4ed8", padding: "2px 7px", borderRadius: 999, fontWeight: 700 }}>
            入力ライン反映中
          </span>
        )}
      </div>
      <p style={{ fontSize: 11, color: "#334155", margin: "0 0 8px", lineHeight: 1.5 }}>
        手前の<strong>アプローチ（5枚ごとの黒ドット付き）</strong>から奥の<strong>フックポイント帯</strong>・ピンまで<strong>全39枚の板目</strong>を描画しています。右ガター際が<strong>1枚目</strong>、中央黒点が<strong>20枚目</strong>、左ガター際が<strong>39枚目</strong>です。
      </p>

      <div style={{ background: "#09111f", borderRadius: 12, padding: 8, overflow: "hidden" }}>
        <svg viewBox="0 0 560 296" style={{ width: "100%", height: "auto", display: "block" }}>
          <defs>
            <linearGradient id="laneWood3d" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#eab676" />
              <stop offset="55%" stopColor="#d49653" />
              <stop offset="100%" stopColor="#b97a38" />
            </linearGradient>
            <linearGradient id="approachWood3d" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#f3c68f" />
              <stop offset="100%" stopColor="#e2aa68" />
            </linearGradient>
            <linearGradient id="oilOverlay3d" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="rgba(56, 189, 248, 0.34)" />
              <stop offset="85%" stopColor="rgba(56, 189, 248, 0.16)" />
              <stop offset="100%" stopColor="rgba(56, 189, 248, 0.0)" />
            </linearGradient>
            <linearGradient id="hookZoneGrad3d" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="rgba(244, 63, 94, 0.14)" />
              <stop offset="50%" stopColor="rgba(251, 191, 36, 0.34)" />
              <stop offset="100%" stopColor="rgba(244, 63, 94, 0.14)" />
            </linearGradient>
          </defs>

          <rect x="206" y="12" width="148" height="34" rx="4" fill="#1e293b" stroke="#334155" />
          <polygon points="68,210 92,210 216,42 206,42" fill="#1e293b" />
          <polygon points="468,210 492,210 354,42 344,42" fill="#1e293b" />
          <polygon points="92,210 468,210 344,42 216,42" fill="url(#laneWood3d)" />
          <polygon points="92,210 468,210 370,80 190,80" fill="url(#oilOverlay3d)" />
          <polygon
            points={`${hookZoneLeftNear},90 ${hookZoneRightNear},90 ${hookZoneRightFar},68 ${hookZoneLeftFar},68`}
            fill="url(#hookZoneGrad3d)"
            stroke="rgba(251, 191, 36, 0.72)"
            strokeWidth="1"
            strokeDasharray="3 2"
          />
          <polygon points="46,268 514,268 468,210 92,210" fill="url(#approachWood3d)" />

          {allBoards.map((bNum) => {
            const xApp = boardToPerspectiveX(bNum, -0.345);
            const xFoul = boardToPerspectiveX(bNum, 0);
            const xPin = boardToPerspectiveX(bNum, 1);
            const isMajor = bNum % 5 === 0;
            const isCenter = bNum === 20;
            return (
              <g key={bNum}>
                <line
                  x1={xFoul}
                  y1={210}
                  x2={xPin}
                  y2={42}
                  stroke={
                    isCenter
                      ? "rgba(15, 23, 42, 0.65)"
                      : isMajor
                      ? "rgba(120, 53, 15, 0.48)"
                      : "rgba(120, 53, 15, 0.2)"
                  }
                  strokeWidth={isCenter ? "1.5" : isMajor ? "1.1" : "0.6"}
                />
                <line
                  x1={xApp}
                  y1={268}
                  x2={xFoul}
                  y2={210}
                  stroke={
                    isCenter
                      ? "rgba(15, 23, 42, 0.65)"
                      : isMajor
                      ? "rgba(120, 53, 15, 0.48)"
                      : "rgba(120, 53, 15, 0.22)"
                  }
                  strokeWidth={isCenter ? "1.5" : isMajor ? "1.1" : "0.6"}
                />
              </g>
            );
          })}

          <line x1="92" y1="210" x2="216" y2="42" stroke="#0f172a" strokeWidth="1.4" />
          <line x1="468" y1="210" x2="344" y2="42" stroke="#0f172a" strokeWidth="1.4" />
          <line x1="46" y1="268" x2="92" y2="210" stroke="#0f172a" strokeWidth="1.4" />
          <line x1="514" y1="268" x2="468" y2="210" stroke="#0f172a" strokeWidth="1.4" />
          <line x1="68" y1="210" x2="492" y2="210" stroke="#ef4444" strokeWidth="3.5" />

          {dotBoards.map((bNum) => {
            const xDotNear = boardToPerspectiveX(bNum, -0.26);
            const xDotFar = boardToPerspectiveX(bNum, -0.11);
            const isCenter = bNum === 20;
            return (
              <g key={`dot_${bNum}`}>
                <circle
                  cx={xDotFar}
                  cy={228}
                  r={isCenter ? "4.2" : "3.2"}
                  fill="#0f172a"
                  stroke="#fef3c7"
                  strokeWidth="0.7"
                />
                <circle
                  cx={xDotNear}
                  cy={253}
                  r={isCenter ? "4.8" : "3.6"}
                  fill="#0f172a"
                  stroke="#fef3c7"
                  strokeWidth="0.8"
                />
                <text x={xDotNear} y={265} fill="#0f172a" fontSize="8.5" fontWeight="bold" textAnchor="middle">
                  {bNum}
                </text>
              </g>
            );
          })}

          {dotBoards.map((bNum) => {
            const sx = boardToPerspectiveX(bNum, 0.34);
            return <polygon key={`spat_${bNum}`} points={`${sx},147 ${sx - 3.5},155 ${sx + 3.5},155`} fill="#0f172a" />;
          })}

          {[
            [236, 34],
            [265, 34],
            [295, 34],
            [324, 34],
            [250, 38],
            [280, 38],
            [310, 38],
            [265, 42],
            [295, 42],
            [280, 46],
          ].map(([px, py], idx) => (
            <g key={idx}>
              <rect x={px - 2.5} y={py - 11} width="5" height="11" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="0.9" />
              <line x1={px - 2} y1={py - 8} x2={px + 2} y2={py - 8} stroke="#ef4444" strokeWidth="1" />
            </g>
          ))}

          {hasLine && (
            <g>
              <line
                x1={pApproach.x}
                y1={pApproach.y}
                x2={p0.x}
                y2={p0.y}
                stroke="#2563eb"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              <path
                d={`M ${p0.x} ${p0.y} L ${p1.x} ${p1.y} Q ${p2.x} ${p2.y} ${p3.x} ${p3.y}`}
                fill="none"
                stroke="#2563eb"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx={pApproach.x} cy={pApproach.y} r="5" fill="#10b981" stroke="#ffffff" strokeWidth="1.2" />
              <circle cx={p0.x} cy={p0.y} r="4" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />
              <circle cx={p1.x} cy={p1.y} r="4" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.2" />
              <circle cx={p2.x} cy={p2.y} r="6.5" fill="rgba(244, 63, 94, 0.28)" stroke="#fbbf24" strokeWidth="1.2" />
              <circle cx={p2.x} cy={p2.y} r="4" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.2" />
              {hookBoard > 0 && (
                <text x={p2.x} y={p2.y - 9} fill="#fde047" fontSize="9.5" fontWeight="bold" textAnchor="middle">
                  HOOK {hookBoard}
                </text>
              )}
            </g>
          )}

          <text x="46" y="286" fill="#fbbf24" fontSize="11" fontWeight="bold" textAnchor="start">
            ◀ 左 39枚目（内・アプローチ黒点35）
          </text>
          <text x="280" y="286" fill="#f8fafc" fontSize="11" fontWeight="bold" textAnchor="middle">
            中央 20枚目
          </text>
          <text x="514" y="286" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="end">
            右 1枚目（外・黒点5） ▶
          </text>

          <text x="488" y="154" fill="#bae6fd" fontSize="9.5" textAnchor="end">
            スパット(15ft)
          </text>
          <text x="452" y="81" fill="#fde047" fontSize="9.5" fontWeight="bold" textAnchor="end">
            フックポイント帯(約38〜42ft)
          </text>
        </svg>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 6, marginTop: 8, fontSize: 10.5 }}>
        <div style={{ background: "#e2e8f0", borderRadius: 8, padding: 6 }}>
          <strong>アプローチ黒点</strong>
          <div>5枚毎(5〜35)に配置。立ち位置の基準。</div>
        </div>
        <div style={{ background: "#e2e8f0", borderRadius: 8, padding: 6 }}>
          <strong>中央 20枚目</strong>
          <div>アプローチ・スパット中央の大ドット。</div>
        </div>
        <div style={{ background: "#fef3c7", borderRadius: 8, padding: 6 }}>
          <strong>フックポイント帯</strong>
          <div>ドライへ出て曲がり始める折り返し域。</div>
        </div>
        <div style={{ background: "#e2e8f0", borderRadius: 8, padding: 6 }}>
          <strong>右 1〜10枚目</strong>
          <div>右ガター際が1枚目。外ほど早く反応。</div>
        </div>
      </div>
    </div>
  );
}

function ClearableInput({ value, onChange, placeholder, type = "text", style = {}, ui }) {
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", width: "100%", minWidth: 0 }}>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        style={{
          ...style,
          paddingRight: value ? 28 : 10,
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
            background: ui?.accentSoft || "rgba(148, 163, 184, 0.25)",
            color: ui?.text || "#f8fafc",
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

function VenueComboInput({
  value,
  onChange,
  venues = [],
  placeholder = "センター名を選択または直接入力",
  ui,
  styles,
  compact = false,
}) {
  const matchedVenue = venues.find((v) => v.name === String(value || "").trim());
  const targetUrl = matchedVenue?.douboxUrl || DOUBOX_VENUES_URL;

  return (
    <div style={{ display: "grid", gap: 4, width: "100%", minWidth: 0 }}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 4 }}>
        <ClearableInput
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          style={styles.input}
          ui={ui}
        />
        <select
          aria-label="登録済みセンターから選択"
          value={matchedVenue ? matchedVenue.name : ""}
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
          style={{
            ...styles.input,
            width: "auto",
            maxWidth: 138,
            padding: "6px 8px",
            fontSize: 11,
          }}
        >
          <option value="">▼ 一覧から選択</option>
          {venues.map((v) => (
            <option key={v.id} value={v.name}>
              {v.prefecture ? `[${v.prefecture}] ` : ""}
              {v.name}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", fontSize: 11 }}>
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: compact ? "#0369a1" : ui.accent, fontWeight: 700, textDecoration: "underline" }}
        >
          🎳 {matchedVenue ? `${matchedVenue.name}のオイル/詳細 (Doubox) ↗` : "Doubox ボウリング場・オイル一覧を開く ↗"}
        </a>
        {matchedVenue?.oilMemo && (
          <span style={{ color: compact ? "#475569" : ui.textMuted, fontSize: 10 }}>
            {matchedVenue.oilMemo}
          </span>
        )}
      </div>
    </div>
  );
}

function BallAvatar({ imageUrl, label, size = 46, ui }) {
  const [imgErr, setImgErr] = useState(false);
  const [tryIdx, setTryIdx] = useState(0);
  const candidates = React.useMemo(() => {
    if (!imageUrl) return [];
    const list = [imageUrl];
    if (imageUrl.startsWith("./")) list.push(imageUrl.slice(2));
    if (imageUrl.startsWith("/")) list.push("." + imageUrl);
    return Array.from(new Set(list));
  }, [imageUrl]);

  useEffect(() => {
    setImgErr(false);
    setTryIdx(0);
  }, [imageUrl]);

  if (imageUrl && !imgErr) {
    return (
      <img
        src={candidates[tryIdx] || imageUrl}
        alt={label}
        onError={() => { if (tryIdx + 1 < candidates.length) { setTryIdx(tryIdx + 1); } else { setImgErr(true); } }}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          objectFit: "cover",
          border: `1px solid ${ui?.accent || "#38bdf8"}`,
          flexShrink: 0,
          background: ui?.innerBg || "#0f172a",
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
        background: `radial-gradient(circle at 30% 28%, ${ui?.accent || "#38bdf8"}, ${ui?.innerBg || "#0f172a"} 78%)`,
        border: `1px solid ${ui?.cardBorder || "#334155"}`,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 800,
        fontSize: Math.max(10, Math.round(size * 0.25)),
        color: "#ffffff",
      }}
    >
      {label}
    </div>
  );
}

function TargetScrollPicker({ value, onChange, onClose, ui, styles }) {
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
        <div
          style={{
            position: "relative",
            height: ITEM_H * 5,
            overflow: "hidden",
            borderRadius: 12,
            background: ui.innerBg,
            border: `1px solid ${ui.cardBorder}`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: ITEM_H * 2,
              left: 0,
              right: 0,
              height: ITEM_H,
              background: ui.accentSoft,
              borderTop: `1px solid ${ui.accent}`,
              borderBottom: `1px solid ${ui.accent}`,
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
                    color: selected ? ui.accent : ui.textMuted,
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

function buildStyles(ui) {
  return {
    appShell: {
      minHeight: "100vh",
      background: ui.shellBg,
      color: ui.text,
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
      background: ui.shellBg,
    },
    card: {
      background: ui.cardBg,
      border: `1px solid ${ui.cardBorder}`,
      borderRadius: 16,
      padding: 12,
      boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
      minWidth: 0,
      boxSizing: "border-box",
    },
    innerBox: {
      background: ui.innerBg,
      border: `1px solid ${ui.innerBorder}`,
      borderRadius: 12,
      padding: 10,
      minWidth: 0,
      boxSizing: "border-box",
    },
    segmentWrap: {
      display: "grid",
      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
      background: ui.innerBg,
      border: `1px solid ${ui.cardBorder}`,
      borderRadius: 12,
      padding: 4,
      gap: 4,
    },
    segmentBtn: (active) => ({
      padding: "8px 4px",
      borderRadius: 9,
      border: "none",
      background: active ? ui.cardBg : "transparent",
      color: active ? ui.text : ui.textMuted,
      fontWeight: active ? 700 : 500,
      fontSize: 12,
      cursor: "pointer",
      minWidth: 0,
    }),
    pillBtn: (active) => ({
      padding: "6px 10px",
      borderRadius: 999,
      border: active ? `1px solid ${ui.accent}` : `1px solid ${ui.inputBorder}`,
      background: active ? ui.accentSoft : ui.inputBg,
      color: active ? ui.accent : ui.textSub,
      fontWeight: 600,
      fontSize: 12,
      cursor: "pointer",
    }),
    dangerBtnSmall: {
      padding: "4px 9px",
      borderRadius: 8,
      border: "1px solid #ef4444",
      background: "rgba(239, 68, 68, 0.14)",
      color: "#ef4444",
      fontWeight: 700,
      fontSize: 11,
      cursor: "pointer",
    },
    primaryGlowBtn: {
      width: "100%",
      padding: "12px 14px",
      borderRadius: 12,
      border: `1px solid ${ui.accent}`,
      background: ui.primaryBg,
      color: ui.primaryText,
      fontWeight: 700,
      fontSize: 14,
      cursor: "pointer",
      boxSizing: "border-box",
    },
    primaryGlowBtnSmall: {
      padding: "6px 12px",
      borderRadius: 999,
      border: `1px solid ${ui.accent}`,
      background: ui.primaryBg,
      color: ui.primaryText,
      fontWeight: 700,
      fontSize: 12,
      cursor: "pointer",
      whiteSpace: "nowrap",
    },
    input: {
      width: "100%",
      minWidth: 0,
      boxSizing: "border-box",
      background: ui.inputBg,
      border: `1px solid ${ui.inputBorder}`,
      borderRadius: 10,
      color: ui.text,
      padding: "8px 10px",
      fontSize: 13,
      outline: "none",
    },
    bottomNav: {
      position: "fixed",
      bottom: 0,
      left: 0,
      right: 0,
      background: ui.navBg,
      borderTop: `1px solid ${ui.cardBorder}`,
      display: "grid",
      gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
      padding: "6px 2px 10px",
      zIndex: 50,
    },
    modalBackdrop: {
      position: "fixed",
      inset: 0,
      background: "rgba(2, 6, 23, 0.72)",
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
      background: ui.modalBg,
      border: `1px solid ${ui.modalBorder}`,
      borderRadius: 16,
      padding: 14,
      color: ui.text,
      boxSizing: "border-box",
    },
  };
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [showAdminDrawer, setShowAdminDrawer] = useState(false);

  const ui = THEMES[state.theme] || THEMES.night;
  const styles = useMemo(() => buildStyles(ui), [ui]);

  const bgmCfg = state.bgmConfig || DEFAULT_STATE.bgmConfig;
  const aiCfg = state.aiConfig || DEFAULT_STATE.aiConfig;

  const [bgmPlaying, setBgmPlaying] = useState(false);
  const bgmAudioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const gainNodeRef = useRef(null);
  const mediaSourceRef = useRef(null);
  const autoPlayTriedRef = useRef(false);
  const wasPlayingBeforeHideRef = useRef(false);
  const bgmStateRef = useRef({ volume: 0.4, muted: false, loop: true });

  useEffect(() => {
    bgmStateRef.current = {
      volume: Number(bgmCfg.volume ?? 0.4),
      muted: Boolean(bgmCfg.muted),
      loop: Boolean(bgmCfg.loop ?? true),
    };
  }, [bgmCfg.volume, bgmCfg.muted, bgmCfg.loop]);

  const applyAppGain = (volVal, isMuted) => {
    const targetGain = isMuted ? 0 : Math.min(1, Math.max(0, Number(volVal ?? 0.4)));
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(targetGain, audioCtxRef.current.currentTime);
    }
    if (bgmAudioRef.current) {
      bgmAudioRef.current.volume = targetGain;
      bgmAudioRef.current.muted = Boolean(isMuted);
    }
  };

  const ensureWebAudioGraph = () => {
    const el = bgmAudioRef.current;
    if (!el) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      const ctx = new AudioCtx();
      const gain = ctx.createGain();
      const src = ctx.createMediaElementSource(el);
      src.connect(gain);
      gain.connect(ctx.destination);
      audioCtxRef.current = ctx;
      gainNodeRef.current = gain;
      mediaSourceRef.current = src;
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
    applyAppGain(bgmStateRef.current.volume, bgmStateRef.current.muted);
    return audioCtxRef.current;
  };

  useEffect(() => {
    let mounted = true;
    autoPlayTriedRef.current = false;

    const tryPlay = async () => {
      if (document.hidden) return false;
      const el = bgmAudioRef.current;
      if (!el || !mounted || !bundledBgmUrl) return false;
      try {
        if (el.src !== bundledBgmUrl) el.src = bundledBgmUrl;
        el.loop = Boolean(bgmStateRef.current.loop);
        ensureWebAudioGraph();
        applyAppGain(bgmStateRef.current.volume, bgmStateRef.current.muted);
        await el.play();
        if (mounted) setBgmPlaying(true);
        return true;
      } catch {
        if (mounted) setBgmPlaying(false);
        return false;
      }
    };

    const timerId = setTimeout(async () => {
      if (!mounted || autoPlayTriedRef.current) return;
      autoPlayTriedRef.current = true;
      const ok = await tryPlay();
      if (!ok && mounted) {
        const onFirstInteract = async () => {
          window.removeEventListener("pointerdown", onFirstInteract);
          window.removeEventListener("keydown", onFirstInteract);
          await tryPlay();
        };
        window.addEventListener("pointerdown", onFirstInteract, { once: true });
        window.addEventListener("keydown", onFirstInteract, { once: true });
      }
    }, 150);

    return () => {
      mounted = false;
      clearTimeout(timerId);
      if (bgmAudioRef.current) {
        bgmAudioRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    if (!bgmAudioRef.current) return;
    bgmAudioRef.current.loop = Boolean(bgmCfg.loop ?? true);
    applyAppGain(bgmCfg.volume, bgmCfg.muted);
  }, [bgmCfg.volume, bgmCfg.muted, bgmCfg.loop]);

  useEffect(() => {
    const stopMusicOnBackgroundOrClose = () => {
      const el = bgmAudioRef.current;
      if (el && !el.paused) {
        wasPlayingBeforeHideRef.current = true;
        el.pause();
      }
      if (audioCtxRef.current && audioCtxRef.current.state === "running") {
        audioCtxRef.current.suspend().catch(() => {});
      }
      setBgmPlaying(false);
    };

    const resumeMusicOnForeground = async () => {
      if (document.hidden || !wasPlayingBeforeHideRef.current) return;
      const el = bgmAudioRef.current;
      if (!el || !el.src) return;
      try {
        ensureWebAudioGraph();
        applyAppGain(bgmStateRef.current.volume, bgmStateRef.current.muted);
        el.loop = bgmStateRef.current.loop;
        await el.play();
        wasPlayingBeforeHideRef.current = false;
        setBgmPlaying(true);
      } catch {
        setBgmPlaying(false);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopMusicOnBackgroundOrClose();
      } else {
        resumeMusicOnForeground();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("freeze", stopMusicOnBackgroundOrClose);
    window.addEventListener("blur", stopMusicOnBackgroundOrClose);
    window.addEventListener("pageshow", resumeMusicOnForeground);
    window.addEventListener("focus", resumeMusicOnForeground);
    window.addEventListener("pagehide", stopMusicOnBackgroundOrClose);
    window.addEventListener("beforeunload", stopMusicOnBackgroundOrClose);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("freeze", stopMusicOnBackgroundOrClose);
      window.removeEventListener("blur", stopMusicOnBackgroundOrClose);
      window.removeEventListener("pageshow", resumeMusicOnForeground);
      window.removeEventListener("focus", resumeMusicOnForeground);
      window.removeEventListener("pagehide", stopMusicOnBackgroundOrClose);
      window.removeEventListener("beforeunload", stopMusicOnBackgroundOrClose);
    };
  }, []);

  const toggleBgmPlay = async () => {
    if (!bgmAudioRef.current || !bundledBgmUrl) return;
    if (bgmPlaying) {
      wasPlayingBeforeHideRef.current = false;
      bgmAudioRef.current.pause();
      setBgmPlaying(false);
    } else {
      try {
        ensureWebAudioGraph();
        applyAppGain(bgmCfg.volume, bgmCfg.muted);
        await bgmAudioRef.current.play();
        setBgmPlaying(true);
      } catch {
        setBgmPlaying(false);
      }
    }
  };

  const [statsScope, setStatsScope] = useState("all");
  const [statsBallFilterId, setStatsBallFilterId] = useState("ALL");
  const [showTargetPicker, setShowTargetPicker] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [scorePopupOpen, setScorePopupOpen] = useState(false);
  const [listMode, setListMode] = useState("folder");
  const [recType, setRecType] = useState("practice");
  const [recDate, setRecDate] = useState(getTodayStr());
  const [recVenue, setRecVenue] = useState("");
  const [recLane, setRecLane] = useState("");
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
  const [ballManifestItems, setBallManifestItems] = useState([]);
  const [proNewsItems, setProNewsItems] = useState([]);
  const [dismissedApiModal, setDismissedApiModal] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState("");
  const [showApiSetupModal, setShowApiSetupModal] = useState(false);
  useEffect(() => {
    try {
      const k = (aiConfig && typeof aiConfig.userApiKey === "string") ? aiConfig.userApiKey.trim() : "";
      if (!k) setShowApiSetupModal(true);
    } catch (e) {}
  }, []);
  useEffect(() => {
    fetch("./news/probowling.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items)) setProNewsItems(d.items.slice(0, 5));
      })
      .catch(() => {});
  }, []);
  const [lastMaintUndo, setLastMaintUndo] = useState(null);

  const [newSurfaceDate, setNewSurfaceDate] = useState(getTodayStr());
  const [newSurfaceVal, setNewSurfaceVal] = useState("");
  const [newSurfaceMemo, setNewSurfaceMemo] = useState("");

  const [shareTargetDate, setShareTargetDate] = useState(getTodayStr());
  const [shareComment, setShareComment] = useState("");
  const [shareImageDataUrl, setShareImageDataUrl] = useState("");

  const [showAddBallModal, setShowAddBallModal] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [modalMaker, setModalMaker] = useState("ALL");
  const [modalCore, setModalCore] = useState("ALL");
  const [modalCover, setModalCover] = useState("ALL");
  const [pickingBall, setPickingBall] = useState(null);
  const [pickWeight, setPickWeight] = useState("15P");
  const [pickSurface, setPickSurface] = useState("箱出し");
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
    prefecture: "",
    lanes: "",
    douboxUrl: DOUBOX_VENUES_URL,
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

  const postAiApi = async (payload) => {
    const cleanKey = String(aiCfg.userApiKey || "").trim();
    const cleanProvider = aiCfg.provider === "chatgpt" ? "chatgpt" : "gemini";
    if (!cleanKey) {
      throw new Error("右上の「⚙ 公式URL・設定」からご自身のAPIキーを入力してください。");
    }
    const res = await fetch("/api/parse-ball", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        provider: cleanProvider,
        userApiKey: cleanKey,
      }),
    });
    const rawText = await res.text();
    let json = null;
    try {
      json = JSON.parse(rawText);
    } catch {
      throw new Error(`サーバー応答の解析に失敗しました (HTTP ${res.status})`);
    }
    if (!res.ok || !json?.ok) {
      throw new Error(json?.error || `通信エラー (${res.status})`);
    }
    return json;
  };

  useEffect(() => {
    loadFromIndexedDb((idbState) => {
      setState((prev) => {
        if (
          prev.balls.length === 0 &&
          prev.sessions.length === 0 &&
          (idbState.balls?.length || idbState.sessions?.length)
        ) {
          const cat = mergeCatalogWithDefaults(idbState.catalog || []);
          const fixedBalls = fixBallMakersAndSpecs(idbState.balls || [], cat);
          const mergedVenues = filterDeletedVenues(mergeVenuesWithDefaults(idbState.venues || []));
          return {
            ...DEFAULT_STATE,
            ...idbState,
            theme: THEMES[idbState.theme] ? idbState.theme : prev.theme,
            bgmConfig: { ...DEFAULT_STATE.bgmConfig, ...(idbState.bgmConfig || {}) },
            aiConfig: {
              provider: idbState.aiConfig?.provider === "chatgpt" ? "chatgpt" : "gemini",
              userApiKey: idbState.aiConfig?.userApiKey || readSavedApiKey(idbState.aiConfig?.provider === "chatgpt" ? "chatgpt" : "gemini"),
            },
            catalog: cat,
            balls: fixedBalls,
            venues: mergedVenues,
            bagBallIds: Array.isArray(idbState.bagBallIds)
              ? idbState.bagBallIds.filter((id) => fixedBalls.some((b) => b.id === id)).slice(0, 10)
              : [],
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
  const bagIds = Array.isArray(state.bagBallIds) ? state.bagBallIds : [];

  const toggleBagBall = (ballId) => {
    setState((prev) => {
      const cur = Array.isArray(prev.bagBallIds) ? prev.bagBallIds : [];
      let next;
      if (cur.includes(ballId)) {
        next = cur.filter((id) => id !== ballId);
      } else {
        if (cur.length >= 10) return prev;
        next = [...cur, ballId];
      }
      const nextNames = next
        .map((id) => prev.balls.find((b) => b.id === id)?.name || "")
        .filter(Boolean);
      const curDraft = prev.dailyAdjustDraft || DEFAULT_STATE.dailyAdjustDraft;
      return {
        ...prev,
        bagBallIds: next,
        dailyAdjustDraft: {
          ...curDraft,
          balls: normalizeTenBallSlots(nextNames),
        },
      };
    });
  };

  const applyBagToAdjustDraft = () => {
    const names = bagIds
      .map((id) => state.balls.find((b) => b.id === id)?.name || "")
      .filter(Boolean);
    updateAdjustDraft({ balls: normalizeTenBallSlots(names) });
    setAiMessage(`本日の持ち込み（${names.length}球）を①〜⑩へ反映しました。`);
  };

  const updateAdjustDraft = (updater) => {
    setState((prev) => {
      const curDraft = prev.dailyAdjustDraft || DEFAULT_STATE.dailyAdjustDraft;
      const nextDraft = typeof updater === "function" ? updater(curDraft) : { ...curDraft, ...updater };
      return { ...prev, dailyAdjustDraft: nextDraft };
    });
  }
  const handleAdjustBallSelect = (rowIdx, selectedBallVal) => {
    updateAdjustDraft((cur) => {
      const nextEntries = { ...(cur.entries || createEmptyGameEntries()) };
      for (let i = rowIdx; i < ADJUST_ROWS.length; i++) {
        const rk = ADJUST_ROWS[i];
        const prevEntry = nextEntries[rk] || createEmptyRowEntry("");
        nextEntries[rk] = { ...prevEntry, ballNo: selectedBallVal };
      }
      return { ...cur, entries: nextEntries };
    });
  }

  
  const handleAdjustBallCascade = (rowIdx, selectedBallVal) => {
    updateAdjustDraft((cur) => {
      const nextEntries = { ...(cur.entries || createEmptyGameEntries()) };
      const currentKey = ADJUST_ROWS[rowIdx];
      const currentRow = nextEntries[currentKey] || createEmptyRowEntry("");
      nextEntries[currentKey] = { ...currentRow, ballNo: selectedBallVal };
      for (let i = rowIdx + 1; i < ADJUST_ROWS.length; i++) {
        const rk = ADJUST_ROWS[i];
        const targetRow = nextEntries[rk] || createEmptyRowEntry("");
        if (!targetRow.ballNo) {
          nextEntries[rk] = { ...targetRow, ballNo: selectedBallVal };
        }
      }
      return { ...cur, entries: nextEntries };
    });
  };

  
  const applyBallToFollowingRows = (startIdx, ballVal) => {
    updateAdjustDraft((cur) => {
      const nextEntries = { ...(cur.entries || createEmptyGameEntries()) };
      const startKey = ADJUST_ROWS[startIdx];
      if (!startKey) return cur;
      const baseRow = nextEntries[startKey] || createEmptyRowEntry("");
      nextEntries[startKey] = { ...baseRow, ballNo: ballVal };
      for (let i = startIdx + 1; i < ADJUST_ROWS.length; i++) {
        const rk = ADJUST_ROWS[i];
        const targetRow = nextEntries[rk] || createEmptyRowEntry("");
        if (!targetRow.ballNo || String(targetRow.ballNo).trim() === "") {
          nextEntries[rk] = { ...targetRow, ballNo: ballVal };
        }
      }
      return { ...cur, entries: nextEntries };
    });
  };

  const stepIndependentField = (rowKey, fieldKey, delta) => {
    updateAdjustDraft((cur) => {
      const entries = cur.entries || createEmptyGameEntries();
      const targetRow = entries[rowKey] || createEmptyRowEntry("");
      const num = Number(targetRow[fieldKey]);
      const base = targetRow[fieldKey] !== "" && !Number.isNaN(num) ? num : 20;
      const next = Math.min(39, Math.max(1, base + delta));
      return {
        ...cur,
        entries: {
          ...entries,
          [rowKey]: { ...targetRow, [fieldKey]: String(next) },
        },
      };
    });
  };
;
  const handleAdjustReactionSelect = (rowKey, reactionVal) => {
    updateAdjustDraft((cur) => {
      const curEntry = cur.entries?.[rowKey] || createEmptyRowEntry("");
      const nextReaction = curEntry.reaction === reactionVal ? "" : reactionVal;
      return {
        ...cur,
        entries: { ...(cur.entries || createEmptyGameEntries()), [rowKey]: { ...curEntry, reaction: nextReaction } },
      };
    });
  };
  const adjustSingleFieldByOne = (rowIdx, fieldKey, delta) => {
    const rowKey = ADJUST_ROWS[rowIdx];
    const prevKey = rowIdx > 0 ? ADJUST_ROWS[rowIdx - 1] : null;
    updateAdjustDraft((cur) => {
      const entries = cur.entries || createEmptyGameEntries();
      const curRow = entries[rowKey] || createEmptyRowEntry("");
      let baseNum = Number(curRow[fieldKey]);
      if (!curRow[fieldKey] || Number.isNaN(baseNum)) {
        let fallback = NaN;
        for (let i = rowIdx - 1; i >= 0; i--) {
          const val = Number(entries[ADJUST_ROWS[i]]?.[fieldKey]);
          if (!Number.isNaN(val) && val > 0) { fallback = val; break; }
        }
        baseNum = !Number.isNaN(fallback) ? fallback : 20;
      }
      const nextNum = Math.min(39, Math.max(1, baseNum + delta));
      const inheritedBall = curRow.ballNo || (prevKey ? entries[prevKey]?.ballNo || "" : "");
      return {
        ...cur,
        entries: { ...entries, [rowKey]: { ...curRow, ballNo: inheritedBall, [fieldKey]: String(nextNum) } },
      };
    });
  };;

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
        lane: "",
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

  const shiftAdjustRowFromPrev = (rowIdx, deltaBoards) => {
    const rowKey = ADJUST_ROWS[rowIdx];
    const prevKey = rowIdx > 0 ? ADJUST_ROWS[rowIdx - 1] : null;
    updateAdjustDraft((cur) => {
      const curRow = cur.entries?.[rowKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" };
      const prevRow = prevKey ? cur.entries?.[prevKey] || {} : {};
      const basePos = Number(curRow.pos || prevRow.pos || 20);
      const baseSpat = Number(curRow.spat || prevRow.spat || 12);
      const baseHook = Number(curRow.hook || prevRow.hook || 8);
      const clampBoard = (v) => String(Math.min(39, Math.max(1, v)));

      return {
        ...cur,
        entries: {
          ...cur.entries,
          [rowKey]: {
            ...curRow,
            ballNo: curRow.ballNo || prevRow.ballNo || "",
            pos: clampBoard(basePos + deltaBoards),
            spat: clampBoard(baseSpat + Math.round(deltaBoards * 0.6)),
            hook: clampBoard(baseHook + Math.round(deltaBoards * 0.4)),
          },
        },
      };
    });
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

    const gamePoints = [];
    filtered.forEach((ses) => {
      (ses.scores || []).forEach((rawSc, idx) => {
        const sc = Number(rawSc);
        if (Number.isNaN(sc) || sc <= 0) return;
        const gBalls = Array.isArray(ses.gameBallIds?.[idx])
          ? ses.gameBallIds[idx]
          : ses.usedBallIds || [];
        if (statsBallFilterId !== "ALL" && !gBalls.includes(statsBallFilterId)) return;
        gamePoints.push({
          date: ses.date,
          venue: ses.venue,
          score: sc,
          gameNo: idx + 1,
        });
      });
    });

    const chronologicalPoints = [...gamePoints].reverse();
    const allScores = gamePoints.map((p) => p.score);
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
      chronologicalPoints,
      allScores,
      totalGames,
      avg,
      high,
      diffToTarget,
      spareAttempts,
      tenPinRate: tenPinAttempts > 0 ? `${tenPinAttempts}回記録` : "-",
      sevenPinRate: sevenPinAttempts > 0 ? `${sevenPinAttempts}回記録` : "-",
    };
  }, [state.sessions, statsScope, statsBallFilterId, state.targetAverage]);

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
        scoredGames,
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

  const generateShareResultImage = () => {
    const targetSessions = state.sessions.filter((s) => s.date === shareTargetDate);
    const useSessions = targetSessions.length ? targetSessions : state.sessions.slice(0, 1);
    const displayDate = useSessions[0]?.date || shareTargetDate;
    const venueName = useSessions[0]?.venue || "BOWLING CENTER";
    const laneText = useSessions[0]?.lane ? ` (${useSessions[0].lane})` : "";
    const scores = useSessions.flatMap((s) => (s.scores || []).map(Number).filter((n) => n > 0));
    const totalPin = scores.reduce((a, b) => a + b, 0);
    const avgVal = scores.length ? (totalPin / scores.length).toFixed(1) : "-";
    const highVal = scores.length ? Math.max(...scores) : "-";
    const usedIds = Array.from(new Set(useSessions.flatMap((s) => s.usedBallIds || [])));
    const usedNames = usedIds
      .map((id) => state.balls.find((b) => b.id === id)?.name)
      .filter(Boolean);

    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 900, 540);
    if (state.theme === "cute") {
      grad.addColorStop(0, "#fdf2f8");
      grad.addColorStop(1, "#fbcfe8");
    } else if (state.theme === "light") {
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(1, "#e2e8f0");
    } else {
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(1, "#1e3a8a");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 540);

    const isDark = state.theme === "night";
    const mainTxt = isDark ? "#f8fafc" : "#0f172a";
    const accentTxt = state.theme === "cute" ? "#db2777" : isDark ? "#38bdf8" : "#0284c7";
    const subTxt = isDark ? "#cbd5e1" : "#334155";

    ctx.strokeStyle = accentTxt;
    ctx.lineWidth = 4;
    ctx.strokeRect(22, 22, 856, 496);

    ctx.fillStyle = accentTxt;
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("BOWLING LOCKER  |  RESULT CARD", 48, 66);

    ctx.fillStyle = mainTxt;
    ctx.font = "bold 28px sans-serif";
    ctx.fillText(`${displayDate}   ${venueName}${laneText}`, 48, 114);

    ctx.fillStyle = isDark ? "rgba(15, 23, 42, 0.65)" : "rgba(255, 255, 255, 0.85)";
    ctx.fillRect(48, 140, 250, 125);
    ctx.fillRect(325, 140, 250, 125);
    ctx.fillRect(602, 140, 250, 125);

    ctx.fillStyle = subTxt;
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("AVERAGE", 72, 174);
    ctx.fillText("HIGH GAME", 349, 174);
    ctx.fillText("TOTAL / GAMES", 626, 174);

    ctx.fillStyle = accentTxt;
    ctx.font = "bold 46px sans-serif";
    ctx.fillText(String(avgVal), 72, 236);
    ctx.fillStyle = mainTxt;
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(String(highVal), 349, 236);
    ctx.fillText(`${totalPin} (${scores.length}G)`, 626, 234);

    ctx.fillStyle = subTxt;
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(`SCORES: ${scores.length ? scores.join(" / ") : "記録なし"}`, 48, 315);
    ctx.fillText(`BALLS: ${usedNames.length ? usedNames.join(" , ") : "未選択"}`, 48, 355);

    if (shareComment.trim()) {
      ctx.fillStyle = mainTxt;
      ctx.font = "22px sans-serif";
      ctx.fillText(`MEMO: ${shareComment.trim().slice(0, 44)}`, 48, 410);
    }

    ctx.fillStyle = subTxt;
    ctx.font = "16px sans-serif";
    ctx.fillText(`Target AVG: ${state.targetAverage}`, 48, 488);

    setShareImageDataUrl(canvas.toDataURL("image/png"));
  };

  const handleScoreImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiBusy(true);
    setAiMessage("スコア写真を解析中（スコア・日付・使用レーン抽出）...");
    try {
      const { base64, mimeType } = await compressImageToDataUrl(file, 1100, 0.8);
      const json = await postAiApi({
        mode: "score_image",
        imageBase64: base64,
        mimeType,
      });

      const d = json.data || {};
      const extractedGames = Array.isArray(d.games) ? d.games : [];

      let parsedDate = "";
      if (typeof d.date === "string" && d.date.trim()) {
        const rawDate = d.date.trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
          parsedDate = rawDate;
        } else {
          const m = rawDate.match(/^(\d{1,2})[/-](\d{1,2})$/);
          if (m) {
            const yearPrefix = (recDate || getTodayStr()).slice(0, 4);
            parsedDate = `${yearPrefix}-${String(m[1]).padStart(2, "0")}-${String(m[2]).padStart(2, "0")}`;
          }
        }
      }
      const parsedLane = d.lane ? String(d.lane).trim() : "";

      if (parsedDate) {
        setRecDate(parsedDate);
        setStatsSelectedDate(parsedDate);
      }
      if (d.venueHint) {
        setRecVenue(d.venueHint);
      }
      if (parsedLane) {
        setRecLane(parsedLane);
      }

      const detectedMetaParts = [
        parsedDate ? `日付: ${parsedDate}` : "",
        parsedLane ? `レーン: ${parsedLane}` : "",
        d.venueHint ? `会場: ${d.venueHint}` : "",
      ].filter(Boolean);
      const metaSummary = detectedMetaParts.length ? ` / ${detectedMetaParts.join("・")}` : "";

      if (extractedGames.length > 0) {
        const fallbackBalls = gamesList[activeGameIdx]?.usedBallIds || [];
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
            usedBallIds: [...fallbackBalls],
            frames: parsedFrames,
            standingPins: parsedPins,
          };
        });
        setGamesList(nextSlots);
        setActiveGameIdx(0);
        setAiMessage(`読取完了（${nextSlots.length}G分${metaSummary}）：スコア・日付・レーンへ反映しました。`);
      } else if (Array.isArray(d.scores) && d.scores.length > 0) {
        setGamesList(
          d.scores.map((sc) => ({
            ...createEmptyGameSlot(),
            mode: "total",
            totalScore: String(sc),
          }))
        );
        setActiveGameIdx(0);
        setAiMessage(`スコア読取完了：${d.scores.join(" / ")}${metaSummary}`);
      } else {
        setAiMessage(`スコアを読み取れませんでした${metaSummary}。直接入力してください。`);
      }
    } catch (err) {
      setAiMessage(`読取エラー: ${err.message}`);
    } finally {
      setAiBusy(false);
      e.target.value = "";
    }
  };

  const handleVenueConditionImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVenueAnalyzing(true);
    setAiMessage("レーンコンディション画像を圧縮・AI解析中...");
    try {
      const { dataUrl, base64, mimeType } = await compressImageToDataUrl(file, 960, 0.8);
      setVenueForm((prev) => ({ ...prev, oilImageUrl: dataUrl }));

      const json = await postAiApi({
        mode: "lane_condition",
        imageBase64: base64,
        mimeType,
        venueName: venueForm.name,
      });

      const an = json.analysis || {};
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

  const handleAnalyzeExistingVenue = async (venueId, file) => {
    if (!file) return;
    const target = state.venues.find((v) => v.id === venueId);
    setVenueAnalyzing(true);
    setAiMessage(`「${target?.name || "センター"}」のレーンコンディション画像を解析中...`);
    try {
      const { dataUrl, base64, mimeType } = await compressImageToDataUrl(file, 960, 0.8);
      const json = await postAiApi({
        mode: "lane_condition",
        imageBase64: base64,
        mimeType,
        venueName: target?.name || "",
      });

      const an = json.analysis || {};
      setState((prev) => ({
        ...prev,
        venues: prev.venues.map((v) =>
          v.id === venueId
            ? {
                ...v,
                oilImageUrl: dataUrl,
                oilAnalysis: an,
                oilMemo: `${an.patternName ? `【${an.patternName}】` : ""}${an.lengthFt ? `${an.lengthFt}ft ` : ""}${an.summary || ""}`,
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
    setRecLane(ses.lane || "");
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

      const trimmedVenue = recVenue.trim() || "センター未設定";
      const sessionObj = {
        id: editingSessionId || `ses_${Date.now()}`,
        date: recDate,
        type: recType === "tournament" ? "tournament" : "practice",
        venue: trimmedVenue,
        lane: recLane.trim(),
        scores: computedScores,
        totalGames: computedScores.length,
        usedBallIds: unionBallIds,
        gameBallIds,
        rawGames: validSlots.map((x) => x.slot),
        videoId: recVideoId || "",
        videoLabel: recVideoLabel || "",
        memo: recMemo.trim(),
      };

      const alreadyHasVenue =
        trimmedVenue === "センター未設定" || prev.venues.some((v) => v.name === trimmedVenue);
      const nextVenues = alreadyHasVenue
        ? prev.venues
        : [
            ...prev.venues,
            {
              id: `v_auto_${Date.now()}`,
              name: trimmedVenue,
              prefecture: "",
              lanes: "",
              douboxUrl: DOUBOX_VENUES_URL,
              oilMemo: "",
              oilImageUrl: "",
              oilAnalysis: null,
            },
          ];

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
        venues: nextVenues,
        sessions: nextSessions,
        balls: nextBalls,
      };
    });

    setStatsSelectedDate(recDate);
    setShareTargetDate(recDate);
    setEditingSessionId(null);
    setGamesList([createEmptyGameSlot()]);
    setActiveGameIdx(0);
    setRecLane("");
    setRecVideoId("");
    setRecVideoLabel("");
    setRecMemo("");
    setShowRecordForm(false);
  };

  const handleMaintenanceAction = (ballId, maintKey, actionLabel, resetCounter = true) => {
    const targetBall = state.balls.find((b) => b.id === ballId);
    if (!targetBall) return;
    const today = getTodayStr();
    const logId = `m_${Date.now()}`;

    setLastMaintUndo({
      ballId,
      ballName: targetBall.name,
      maintKey,
      actionLabel,
      prevGamesSinceMaint: Number(targetBall.gamesSinceMaint || 0),
      prevLastMaintType: targetBall.lastMaintType || "新規登録",
      prevMaintDate: targetBall.maintDates?.[maintKey] || "",
      logId,
    });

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
          id: logId,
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

  const handleUndoMaintenanceAction = () => {
    if (!lastMaintUndo) return;
    const {
      ballId,
      maintKey,
      prevGamesSinceMaint,
      prevLastMaintType,
      prevMaintDate,
      logId,
    } = lastMaintUndo;

    setState((prev) => ({
      ...prev,
      balls: prev.balls.map((b) => {
        if (b.id !== ballId) return b;
        const nextDates = { ...(b.maintDates || {}) };
        if (prevMaintDate) {
          nextDates[maintKey] = prevMaintDate;
        } else {
          delete nextDates[maintKey];
        }
        return {
          ...b,
          gamesSinceMaint: prevGamesSinceMaint,
          lastMaintType: prevLastMaintType,
          maintDates: nextDates,
        };
      }),
      maintLogs: prev.maintLogs.filter((l) => l.id !== logId),
    }));
    setLastMaintUndo(null);
  };

  const handleAddSurfaceHistory = (ballId) => {
    if (!newSurfaceVal.trim()) return;
    const target = state.balls.find((b) => b.id === ballId);
    if (!target) return;
    const entry = {
      id: `surf_${Date.now()}`,
      date: newSurfaceDate || getTodayStr(),
      fromSurface: target.surface || "箱出し",
      toSurface: newSurfaceVal.trim(),
      memo: newSurfaceMemo.trim(),
    };
    setState((prev) => ({
      ...prev,
      balls: prev.balls.map((b) =>
        b.id === ballId
          ? {
              ...b,
              surface: entry.toSurface,
              surfaceHistory: [entry, ...(b.surfaceHistory || [])],
            }
          : b
      ),
    }));
    setNewSurfaceVal("");
    setNewSurfaceMemo("");
  };

  const handleChangeRegisteredBallWeight = (ballId, newWeight) => {
    setState((prev) => ({
      ...prev,
      balls: prev.balls.map((b) => {
        if (b.id !== ballId) return b;
        const catItem = findCatalogEntry(b, prev.catalog);
        const sourceBall = catItem
          ? {
              ...b,
              ...catItem,
              weightSpecs: catItem.weightSpecs || b.weightSpecs,
              rg: catItem.rg ?? b.rg,
              diff: catItem.diff ?? b.diff,
              mbDiff: catItem.mbDiff ?? b.mbDiff,
              coreStrength: catItem.coreStrength ?? b.coreStrength,
              backendCut: catItem.backendCut ?? b.backendCut,
            }
          : b;
        const wSpecs = getSpecsForWeight(sourceBall, newWeight);
        return {
          ...b,
          weight: newWeight,
          weightSpecs: sourceBall.weightSpecs,
          rg: wSpecs.rg,
          diff: wSpecs.diff,
          mbDiff: wSpecs.mbDiff,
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
      const json = await postAiApi({
        mode: "official_url",
        url: trimmed,
      });

      const b = json.ball || {};
      const inferred = inferMakerAndDistributor(b.name, b.enName, b.maker);
      const newCatItem = {
        id: `cat_url_${Date.now()}`,
        name: b.name || "公式取込ボール",
        enName: b.enName || "",
        maker: b.maker || inferred.maker,
        distributor: inferred.distributor,
        releaseYm: "公式取込",
        type: b.type || "対称",
        coverCategory: b.coverCategory || "ハイブリッド",
        coverName: b.coverName || "",
        coreName: b.coreName || "",
        surface: "箱出し",
        rg: Number(b.rg) || 2.5,
        diff: Number(b.diff) || 0.045,
        mbDiff: Number(b.mbDiff) || 0,
        weightSpecs: b.weightSpecs,
        coreStrength: b.type === "非対称" ? 8.2 : b.type === "スペア" ? 1.8 : 6.5,
        backendCut: b.coverCategory === "パール" ? 8.0 : b.coverCategory === "ソリッド" ? 6.2 : 7.2,
        imageUrl: b.imageUrl || "",
        imageUrls: Array.isArray(b.imageUrls) ? b.imageUrls : b.imageUrl ? [b.imageUrl] : [],
        sourceUrl: b.sourceUrl || trimmed,
      };

      setState((prev) => {
        const filtered = prev.catalog.filter((c) => c.name !== newCatItem.name);
        return { ...prev, catalog: [newCatItem, ...filtered] };
      });
      setOfficialPageUrl("");
      setPickingBall(newCatItem);
      setPickWeight("15P");
      setPickSurface("箱出し");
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
      surface: "箱出し",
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
    setPickSurface("箱出し");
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
    setState((prev) => {
      const catItem = findCatalogEntry(pickingBall, prev.catalog) || pickingBall;
      const mergedSource = {
        ...pickingBall,
        ...catItem,
        weightSpecs: catItem.weightSpecs || pickingBall.weightSpecs,
      };
      const inferred = inferMakerAndDistributor(
        mergedSource.name,
        mergedSource.enName,
        mergedSource.maker
      );
      const wSpecs = getSpecsForWeight(mergedSource, pickWeight);
      const chosenImg = pickImageUrl || mergedSource.imageUrl || "";
      const newBallId = `b_${Date.now()}`;
      const nextBag =
        prev.bagBallIds.length < 10 ? [...prev.bagBallIds, newBallId] : prev.bagBallIds;

      const nextBalls = [
        ...prev.balls,
        {
          id: newBallId,
          slot: prev.balls.length + 1,
          catalogId: mergedSource.id || "",
          name: mergedSource.name,
          enName: mergedSource.enName || "",
          maker: mergedSource.maker || inferred.maker,
          distributor: mergedSource.distributor || inferred.distributor,
          weight: pickWeight,
          coreType: mergedSource.type || mergedSource.coreType || "対称",
          coverCategory: mergedSource.coverCategory || "ハイブリッド",
          coverName: mergedSource.coverName || "",
          coreName: mergedSource.coreName || "",
          surface: pickSurface.trim() || "箱出し",
          rg: wSpecs.rg,
          diff: wSpecs.diff,
          mbDiff: wSpecs.mbDiff ?? mergedSource.mbDiff ?? 0,
          weightSpecs: mergedSource.weightSpecs,
          officialUrl: mergedSource.officialUrl || mergedSource.sourceUrl || "",
          sourceUrl: mergedSource.sourceUrl || mergedSource.officialUrl || "",
          isSpare:
            mergedSource.type === "スペア" ||
            mergedSource.isSpare ||
            mergedSource.coverCategory === "ポリ",
          isSub: pickIsSub,
          gamesSinceMaint: 0,
          totalGames: 0,
          lastMaintType: "新規登録",
          maintDates: {},
          surfaceHistory: [],
          coreStrength: wSpecs.coreStrength,
          backendCut: wSpecs.backendCut,
          imageUrl: chosenImg,
          imageUrls: Array.from(
            new Set([...(mergedSource.imageUrls || []), chosenImg].filter(Boolean))
          ),
        },
      ];
      const nextBagNames = nextBag
        .map((id) => nextBalls.find((b) => b.id === id)?.name || "")
        .filter(Boolean);
      return {
        ...prev,
        balls: nextBalls,
        bagBallIds: nextBag,
        dailyAdjustDraft: {
          ...(prev.dailyAdjustDraft || DEFAULT_STATE.dailyAdjustDraft),
          balls: normalizeTenBallSlots(nextBagNames),
        },
      };
    });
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
      const fixedBalls = fixBallMakersAndSpecs(parsed.balls || [], cat);
      const mergedVenues = filterDeletedVenues(mergeVenuesWithDefaults(parsed.venues || []));
      const next = applyDailyResetIfNeeded({
        ...DEFAULT_STATE,
        ...parsed,
        theme: THEMES[parsed.theme] ? parsed.theme : "night",
        bgmConfig: { ...DEFAULT_STATE.bgmConfig, ...(parsed.bgmConfig || {}) },
        aiConfig: {
          provider: parsed.aiConfig?.provider === "chatgpt" ? "chatgpt" : "gemini",
          userApiKey: parsed.aiConfig?.userApiKey || readSavedApiKey(parsed.aiConfig?.provider === "chatgpt" ? "chatgpt" : "gemini"),
        },
        catalog: cat,
        balls: fixedBalls,
        venues: mergedVenues,
        bagBallIds: Array.isArray(parsed.bagBallIds)
          ? parsed.bagBallIds.filter((id) => fixedBalls.some((b) => b.id === id)).slice(0, 10)
          : [],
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

  const detailUrl = selectedDetailBall?.officialUrl || selectedDetailBall?.sourceUrl || "";
  const selectedFilterBallObj = state.balls.find((b) => b.id === statsBallFilterId) || null;
  const adjustTenBalls = normalizeTenBallSlots(draft.balls);

  return (
    <div style={styles.appShell}>
      {bundledBgmUrl && (
        <audio
          ref={bgmAudioRef}
          src={bundledBgmUrl}
          onEnded={() => {
            if (!bgmCfg.loop) setBgmPlaying(false);
          }}
        />
      )}

      <div style={styles.container}>
        <header style={styles.topHeader}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            <span style={{ fontSize: 19, fontWeight: 800, whiteSpace: "nowrap" }}>{currentTabTitle}</span>
            <span
              style={{
                fontSize: 10,
                color: ui.accent,
                border: `1px solid ${ui.cardBorder}`,
                padding: "2px 7px",
                borderRadius: 999,
                whiteSpace: "nowrap",
              }}
            >
              BOWLING LOCKER
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAdminDrawer(true)}
            style={{
              background: ui.cardBg,
              border: `1px solid ${ui.modalBorder}`,
              color: ui.text,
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
                <strong style={{ fontSize: 15 }}>◎ 目標アベレージ＆ボール別分析</strong>
                <button
                  type="button"
                  onClick={() => setShowTargetPicker(true)}
                  style={{ background: "transparent", border: "none", color: ui.accent, fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                >
                  スクロール選択 ›
                </button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div onClick={() => setShowTargetPicker(true)} style={{ ...styles.innerBox, textAlign: "center", cursor: "pointer" }}>
                  <div style={{ fontSize: 11, color: ui.textMuted }}>目標</div>
                  <div style={{ fontSize: 28, fontWeight: 800 }}>{state.targetAverage}</div>
                </div>
                <div style={{ ...styles.innerBox, textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: ui.textMuted }}>
                    {selectedFilterBallObj
                      ? `${selectedFilterBallObj.name} アベ`
                      : statsScope === "tournament"
                      ? "競技会アベ"
                      : statsScope === "practice"
                      ? "練習アベ"
                      : "合算アベ"}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: ui.accent }}>
                    {scopedStats.avg !== null ? scopedStats.avg.toFixed(1) : "-"}
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: ui.textSub, marginTop: 8 }}>
                {scopedStats.avg === null
                  ? "ゲームを記録すると、目標との差が表示されます。"
                  : scopedStats.diffToTarget >= 0
                  ? `目標達成中（+${scopedStats.diffToTarget.toFixed(1)}ピン） / ${scopedStats.totalGames}G（HIGH ${scopedStats.high}）`
                  : `目標まであと ${Math.abs(scopedStats.diffToTarget).toFixed(1)}ピン / ${scopedStats.totalGames}G（HIGH ${scopedStats.high}）`}
              </div>

              {ballAnalyticsList.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 11, color: ui.textMuted, marginBottom: 4 }}>
                    🎳 使用ボール別アベレージ切替（タップでグラフ＆アベ絞込）：
                  </div>
                  <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4 }}>
                    <button
                      type="button"
                      onClick={() => setStatsBallFilterId("ALL")}
                      style={{ ...styles.pillBtn(statsBallFilterId === "ALL"), whiteSpace: "nowrap" }}
                    >
                      全ボール合算
                    </button>
                    {ballAnalyticsList.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setStatsBallFilterId(b.id)}
                        style={{ ...styles.pillBtn(statsBallFilterId === b.id), whiteSpace: "nowrap" }}
                      >
                        {b.name}: {b.avgScore} ({b.scoredGames}G)
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ marginTop: 10 }}>
                <ScoreTrendChart
                  points={scopedStats.chronologicalPoints}
                  targetAvg={state.targetAverage}
                  title={selectedFilterBallObj ? `${selectedFilterBallObj.name} スコア推移` : "スコア推移"}
                  ui={ui}
                  styles={styles}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 6, marginTop: 8 }}>
                <div style={{ ...styles.innerBox, padding: 6, textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: ui.textMuted }}>残ピン記録</div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: ui.accent }}>{scopedStats.spareAttempts}F</div>
                </div>
                <div style={{ ...styles.innerBox, padding: 6, textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: ui.textMuted }}>10ピン残</div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#d97706" }}>{scopedStats.tenPinRate}</div>
                </div>
                <div style={{ ...styles.innerBox, padding: 6, textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: ui.textMuted }}>7ピン残</div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#059669" }}>{scopedStats.sevenPinRate}</div>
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
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <button
          type="button"
          onClick={() => {
            setEditingSessionId(null);
            setScorePopupOpen(true);
          }}
          style={{
            padding: "10px 16px",
            borderRadius: 12,
            border: "none",
            background: "linear-gradient(135deg, #0284c7, #2563eb)",
            color: "#ffffff",
            fontSize: 13,
            fontWeight: 800,
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
          }}
        >
          ＋ スコア記録を追加
        </button>
      </div>
      {scorePopupOpen && (
      <div
        data-modal="score-form-popup"
        onClick={(e) => {
          if (e.target === e.currentTarget) setScorePopupOpen(false);
        }}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          background: "rgba(15, 23, 42, 0.72)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 12,
          overflowY: "auto",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 720,
            maxHeight: "90vh",
            overflowY: "auto",
            background: ui.surface || "#ffffff",
            color: ui.text || "#0f172a",
            borderRadius: 16,
            padding: 12,
            boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <strong style={{ fontSize: 14 }}>スコア記録</strong>
            <button
              type="button"
              onClick={() => setScorePopupOpen(false)}
              style={{
                padding: "4px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                background: "#f1f5f9",
                color: "#0f172a",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              閉じる ✕
            </button>
          </div>
          <div
                    style={{
                      ...styles.innerBox,
                      display: "flex",
                      gap: 8,
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <label
                      style={{
                        ...styles.primaryGlowBtnSmall,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      📷 {aiBusy ? "読取中..." : "カメラ撮影して読取（日付・レーン自動入力）"}
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        disabled={aiBusy}
                        onChange={handleScoreImageUpload}
                        style={{ display: "none" }}
                      />
                    </label>
                    <label style={{ ...styles.pillBtn(false), cursor: "pointer" }}>
                      🖼 写真から読取
                      <input
                        type="file"
                        accept="image/*"
                        disabled={aiBusy}
                        onChange={handleScoreImageUpload}
                        style={{ display: "none" }}
                      />
                    </label>
                  </div>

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
                    <div style={{ width: 130 }}>
                      <ClearableInput
                        value={recLane}
                        placeholder="使用レーン (11-12L)"
                        onChange={(e) => setRecLane(e.target.value)}
                        style={styles.input}
                        ui={ui}
                      />
                    </div>
                  </div>

                  <VenueComboInput
                    value={recVenue}
                    onChange={setRecVenue}
                    venues={state.venues}
                    placeholder="センター名（一覧から選択 or 自由入力）"
                    ui={ui}
                    styles={styles}
                  />

                  {aiMessage && <div style={{ fontSize: 12, color: ui.accent }}>{aiMessage}</div>}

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
                        <div style={{ fontSize: 12, color: ui.textMuted, marginBottom: 4 }}>{activeGameIdx + 1}G目 合計スコア</div>
                        <ClearableInput
                          type="number"
                          value={currentGame.totalScore}
                          placeholder="例: 215"
                          onChange={(e) => updateActiveGame((g) => ({ ...g, totalScore: e.target.value }))}
                          style={{ ...styles.input, fontSize: 20, fontWeight: 800, textAlign: "center" }}
                          ui={ui}
                        />
                      </div>
                    )}

                    {currentGame.mode === "frames" && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 6 }}>
                        {currentGame.frames.map((fr, fIdx) => (
                          <div key={fIdx} style={{ ...styles.innerBox, padding: 6 }}>
                            <div style={{ fontSize: 10, color: ui.textMuted, textAlign: "center", marginBottom: 3 }}>{fIdx + 1}F スコア</div>
                            <ClearableInput
                              type="number"
                              value={fr.fScore}
                              placeholder="スコア"
                              onChange={(e) => {
                                const copy = [...currentGame.frames];
                                copy[fIdx] = { ...copy[fIdx], fScore: e.target.value };
                                updateActiveGame((g) => ({ ...g, frames: copy }));
                              }}
                              style={{ ...styles.input, padding: "5px", fontSize: 13, fontWeight: 700, textAlign: "center" }}
                              ui={ui}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {currentGame.mode === "pins" && (
                      <div style={styles.innerBox}>
                        <div style={{ fontSize: 11, color: ui.textMuted, marginBottom: 6 }}>
                          {activeGameIdx + 1}G目 残りピン（写真に表記がなければ空欄のままでOK・タップで残ピン切替）
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 6 }}>
                          {(currentGame.standingPins || Array.from({ length: 10 }, () => [])).map((stArr, fIdx) => (
                            <div key={fIdx} style={{ background: ui.cardBg, border: `1px solid ${ui.innerBorder}`, borderRadius: 8, padding: 6 }}>
                              <div style={{ fontSize: 10, color: ui.textMuted, textAlign: "center", marginBottom: 4 }}>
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
                                        border: isStanding ? "1px solid #f59e0b" : `1px solid ${ui.innerBorder}`,
                                        background: isStanding ? "rgba(245,158,11,0.22)" : ui.innerBg,
                                        color: isStanding ? "#d97706" : ui.textMuted,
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
                      <strong style={{ fontSize: 12, color: ui.accent }}>🎬 投球動画（自動圧縮保存・振り返り対応）</strong>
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
                      <div style={{ fontSize: 11, color: "#d97706", marginTop: 4 }}>圧縮中... {videoCompressPct}%</div>
                    )}
                    {recVideoId && (
                      <div style={{ marginTop: 6 }}>
                        <VideoPlayerBox
                          videoId={recVideoId}
                          label={recVideoLabel || "登録予定の動画"}
                          compact
                          ui={ui}
                          styles={styles}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: 12, color: ui.textSub, fontWeight: 700, marginBottom: 6 }}>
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
                              border: active ? `1.5px solid ${ui.accent}` : `1px solid ${ui.inputBorder}`,
                              background: active ? ui.accentSoft : ui.innerBg,
                              color: ui.text,
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            <BallAvatar imageUrl={pickBallImg(ball, ballManifestItems) || ball.imageUrl} label={ball.weight} size={20} ui={ui} />
                            <span>{ball.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <ClearableInput
                    value={recMemo}
                    placeholder="メモ"
                    onChange={(e) => setRecMemo(e.target.value)}
                    style={styles.input}
                    ui={ui}
                  />

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => {
                setShowRecordForm(false);
                setEditingSessionId(null);
                setScorePopupOpen(false);
              }}
                      style={{ ...styles.pillBtn(false), borderRadius: 12 }}
                    >
                      閉じる
                    </button>
                    <button type="submit" style={styles.primaryGlowBtn}>
                      {editingSessionId ? "変更を保存する ✓" : "保存する ✓"}
                    </button>
                  </div>
        </div>
      </div>
    )}

              {!showRecordForm ? (
                <button
                  type="button"
                  onClick={() => { setScorePopupOpen(true); setEditingSessionId(null);
                    setRecType(statsScope === "tournament" ? "tournament" : "practice");
                    setShowRecordForm(true);
                  }}
                  style={styles.primaryGlowBtn}
                >
                  ゲームを記録する
                </button>
              ) : (
                <form onSubmit={handleSaveSession} style={{ display: "grid", gap: 10 }}>
                  {scorePopupOpen && (
      <div
        data-modal="score-form-popup"
        onClick={(e) => {
          if (e.target === e.currentTarget) setScorePopupOpen(false);
        }}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          background: "rgba(15, 23, 42, 0.72)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 12,
          overflowY: "auto",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 720,
            maxHeight: "90vh",
            overflowY: "auto",
            background: ui.surface || "#ffffff",
            color: ui.text || "#0f172a",
            borderRadius: 16,
            padding: 12,
            boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <strong style={{ fontSize: 14 }}>スコア記録</strong>
            <button
              type="button"
              onClick={() => setScorePopupOpen(false)}
              style={{
                padding: "4px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                background: "#f1f5f9",
                color: "#0f172a",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              閉じる ✕
            </button>
          </div>
          <div
                    style={{
                      ...styles.innerBox,
                      display: "flex",
                      gap: 8,
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <label
                      style={{
                        ...styles.primaryGlowBtnSmall,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      📷 {aiBusy ? "読取中..." : "カメラ撮影して読取（日付・レーン自動入力）"}
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        disabled={aiBusy}
                        onChange={handleScoreImageUpload}
                        style={{ display: "none" }}
                      />
                    </label>
                    <label style={{ ...styles.pillBtn(false), cursor: "pointer" }}>
                      🖼 写真から読取
                      <input
                        type="file"
                        accept="image/*"
                        disabled={aiBusy}
                        onChange={handleScoreImageUpload}
                        style={{ display: "none" }}
                      />
                    </label>
                  </div>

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
                    <div style={{ width: 130 }}>
                      <ClearableInput
                        value={recLane}
                        placeholder="使用レーン (11-12L)"
                        onChange={(e) => setRecLane(e.target.value)}
                        style={styles.input}
                        ui={ui}
                      />
                    </div>
                  </div>

                  <VenueComboInput
                    value={recVenue}
                    onChange={setRecVenue}
                    venues={state.venues}
                    placeholder="センター名（一覧から選択 or 自由入力）"
                    ui={ui}
                    styles={styles}
                  />

                  {aiMessage && <div style={{ fontSize: 12, color: ui.accent }}>{aiMessage}</div>}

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
                        <div style={{ fontSize: 12, color: ui.textMuted, marginBottom: 4 }}>{activeGameIdx + 1}G目 合計スコア</div>
                        <ClearableInput
                          type="number"
                          value={currentGame.totalScore}
                          placeholder="例: 215"
                          onChange={(e) => updateActiveGame((g) => ({ ...g, totalScore: e.target.value }))}
                          style={{ ...styles.input, fontSize: 20, fontWeight: 800, textAlign: "center" }}
                          ui={ui}
                        />
                      </div>
                    )}

                    {currentGame.mode === "frames" && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 6 }}>
                        {currentGame.frames.map((fr, fIdx) => (
                          <div key={fIdx} style={{ ...styles.innerBox, padding: 6 }}>
                            <div style={{ fontSize: 10, color: ui.textMuted, textAlign: "center", marginBottom: 3 }}>{fIdx + 1}F スコア</div>
                            <ClearableInput
                              type="number"
                              value={fr.fScore}
                              placeholder="スコア"
                              onChange={(e) => {
                                const copy = [...currentGame.frames];
                                copy[fIdx] = { ...copy[fIdx], fScore: e.target.value };
                                updateActiveGame((g) => ({ ...g, frames: copy }));
                              }}
                              style={{ ...styles.input, padding: "5px", fontSize: 13, fontWeight: 700, textAlign: "center" }}
                              ui={ui}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {currentGame.mode === "pins" && (
                      <div style={styles.innerBox}>
                        <div style={{ fontSize: 11, color: ui.textMuted, marginBottom: 6 }}>
                          {activeGameIdx + 1}G目 残りピン（写真に表記がなければ空欄のままでOK・タップで残ピン切替）
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 6 }}>
                          {(currentGame.standingPins || Array.from({ length: 10 }, () => [])).map((stArr, fIdx) => (
                            <div key={fIdx} style={{ background: ui.cardBg, border: `1px solid ${ui.innerBorder}`, borderRadius: 8, padding: 6 }}>
                              <div style={{ fontSize: 10, color: ui.textMuted, textAlign: "center", marginBottom: 4 }}>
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
                                        border: isStanding ? "1px solid #f59e0b" : `1px solid ${ui.innerBorder}`,
                                        background: isStanding ? "rgba(245,158,11,0.22)" : ui.innerBg,
                                        color: isStanding ? "#d97706" : ui.textMuted,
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
                      <strong style={{ fontSize: 12, color: ui.accent }}>🎬 投球動画（自動圧縮保存・振り返り対応）</strong>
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
                      <div style={{ fontSize: 11, color: "#d97706", marginTop: 4 }}>圧縮中... {videoCompressPct}%</div>
                    )}
                    {recVideoId && (
                      <div style={{ marginTop: 6 }}>
                        <VideoPlayerBox
                          videoId={recVideoId}
                          label={recVideoLabel || "登録予定の動画"}
                          compact
                          ui={ui}
                          styles={styles}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: 12, color: ui.textSub, fontWeight: 700, marginBottom: 6 }}>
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
                              border: active ? `1.5px solid ${ui.accent}` : `1px solid ${ui.inputBorder}`,
                              background: active ? ui.accentSoft : ui.innerBg,
                              color: ui.text,
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            <BallAvatar imageUrl={pickBallImg(ball, ballManifestItems) || ball.imageUrl} label={ball.weight} size={20} ui={ui} />
                            <span>{ball.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <ClearableInput
                    value={recMemo}
                    placeholder="メモ"
                    onChange={(e) => setRecMemo(e.target.value)}
                    style={styles.input}
                    ui={ui}
                  />

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => {
                setShowRecordForm(false);
                setEditingSessionId(null);
                setScorePopupOpen(false);
              }}
                      style={{ ...styles.pillBtn(false), borderRadius: 12 }}
                    >
                      閉じる
                    </button>
                    <button type="submit" style={styles.primaryGlowBtn}>
                      {editingSessionId ? "変更を保存する ✓" : "保存する ✓"}
                    </button>
                  </div>
        </div>
      </div>
    )}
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
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: compareVideoId ? "1fr 1fr" : "1fr", gap: 8 }}>
                  <VideoPlayerBox
                    videoId={recordedVideos[0].id}
                    label={recordedVideos[0].label}
                    compact={Boolean(compareVideoId)}
                    ui={ui}
                    styles={styles}
                  />
                  {compareVideoId && (
                    <VideoPlayerBox
                      videoId={compareVideoId}
                      label={recordedVideos.find((x) => x.id === compareVideoId)?.label || "比較動画"}
                      compact
                      ui={ui}
                      styles={styles}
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
                      <option key={y} value={y}>
                        {y}年
                      </option>
                    ))}
                  </select>
                  <select
                    value={statsCalMonth}
                    onChange={(e) => setStatsCalMonth(Number(e.target.value))}
                    style={{ ...styles.input, width: "auto", padding: "4px 8px" }}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        {m}月
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 3, textAlign: "center", fontSize: 11, color: ui.textMuted, marginBottom: 4 }}>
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
                        border: isSel ? `1.5px solid ${ui.accent}` : `1px solid ${ui.innerBorder}`,
                        background: isSel ? ui.accentSoft : ui.innerBg,
                        color: ui.text,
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
                      <span style={{ fontSize: 10, fontWeight: 800, color: dayStat ? ui.accent : ui.textMuted, lineHeight: 1.1 }}>
                        {dayStat ? dayStat.avg : "-"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ ...styles.innerBox, marginTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <strong style={{ fontSize: 13, color: ui.accent }}>
                    🎳 {statsSelectedDate} のゲーム記録
                    {dailyAvgMap[statsSelectedDate] ? `（AVG ${dailyAvgMap[statsSelectedDate].avg}）` : ""}
                  </strong>
                  <button
                    type="button"
                    onClick={() => { setScorePopupOpen(true); setEditingSessionId(null);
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
                  <div style={{ fontSize: 11, color: ui.textMuted }}>この日のスコア記録はありません。</div>
                ) : (
                  <div style={{ display: "grid", gap: 6 }}>
                    {selectedDateSessions.map((ses) => {
                      const sAvg = (ses.scores.reduce((a, b) => a + b, 0) / ses.scores.length).toFixed(1);
                      return (
                        <div key={ses.id} style={{ background: ui.cardBg, border: `1px solid ${ui.innerBorder}`, borderRadius: 10, padding: 8 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            <div style={{ fontSize: 12, fontWeight: 700 }}>
                              [{ses.type === "tournament" ? "競技会" : "練習"}] {ses.venue}
                              {ses.lane ? ` (${ses.lane})` : ""} ・ {ses.scores.length}G ・ AVG {sAvg}
                            </div>
                            <div style={{ display: "flex", gap: 4 }}>
                              <button
                                type="button"
                                onClick={() => startEditSession(ses)}
                                style={{ ...styles.pillBtn(true), padding: "4px 9px", fontSize: 11 }}
                              >
                                再編集
                              </button>
                              <button type="button" onClick={() => deleteSession(ses.id)} style={styles.dangerBtnSmall}>
                                削除
                              </button>
                            </div>
                          </div>
                          <div style={{ fontSize: 11, color: ui.textSub, marginTop: 4 }}>スコア: {ses.scores.join(" / ")}</div>
                          {ses.videoId && (
                            <div style={{ marginTop: 6 }}>
                              <VideoPlayerBox
                                videoId={ses.videoId}
                                label={ses.videoLabel || "当日の投球動画"}
                                compact
                                ui={ui}
                                styles={styles}
                              />
                            </div>
                          )}
                          {ses.memo && <div style={{ fontSize: 11, color: ui.textMuted, marginTop: 4 }}>メモ: {ses.memo}</div>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {adjustMoveSummary.length > 0 && (
                <div style={{ ...styles.innerBox, marginTop: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#059669", marginBottom: 4 }}>
                    🧭 レーン変化の移動履歴サマリー
                  </div>
                  <div style={{ fontSize: 11, color: ui.textSub, lineHeight: 1.5 }}>
                    {adjustMoveSummary.join("  ⇒  ")}
                  </div>
                </div>
              )}

              <div style={{ ...styles.innerBox, marginTop: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                  <strong style={{ fontSize: 13, color: ui.accent }}>📐 {statsSelectedDate} のアジャストシート</strong>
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
                  <div style={{ fontSize: 11, color: ui.textMuted }}>この日のアジャストシートはありません。</div>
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
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, marginBottom: 8, background: ui.innerBg, padding: 4, borderRadius: 10 }}>
                <button type="button" onClick={() => setListMode("folder")} style={styles.segmentBtn(listMode === "folder")}>
                  まとめて見る
                </button>
                <button type="button" onClick={() => setListMode("flat")} style={styles.segmentBtn(listMode === "flat")}>
                  ずらっと並べる
                </button>
              </div>
              {scopedStats.filtered.length === 0 ? (
                <div style={{ fontSize: 12, color: ui.textMuted }}>まだ記録がありません。</div>
              ) : listMode === "folder" ? (
                <div style={{ display: "grid", gap: 8 }}>
                  {scopedStats.filtered.map((ses) => {
                    const sAvg = (ses.scores.reduce((a, b) => a + b, 0) / ses.scores.length).toFixed(1);
                    return (
                      <div key={ses.id} style={styles.innerBox}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>
                            📁 [{ses.type === "tournament" ? "競技会" : "練習"}] {ses.date} {ses.venue}
                            {ses.lane ? ` (${ses.lane})` : ""} ・ {ses.scores.length}G ・ AVG {sAvg} {ses.videoId ? "🎬" : ""}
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
                        <div style={{ fontSize: 11, color: ui.textMuted, marginTop: 4 }}>スコア: {ses.scores.join(" / ")}</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ display: "grid", gap: 6 }}>
                  {scopedStats.filtered.flatMap((ses) =>
                    ses.scores.map((sc, idx) => (
                      <div key={`${ses.id}_${idx}`} style={{ ...styles.innerBox, display: "flex", justifyContent: "space-between", padding: "8px 10px" }}>
                        <span style={{ fontSize: 12 }}>
                          {ses.date} {ses.venue}
                          {ses.lane ? ` (${ses.lane})` : ""} ({idx + 1}G)
                        </span>
                        <strong style={{ fontSize: 15, color: ui.accent }}>{sc}</strong>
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
                {lastMaintUndo && (
                  <div
                    style={{
                      ...styles.card,
                      border: `1.5px solid ${ui.accent}`,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span style={{ fontSize: 12 }}>
                      「{lastMaintUndo.ballName}」の<strong>{lastMaintUndo.actionLabel}</strong>を記録しました
                    </span>
                    <button type="button" onClick={handleUndoMaintenanceAction} style={styles.primaryGlowBtnSmall}>
                      ↩ 取り消す
                    </button>
                  </div>
                )}

                {state.balls.length > 0 && (
                  <div style={styles.card}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                      <strong style={{ fontSize: 14 }}>🎒 本日の持ち込みラインナップ（{bagIds.length}/10球）</strong>
                      <button
                        type="button"
                        onClick={applyBagToAdjustDraft}
                        style={{ ...styles.pillBtn(true), padding: "4px 9px", fontSize: 11 }}
                      >
                        アジャスト①〜⑩へ反映
                      </button>
                    </div>
                    <div style={{ fontSize: 11, color: ui.textMuted, marginBottom: 6 }}>
                      タップした順に①〜⑩の番号が付き、アジャストシートのボール選択にそのまま並びます。
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {state.balls.map((b) => {
                        const slotIdx = bagIds.indexOf(b.id);
                        const inBag = slotIdx >= 0;
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => toggleBagBall(b.id)}
                            style={{
                              ...styles.pillBtn(inBag),
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              padding: "5px 9px",
                              fontSize: 11,
                            }}
                          >
                            {inBag && <strong style={{ color: ui.accent }}>{CIRCLED_NUMS[slotIdx]}</strong>}
                            <span>{b.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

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
                  <div style={{ fontSize: 11, color: ui.textMuted, marginBottom: 8 }}>
                    ※ ボールをタップすると詳細表示・表面番手履歴・公式URL登録ができます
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
                        const bUrl = b.officialUrl || b.sourceUrl || "";
                        const bagPos = bagIds.indexOf(b.id);

                        return (
                          <div
                            key={b.id}
                            onClick={() => {
                              setNewSurfaceVal("");
                              setNewSurfaceMemo("");
                              setSelectedDetailBallId(b.id);
                            }}
                            style={{ ...styles.innerBox, cursor: "pointer" }}
                          >
                            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                              <BallAvatar imageUrl={pickBallImg(b, ballManifestItems) || b.imageUrl} label={b.weight} size={50} ui={ui} />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4 }}>
                                  <div>
                                    {bagPos >= 0 && (
                                      <span style={{ color: ui.accent, fontWeight: 800, marginRight: 4 }}>{CIRCLED_NUMS[bagPos]}</span>
                                    )}
                                    <strong style={{ fontSize: 14 }}>{b.name}</strong>
                                    <span style={{ fontSize: 11, color: ui.textMuted, marginLeft: 6 }}>{b.maker}</span>
                                  </div>
                                  <div style={{ display: "flex", alignItems: "center", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                                    <select
                                      value={b.weight || "15P"}
                                      onChange={(e) => handleChangeRegisteredBallWeight(b.id, e.target.value)}
                                      style={{ ...styles.input, width: "auto", padding: "2px 6px", fontSize: 11 }}
                                    >
                                      {["12P", "13P", "14P", "15P", "16P"].map((w) => (
                                        <option key={w} value={w}>
                                          {w}
                                        </option>
                                      ))}
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setState((prev) => ({
                                          ...prev,
                                          balls: prev.balls.filter((x) => x.id !== b.id),
                                          bagBallIds: (prev.bagBallIds || []).filter((id) => id !== b.id),
                                        }))
                                      }
                                      style={{ background: "transparent", border: "none", color: ui.textMuted, fontSize: 11, cursor: "pointer" }}
                                    >
                                      削除
                                    </button>
                                  </div>
                                </div>

                                <div style={{ fontSize: 11, color: ui.textMuted, marginTop: 2 }}>
                                  {b.weight}カタログ値: RG {b.rg} / Diff {b.diff} / {b.surface || "箱出し"}{" "}
                                  <span style={{ color: ui.accent }}>› 詳細・番手履歴</span>
                                  {bUrl && (
                                    <a
                                      href={bUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      style={{ marginLeft: 8, color: ui.accent, fontWeight: 700, textDecoration: "underline" }}
                                    >
                                      公式URL ↗
                                    </a>
                                  )}
                                </div>

                                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginTop: 4 }}>
                                  <span style={{ fontSize: 10, padding: "1px 6px", borderRadius: 5, background: badge.bg, color: badge.text, border: `1px solid ${badge.border}` }}>
                                    {b.coverCategory}
                                  </span>
                                  <span style={{ fontSize: 12, color: ui.accent, fontWeight: 700 }}>
                                    累計 {cumGames}G（AVG {info.avgScore || "-"} / 現周期 {sinceG}G）
                                  </span>
                                </div>

                                <div style={{ fontSize: 11, color: "#059669", marginTop: 3 }}>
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
                                        border: b.imageUrl === u ? `1px solid ${ui.accent}` : `1px solid ${ui.inputBorder}`,
                                        background: b.imageUrl === u ? ui.accentSoft : ui.inputBg,
                                        color: b.imageUrl === u ? ui.accent : ui.textSub,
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
                                  <div style={{ fontSize: 11, color: ui.textMuted, marginTop: 6 }}>スペア：拭き取りのみ</div>
                                ) : (
                                  <div style={{ fontSize: 11, color: ui.textSub, marginTop: 6, lineHeight: 1.5 }}>
                                    手磨きまで: <strong style={{ color: remPolish === 0 ? "#d97706" : ui.accent }}>{remPolish}G</strong> /{" "}
                                    オイル抜きまで: <strong style={{ color: remOil === 0 ? "#d97706" : ui.accent }}>{remOil}G</strong> /{" "}
                                    リサーフェスまで: <strong style={{ color: remResurf === 0 ? "#ef4444" : ui.accent }}>{remResurf}G</strong>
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
                                        border: mBtn.date ? `1px solid ${ui.accent}` : `1px solid ${ui.inputBorder}`,
                                        background: mBtn.date ? ui.accentSoft : ui.inputBg,
                                        color: ui.text,
                                        cursor: "pointer",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        gap: 2,
                                      }}
                                    >
                                      <span style={{ fontSize: 11, fontWeight: 700 }}>{mBtn.label}実施</span>
                                      <span style={{ fontSize: 10, fontWeight: 700, color: mBtn.date ? ui.accent : ui.textMuted }}>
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
                      backgroundColor: ui.innerBg,
                      backgroundImage: `linear-gradient(to right, ${ui.innerBorder} 1px, transparent 1px), linear-gradient(to bottom, ${ui.innerBorder} 1px, transparent 1px)`,
                      backgroundSize: "20% 25%",
                      border: `1px solid ${ui.inputBorder}`,
                      overflow: "hidden",
                    }}
                  >
                    {state.balls.map((b) => {
                      const { leftPct, bottomPct } = calcBall2DPercent(b);
                      return (
                        <div
                          key={b.id}
                          onClick={() => setSelectedDetailBallId(b.id)}
                          style={{
                            position: "absolute",
                            left: `${leftPct}%`,
                            bottom: `${bottomPct}%`,
                            transform: "translate(-50%, 50%)",
                            background: ui.cardBg,
                            border: `1px solid ${ui.accent}`,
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
                        style={styles.input}
                        ui={ui}
                      />
                      <ClearableInput
                        value={s.slide}
                        placeholder="スライド"
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            shoes: prev.shoes.map((item) => (item.id === s.id ? { ...item, slide: e.target.value } : item)),
                          }))
                        }
                        style={styles.input}
                        ui={ui}
                      />
                      <ClearableInput
                        value={s.heel}
                        placeholder="ヒール"
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            shoes: prev.shoes.map((item) => (item.id === s.id ? { ...item, heel: e.target.value } : item)),
                          }))
                        }
                        style={styles.input}
                        ui={ui}
                      />
                    </div>
                  ))}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                    <ClearableInput
                      value={state.drillSheet.span}
                      placeholder="スパン"
                      onChange={(e) => setState((prev) => ({ ...prev, drillSheet: { ...prev.drillSheet, span: e.target.value } }))}
                      style={styles.input}
                      ui={ui}
                    />
                    <ClearableInput
                      value={state.drillSheet.fingerHole}
                      placeholder="フィンガー穴"
                      onChange={(e) => setState((prev) => ({ ...prev, drillSheet: { ...prev.drillSheet, fingerHole: e.target.value } }))}
                      style={styles.input}
                      ui={ui}
                    />
                    <ClearableInput
                      value={state.drillSheet.thumbHole}
                      placeholder="サム穴"
                      onChange={(e) => setState((prev) => ({ ...prev, drillSheet: { ...prev.drillSheet, thumbHole: e.target.value } }))}
                      style={styles.input}
                      ui={ui}
                    />
                    <ClearableInput
                      value={state.drillSheet.pitch}
                      placeholder="ピッチ・PAP"
                      onChange={(e) => setState((prev) => ({ ...prev, drillSheet: { ...prev.drillSheet, pitch: e.target.value } }))}
                      style={styles.input}
                      ui={ui}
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
              <strong style={{ fontSize: 15 }}>🖼 本日のリザルト画像生成（LINE・SNS共有用）</strong>
              <p style={{ fontSize: 11, color: ui.textMuted, margin: "4px 0 8px" }}>
                指定した日のアベレージ・ハイゲーム・使用ボールを1枚の画像カードにして保存できます。
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: 6, marginBottom: 6 }}>
                <input
                  type="date"
                  value={shareTargetDate}
                  onChange={(e) => setShareTargetDate(e.target.value)}
                  style={{ ...styles.input, width: "auto" }}
                />
                <ClearableInput
                  value={shareComment}
                  placeholder="ひとことメモ（例: 苦竹杯 3位入賞！）"
                  onChange={(e) => setShareComment(e.target.value)}
                  style={styles.input}
                  ui={ui}
                />
              </div>
              <button type="button" onClick={generateShareResultImage} style={styles.primaryGlowBtn}>
                リザルトカード画像を生成する
              </button>

              {shareImageDataUrl && (
                <div style={{ marginTop: 10, display: "grid", gap: 6 }}>
                  <img
                    src={shareImageDataUrl}
                    alt="リザルトカード"
                    style={{ width: "100%", borderRadius: 12, border: `1px solid ${ui.cardBorder}` }}
                  />
                  <a
                    href={shareImageDataUrl}
                    download={`bowling-result-${shareTargetDate}.png`}
                    style={{ ...styles.primaryGlowBtnSmall, textAlign: "center", textDecoration: "none", display: "block" }}
                  >
                    ⬇ 画像を端末に保存する
                  </a>
                </div>
              )}
            </div>

            <div style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                <strong style={{ fontSize: 15 }}>🎵 BGM（src/assets/videoplayback.mp3）</strong>
              </div>
              <div style={{ fontSize: 11, color: ui.textMuted, lineHeight: 1.5 }}>
                アプリを閉じると自動停止し、アプリ内音量・ミュートは右上の「⚙ 公式URL・設定」から調整できます。
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: ui.accent }}>
                  ♪ videoplayback.mp3
                </span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button type="button" onClick={toggleBgmPlay} style={styles.primaryGlowBtnSmall}>
                    {bgmPlaying ? "⏸ 一時停止" : "▶ 再生"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        bgmConfig: { ...bgmCfg, loop: !bgmCfg.loop },
                      }))
                    }
                    style={styles.pillBtn(Boolean(bgmCfg.loop))}
                  >
                    🔁 ループ {bgmCfg.loop ? "ON" : "OFF"}
                  </button>
                </div>
              </div>
            </div>

            <div style={styles.card}>
              <strong style={{ fontSize: 16 }}>メンテ周期設定（自分のルールで変更可）</strong>
              <p style={{ fontSize: 12, color: ui.textMuted, margin: "4px 0 10px" }}>
                設定したゲーム数に応じて、アーセナル画面に「メンテまであと何G」が表示されます。
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                <div style={styles.innerBox}>
                  <div style={{ fontSize: 11, color: ui.textMuted }}>手磨き</div>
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
                      <option key={n} value={n}>
                        {n}G
                      </option>
                    ))}
                  </select>
                </div>
                <div style={styles.innerBox}>
                  <div style={{ fontSize: 11, color: ui.textMuted }}>オイル抜き</div>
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
                      <option key={n} value={n}>
                        {n}G
                      </option>
                    ))}
                  </select>
                </div>
                <div style={styles.innerBox}>
                  <div style={{ fontSize: 11, color: ui.textMuted }}>フルリサーフェス</div>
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
                      <option key={n} value={n}>
                        {n}G
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <strong style={{ fontSize: 16, color: ui.text }}>ボウリングニュース（Pro Bowling Info）</strong>
                <a href="https://probowling.info/" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, fontWeight: 700, color: ui.accent, textDecoration: "none" }}>サイトへ</a>
              </div>
              {proNewsItems && proNewsItems.length > 0 ? (
                <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
                  {proNewsItems.slice(0, 5).map((n, i) => (
                    <a key={i} href={n.url} target="_blank" rel="noopener noreferrer" style={{ display: "block", padding: "8px 10px", borderRadius: 10, border: "1px solid " + ui.cardBorder, background: ui.subBg || "rgba(128,128,128,0.06)", color: ui.text, textDecoration: "none" }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: ui.text, lineHeight: 1.4 }}>・{n.title}</div>
                      {n.date && <div style={{ fontSize: 11, color: ui.textMuted, marginTop: 3 }}>{n.date}</div>}
                    </a>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 12, color: ui.textSub, marginTop: 8 }}>最新記事を読み込み中です...</div>
              )}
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
                      <option key={y} value={y}>
                        {y}年
                      </option>
                    ))}
                  </select>
                  <select
                    value={calMonth}
                    onChange={(e) => setCalMonth(Number(e.target.value))}
                    style={{ ...styles.input, width: "auto", padding: "5px 8px" }}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        {m}月
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ fontSize: 12, color: "#d97706", marginBottom: 8 }}>
                {calYear}年{calMonth}月の支出合計: ¥{monthExpenseTotal.toLocaleString()} ／ 収入合計: ¥{(state.finances || []).filter((f) => f.kind !== "expense" && String(f.date || "").startsWith(`${calYear}-${String(calMonth).padStart(2, "0")}`)).reduce((sum, f) => sum + Number(f.amount || 0), 0).toLocaleString()}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 3, textAlign: "center", fontSize: 11, color: ui.textMuted, marginBottom: 4 }}>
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
                        border: isSelected ? `1.5px solid ${ui.accent}` : `1px solid ${ui.innerBorder}`,
                        background: isSelected ? ui.accentSoft : ui.innerBg,
                        color: ui.text,
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span style={{ fontSize: 11, fontWeight: 700 }}>{day}</span>
                      <span style={{ fontSize: 9, color: hasTourney ? "#059669" : "#d97706", lineHeight: 1 }}>
                        {hasTourney ? "大会" : dayExp > 0 ? `¥${Math.round(dayExp / 1000)}k` : ""}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ ...styles.innerBox, marginTop: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: ui.accent }}>{selectedDateStr} の予定・支出</div>
                {dayTourneys.map((t) => (
                  <div key={t.id} style={{ fontSize: 12, marginTop: 4 }}>
                    🏆 {t.name}（{t.venue}）
                  </div>
                ))}
                {dayFinances.map((f, idx) => (
                <div
                  key={f.id || `${f.date}-${f.category}-${f.amount}-${idx}`}
                  style={{
                    fontSize: 12,
                    marginTop: 4,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                    padding: "4px 6px",
                    borderRadius: 6,
                    background: "rgba(148,163,184,0.12)",
                  }}
                >
                  <span>{f.kind === "expense" ? "💸支出" : "💰収入"}: {f.category} ¥{Number(f.amount).toLocaleString()}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setState((prev) => {
                        const list = prev.finances || [];
                        const targetIdx = list.findIndex((item, i) =>
                          f.id ? item.id === f.id : (item.date === f.date && item.category === f.category && Number(item.amount) === Number(f.amount) && i === idx)
                        );
                        if (targetIdx === -1) return prev;
                        return { ...prev, finances: list.filter((_, i) => i !== targetIdx) };
                      });
                    }}
                    style={{
                      padding: "2px 8px",
                      borderRadius: 6,
                      border: "1px solid #fda4af",
                      background: "#fff1f2",
                      color: "#9f1239",
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  >
                    削除
                  </button>
                </div>
              ))}
                {dayTourneys.length === 0 && dayFinances.length === 0 && (
                  <div style={{ fontSize: 11, color: ui.textMuted, marginTop: 4 }}>この日の登録はありません。</div>
                )}
              </div>
            </div>

            <div style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <strong style={{ fontSize: 15 }}>ボウリング場登録＆オイルパターン</strong>
                <a
                  href={DOUBOX_VENUES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ ...styles.pillBtn(true), textDecoration: "none", fontSize: 11 }}
                >
                  🌐 Doubox 会場・オイル一覧 ↗
                </a>
              </div>
              <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr) minmax(0, 0.8fr)", gap: 6 }}>
                  <ClearableInput
                    value={venueForm.name}
                    placeholder="センター名"
                    onChange={(e) => setVenueForm({ ...venueForm, name: e.target.value })}
                    style={styles.input}
                    ui={ui}
                  />
                  <ClearableInput
                    value={venueForm.prefecture}
                    placeholder="都道府県"
                    onChange={(e) => setVenueForm({ ...venueForm, prefecture: e.target.value })}
                    style={styles.input}
                    ui={ui}
                  />
                  <ClearableInput
                    type="number"
                    value={venueForm.lanes}
                    placeholder="L数"
                    onChange={(e) => setVenueForm({ ...venueForm, lanes: e.target.value })}
                    style={styles.input}
                    ui={ui}
                  />
                </div>

                <ClearableInput
                  value={venueForm.douboxUrl}
                  placeholder="Doubox / 公式オイルパターンURL（未変更時はDoubox一覧リンク）"
                  onChange={(e) => setVenueForm({ ...venueForm, douboxUrl: e.target.value })}
                  style={styles.input}
                  ui={ui}
                />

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
                    <span style={{ fontSize: 11, color: "#059669", fontWeight: 700 }}>✓ 画像添付済</span>
                  )}
                </div>

                {venueForm.oilAnalysis && (
                  <div style={{ ...styles.innerBox, border: `1px solid ${ui.accent}`, fontSize: 11, lineHeight: 1.5 }}>
                    <div style={{ fontWeight: 800, color: ui.accent }}>
                      AI分析結果: {venueForm.oilAnalysis.patternName || "パターン"} ({venueForm.oilAnalysis.lengthFt}ft / {venueForm.oilAnalysis.oilVolumeMl}mL / {venueForm.oilAnalysis.ratio} / {venueForm.oilAnalysis.difficulty})
                    </div>
                    <div style={{ color: ui.text, marginTop: 3 }}>{venueForm.oilAnalysis.summary}</div>
                    {venueForm.oilAnalysis.recommendedLine && (
                      <div style={{ color: "#d97706", marginTop: 2 }}>推奨ライン: {venueForm.oilAnalysis.recommendedLine}</div>
                    )}
                    {venueForm.oilAnalysis.recommendedCover && (
                      <div style={{ color: "#059669", marginTop: 2 }}>推奨ボール: {venueForm.oilAnalysis.recommendedCover}</div>
                    )}
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 6 }}>
                  <ClearableInput
                    value={venueForm.oilMemo}
                    placeholder="オイル傾向メモ（画像分析すると自動入力）"
                    onChange={(e) => setVenueForm({ ...venueForm, oilMemo: e.target.value })}
                    style={styles.input}
                    ui={ui}
                  />
                  <button
                    type="button"
                    style={styles.primaryGlowBtnSmall}
                    onClick={() => {
                      if (!venueForm.name.trim()) return;
                      const vName = venueForm.name.trim();
                      setState((prev) => ({
                        ...prev,
                        venues: [
                          {
                            id: `v_${Date.now()}`,
                            ...venueForm,
                            name: vName,
                            douboxUrl: venueForm.douboxUrl.trim() || DOUBOX_VENUES_URL,
                          },
                          ...prev.venues.filter((x) => { const keep = x.name !== vName; if (!keep) recordDeletedVenue(x?.id, x?.name ?? vName); return keep; }),
                        ],
                        dailyAdjustDraft: {
                          ...prev.dailyAdjustDraft,
                          center: prev.dailyAdjustDraft?.center || vName,
                        },
                      }));
                      setVenueForm({
                        name: "",
                        prefecture: "",
                        lanes: "",
                        douboxUrl: DOUBOX_VENUES_URL,
                        oilMemo: "",
                        oilImageUrl: "",
                        oilAnalysis: null,
                      });
                    }}
                  >
                    追加
                  </button>
                </div>

                {aiMessage && <div style={{ fontSize: 12, color: ui.accent }}>{aiMessage}</div>}

                {state.venues.map((v) => (
                  <div key={v.id} style={styles.innerBox}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <div>
                        {v.prefecture && (
                          <span style={{ fontSize: 10, color: ui.accent, marginRight: 4 }}>[{v.prefecture}]</span>
                        )}
                        <strong style={{ fontSize: 13 }}>{v.name}</strong>
                        {v.lanes ? `（${v.lanes}L）` : ""}
                      </div>
                      <div style={{ display: "flex", gap: 4, alignItems: "center", flexWrap: "wrap" }}>
                        <a
                          href={v.douboxUrl || DOUBOX_VENUES_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ ...styles.pillBtn(true), padding: "3px 8px", fontSize: 10, textDecoration: "none" }}
                        >
                          🎳 オイル/詳細 ↗
                        </a>
                        <label style={{ ...styles.pillBtn(false), padding: "3px 8px", fontSize: 10, cursor: "pointer" }}>
                          📊 オイル表AI分析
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
                        <button
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              venues: prev.venues.filter((item) => { const keep = item.id !== v.id; if (!keep) recordDeletedVenue(item?.id ?? v?.id, item?.name ?? v?.name); return keep; }),
                            }))
                          }
                          style={styles.dangerBtnSmall}
                        >
                          削除
                        </button>
                      </div>
                    </div>
                    {v.oilMemo && <div style={{ fontSize: 11, color: ui.textSub, marginTop: 4 }}>{v.oilMemo}</div>}
                    {v.oilAnalysis && (
                      <div style={{ fontSize: 11, color: ui.accent, marginTop: 4, lineHeight: 1.4 }}>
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
                    value={tourneyForm.name}
                    placeholder="大会名"
                    onChange={(e) => setTourneyForm({ ...tourneyForm, name: e.target.value })}
                    style={styles.input}
                    ui={ui}
                  />
                </div>
                <VenueComboInput
                  value={tourneyForm.venue}
                  onChange={(val) => setTourneyForm({ ...tourneyForm, venue: val })}
                  venues={state.venues}
                  placeholder="会場（選択 or 手入力）"
                  ui={ui}
                  styles={styles}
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
                  大会を追加
                </button>
                {state.tournaments.map((t) => (
                  <div key={t.id} style={styles.innerBox}>
                    <span style={{ fontSize: 11, color: ui.accent }}>{t.date}</span> <strong style={{ fontSize: 13 }}>{t.name}</strong> @ {t.venue}
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.card}>
              <strong style={{ fontSize: 15 }}>金券管理（お店ごと）</strong>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.8fr) minmax(0, 0.7fr) auto", gap: 6, marginTop: 8 }}>
                <ClearableInput
                  value={voucherForm.shop}
                  placeholder="お店名"
                  onChange={(e) => setVoucherForm({ ...voucherForm, shop: e.target.value })}
                  style={styles.input}
                  ui={ui}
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
                    <span style={{ fontSize: 13 }}>
                      <strong>{vc.shop}</strong>：残り <strong style={{ color: ui.accent }}>{vc.count}枚</strong>
                    </span>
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
                    value={financeForm.category}
                    placeholder="項目（ゲーム代等）"
                    onChange={(e) => setFinanceForm({ ...financeForm, category: e.target.value })}
                    style={styles.input}
                    ui={ui}
                  />
                  <ClearableInput
                    type="number"
                    value={financeForm.amount}
                    placeholder="金額"
                    onChange={(e) => setFinanceForm({ ...financeForm, amount: e.target.value })}
                    style={styles.input}
                    ui={ui}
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
            <div style={{ ...styles.card, background: ui.sheetBg, color: ui.sheetText, border: `1px solid ${ui.sheetBorder}` }}>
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

              <div style={{ display: "grid", gap: 4, marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 700 }}>Center:</span>
                <VenueComboInput
                  value={draft.center}
                  onChange={(val) => updateAdjustDraft({ center: val })}
                  venues={state.venues}
                  placeholder="センター名（一覧から選択 or 自由入力）"
                  ui={ui}
                  styles={{ ...styles, input: { ...styles.input, background: "#ffffff", color: "#0f172a", border: "1px solid #94a3b8" } }}
                  compact
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 6, marginBottom: 8, fontSize: 12, fontWeight: 700, alignItems: "center" }}>
                <label style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 0 }}>
                  <span>Pattern:</span>
                  <input
                    value={draft.length}
                    onChange={(e) => updateAdjustDraft({ length: e.target.value })}
                    style={{ width: "100%", minWidth: 0, padding: "4px 6px", borderRadius: 6, border: "1px solid #94a3b8" }}
                  />
                  <span>ft</span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 0 }}>
                  <input
                    value={draft.oilVol}
                    onChange={(e) => updateAdjustDraft({ oilVol: e.target.value })}
                    style={{ width: "100%", minWidth: 0, padding: "4px 6px", borderRadius: 6, border: "1px solid #94a3b8" }}
                  />
                  <span>mm</span>
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <input
                    value={draft.ratioLeft}
                    onChange={(e) => updateAdjustDraft({ ratioLeft: e.target.value })}
                    style={{ width: 34, textAlign: "center", padding: "4px 2px", borderRadius: 6, border: "1px solid #94a3b8" }}
                  />
                  <span>:</span>
                  <input
                    value={draft.ratioRight}
                    onChange={(e) => updateAdjustDraft({ ratioRight: e.target.value })}
                    style={{ width: 34, textAlign: "center", padding: "4px 2px", borderRadius: 6, border: "1px solid #94a3b8" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#334155" }}>
                  使用ボール①〜⑩（アーセナルの持ち込み順・タップで入力）
                </span>
                {bagIds.length > 0 && (
                  <button
                    type="button"
                    onClick={applyBagToAdjustDraft}
                    style={{
                      padding: "2px 7px",
                      borderRadius: 6,
                      border: "1px solid #0284c7",
                      background: "#e0f2fe",
                      color: "#0369a1",
                      fontSize: 10,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    持ち込み順を再反映
                  </button>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 4, marginBottom: 8 }}>
                {adjustTenBalls.map((bName, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 0 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#0369a1", flexShrink: 0 }}>{CIRCLED_NUMS[i]}</span>
                    <input
                      value={bName}
                      onChange={(e) => {
                        const copy = [...adjustTenBalls];
                        copy[i] = e.target.value;
                        updateAdjustDraft({ balls: copy });
                      }}
                      placeholder={`ボール${i + 1}`}
                      style={{ width: "100%", minWidth: 0, padding: "4px 6px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, background: "#ffffff", color: "#0f172a" }}
                    />
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8, fontSize: 13, fontWeight: 700 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span>Game:</span>
                  <input
                    value={draft.gameNo}
                    onChange={(e) => updateAdjustDraft({ gameNo: e.target.value })}
                    style={{ width: 64, padding: "4px 6px", borderRadius: 6, border: "1px solid #94a3b8", textAlign: "center" }}
                  />
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span>SCORE:</span>
                  <input
                    type="number"
                    value={draft.score}
                    onChange={(e) => updateAdjustDraft({ score: e.target.value })}
                    style={{ width: 84, padding: "4px 6px", borderRadius: 6, border: "1px solid #94a3b8", textAlign: "center" }}
                  />
                </label>
              </div>

              <div style={{ display: "grid", gap: 6 }}>
                {ADJUST_ROWS.map((rowKey, rowIdx) => {
              const row = draft.entries[rowKey] || { ballNo: "", pos: "", spat: "", hook: "", pin: "", reaction: "", note: "" };
              const { redKeys, blueKeys } = getAmericanSideOrder(draft.entries);
              const isRedSide = redKeys.includes(rowKey);
              const isBlueSide = blueKeys.includes(rowKey);
              const sideLabel = isRedSide ? "1フレ側(赤)" : "2フレ側(青)";
              const cardBg = isRedSide ? "#fff1f2" : isBlueSide ? "#eff6ff" : "#ffffff";
              const cardBorder = isRedSide ? "#fda4af" : isBlueSide ? "#93c5fd" : "#cbd5e1";
              const patchField = (patch) => {
                updateAdjustDraft((cur) => ({
                  ...cur,
                  entries: applyAmericanAutoInherit(cur.entries, rowKey, patch),
                }));
              };
              return (
                <div
                  key={rowKey}
                  style={{
                    background: cardBg,
                    border: "1px solid " + cardBorder,
                    borderRadius: 10,
                    padding: 6,
                    display: "grid",
                    gap: 4,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <strong style={{ fontSize: 12, color: "#0f172a" }}>{rowKey}F</strong>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 999, background: isRedSide ? "#ffe4e6" : isBlueSide ? "#dbeafe" : "#f1f5f9", color: isRedSide ? "#9f1239" : isBlueSide ? "#1e40af" : "#334155" }}>{sideLabel}</span>
                    </div>
                    <div style={{ display: "flex", gap: 3 }}>
                      {["pos", "spat", "hook"].map((fk) => {
                        const fl = fk === "pos" ? "立ち" : fk === "spat" ? "スパ" : "フック";
                        return (
                          <span key={fk} style={{ display: "inline-flex", alignItems: "center", gap: 2, marginRight: 4 }}>
                            <span style={{ fontSize: 10, fontWeight: 700, color: "#334155" }}>{fl}</span>
                            <button type="button" onClick={() => patchField({ [fk]: String((Number(row[fk]) || 20) - 1) })} style={{ padding: "2px 5px", borderRadius: 4, border: "1px solid #94a3b8", background: "#ffffff", color: "#0f172a", fontSize: 10, fontWeight: 700, cursor: "pointer" }}>-1</button>
                            <button type="button" onClick={() => patchField({ [fk]: String((Number(row[fk]) || 20) + 1) })} style={{ padding: "2px 5px", borderRadius: 4, border: "1px solid #94a3b8", background: "#ffffff", color: "#0f172a", fontSize: 10, fontWeight: 700, cursor: "pointer" }}>+1</button>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr 0.8fr 0.8fr 0.9fr", gap: 4 }}>
                    <select
                      value={row.ballNo}
                      onChange={(e) => patchField({ ballNo: e.target.value })}
                      style={{ padding: "5px 4px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, minWidth: 0, background: "#ffffff", color: "#0f172a" }}
                    >
                      <option value="">Ball</option>
                      {adjustTenBalls.map((bName, i) =>
                        bName ? (
                          <option key={i} value={`${CIRCLED_NUMS[i]}${bName}`}>
                            {CIRCLED_NUMS[i]} {bName}
                          </option>
                        ) : null
                      )}
                      {CIRCLED_NUMS.map((cn) => (
                        <option key={cn} value={cn}>
                          {cn} (番号のみ)
                        </option>
                      ))}
                    </select>
                    <input
                      value={row.pos}
                      placeholder="立ち"
                      onChange={(e) => patchField({ pos: e.target.value })}
                      style={{ padding: "5px 4px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, textAlign: "center", minWidth: 0, background: "#ffffff", color: "#0f172a" }}
                    />
                    <input
                      value={row.spat}
                      placeholder="スパ"
                      onChange={(e) => patchField({ spat: e.target.value })}
                      style={{ padding: "5px 4px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, textAlign: "center", minWidth: 0, background: "#ffffff", color: "#0f172a" }}
                    />
                    <input
                      value={row.hook}
                      placeholder="フック"
                      onChange={(e) => patchField({ hook: e.target.value })}
                      style={{ padding: "5px 4px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, textAlign: "center", minWidth: 0, background: "#ffffff", color: "#0f172a" }}
                    />
                    <select
                      value={row.pin || ""}
                      onChange={(e) => patchField({ pin: e.target.value })}
                      style={{ padding: "5px 4px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, minWidth: 0, background: "#ffffff", color: "#0f172a" }}
                    >
                      <option value="">残ピン</option>
                      <option value="X">ストライク (X)</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                      <option value="5">5</option>
                      <option value="6">6</option>
                      <option value="7">7</option>
                      <option value="8">8</option>
                      <option value="9">9</option>
                    </select>
                  </div>
                  <input
                    value={row.note}
                    placeholder="フレームメモ（ポケット厚め・薄め・7番タップ等）"
                    onChange={(e) => patchField({ note: e.target.value })}
                    style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #e2e8f0", fontSize: 11, width: "100%", boxSizing: "border-box", background: "#ffffff", color: "#0f172a" }}
                  />
                </div>
              );
            })}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
  <span style={{ fontSize: 12, fontWeight: 700 }}>反応:</span>
  <select value={latestAdjustRow?.reaction || ""} onChange={(e) => { const rk = latestAdjustRowKey || ADJUST_ROWS[0]; updateAdjustDraft((cur) => ({ ...cur, entries: { ...(cur.entries || createEmptyGameEntries()), [rk]: { ...(cur.entries?.[rk] || createEmptyRowEntry("")), reaction: e.target.value } } })); }} style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #94a3b8", fontSize: 12, background: "#ffffff", color: "#0f172a" }}>
    <option value="">-</option>
    <option value="X">ストライク（X）</option>
    <option value="1">1</option>
    <option value="2">2</option>
    <option value="3">3</option>
    <option value="4">4</option>
    <option value="5">5</option>
    <option value="6">6</option>
    <option value="7">7</option>
    <option value="8">8</option>
    <option value="9">9</option>
  </select>
</div>
<div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Note:</div>
                <textarea
                  rows={2}
                  value={draft.note}
                  onChange={(e) => updateAdjustDraft({ note: e.target.value })}
                  placeholder="ゲーム全体のメモ（翌日午前0時に自動リセットされます）"
                  style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #94a3b8", fontSize: 12, boxSizing: "border-box" }}
                />
              </div>

              {aiMessage && <div style={{ fontSize: 12, color: "#0369a1", marginTop: 6 }}>{aiMessage}</div>}
            </div>

            <LaneBoardGuide activeEntry={latestAdjustRow} styles={styles} />
          </div>
        )}
      </div>

      {selectedDetailBall && (
        <div style={styles.modalBackdrop} onClick={() => setSelectedDetailBallId(null)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 16 }}>🎳 ボール詳細＆表面番手履歴</strong>
              <button type="button" onClick={() => setSelectedDetailBallId(null)} style={styles.pillBtn(false)}>
                閉じる ✕
              </button>
            </div>

            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
              <BallAvatar imageUrl={pickBallImg(selectedDetailBall, ballManifestItems) || selectedDetailBall.imageUrl} label={selectedDetailBall.weight} size={64} ui={ui} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 17, fontWeight: 800 }}>{selectedDetailBall.name}</div>
                {selectedDetailBall.enName && (
                  <div style={{ fontSize: 11, color: ui.textMuted }}>{selectedDetailBall.enName}</div>
                )}
                <div style={{ fontSize: 12, color: ui.accent, fontWeight: 700, marginTop: 2 }}>
                  {selectedDetailBall.maker} / {selectedDetailBall.distributor} / {selectedDetailBall.weight}
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8, marginBottom: 10 }}>
              <div style={styles.innerBox}>
                <div style={{ fontSize: 11, color: ui.textMuted }}>RG / Diff ({selectedDetailBall.weight})</div>
                <div style={{ fontSize: 15, fontWeight: 800 }}>
                  {selectedDetailBall.rg} / {selectedDetailBall.diff}
                </div>
              </div>
              <div style={styles.innerBox}>
                <div style={{ fontSize: 11, color: ui.textMuted }}>コア / カバー</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>
                  {selectedDetailBall.coreType} / {selectedDetailBall.coverCategory}
                </div>
              </div>
              <div style={styles.innerBox}>
                <div style={{ fontSize: 11, color: ui.textMuted }}>現在の表面仕上げ</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: ui.accent }}>{selectedDetailBall.surface || "箱出し"}</div>
              </div>
              <div style={styles.innerBox}>
                <div style={{ fontSize: 11, color: ui.textMuted }}>累計ゲーム / 平均スコア</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>
                  {selectedDetailBall.games ?? 0}G / AVG {selectedDetailBall.avgScore || "-"}
                </div>
              </div>
            </div>

            <div style={{ ...styles.innerBox, marginBottom: 10 }}>
              <strong style={{ fontSize: 13, color: ui.accent }}>🔗 公式ページURL登録＆外部ブラウザ確認</strong>
              <div style={{ fontSize: 11, color: ui.textMuted, margin: "4px 0 6px" }}>
                メーカーの商品ページURLを登録しておくと、いつでもワンタップで公式サイトを開けます。
              </div>
              <ClearableInput
                value={detailUrl}
                placeholder="https://www.absbowling.co.jp/... または HI-SP / サンブリッジURL"
                onChange={(e) => {
                  const val = e.target.value;
                  setState((prev) => ({
                    ...prev,
                    balls: prev.balls.map((b) =>
                      b.id === selectedDetailBall.id ? { ...b, officialUrl: val } : b
                    ),
                  }));
                }}
                style={styles.input}
                ui={ui}
              />
              {detailUrl && (
                <div style={{ marginTop: 6 }}>
                  <a
                    href={detailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ ...styles.primaryGlowBtnSmall, display: "inline-block", textDecoration: "none" }}
                  >
                    🌐 登録した公式ページを開く ↗
                  </a>
                </div>
              )}
            </div>

            <div style={{ ...styles.innerBox, marginBottom: 10 }}>
              <strong style={{ fontSize: 13, color: ui.accent }}>🪞 表面番手・コンパウンド調整履歴</strong>
              <div style={{ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: 6, marginTop: 8 }}>
                <input
                  type="date"
                  value={newSurfaceDate}
                  onChange={(e) => setNewSurfaceDate(e.target.value)}
                  style={{ ...styles.input, width: "auto" }}
                />
                <ClearableInput
                  value={newSurfaceVal}
                  placeholder="変更後の仕上げ（例: 2000→3000→ABS3500番）"
                  onChange={(e) => setNewSurfaceVal(e.target.value)}
                  style={styles.input}
                  ui={ui}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 6, marginTop: 6 }}>
                <ClearableInput
                  value={newSurfaceMemo}
                  placeholder="感触・レーンメモ（任意）"
                  onChange={(e) => setNewSurfaceMemo(e.target.value)}
                  style={styles.input}
                  ui={ui}
                />
                <button
                  type="button"
                  onClick={() => handleAddSurfaceHistory(selectedDetailBall.id)}
                  style={styles.primaryGlowBtnSmall}
                >
                  履歴追加
                </button>
              </div>

              {(selectedDetailBall.surfaceHistory || []).length > 0 && (
                <div style={{ display: "grid", gap: 4, marginTop: 8 }}>
                  {selectedDetailBall.surfaceHistory.map((h) => (
                    <div
                      key={h.id}
                      style={{
                        background: ui.cardBg,
                        border: `1px solid ${ui.innerBorder}`,
                        borderRadius: 8,
                        padding: 6,
                        fontSize: 11,
                      }}
                    >
                      <div style={{ fontWeight: 700, color: ui.accent }}>
                        {h.date}：{h.fromSurface} ➔ {h.toSurface}
                      </div>
                      {h.memo && <div style={{ color: ui.textSub, marginTop: 2 }}>{h.memo}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedDetailBall.weightSpecs && (
              <div style={styles.innerBox}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>ポンド別カタログRG・Diff一覧</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 4, textAlign: "center", fontSize: 11 }}>
                  {["16P", "15P", "14P", "13P", "12P"].map((w) => {
                    const ws = findWeightSpecEntry(selectedDetailBall.weightSpecs, w);
                    return (
                      <div key={w} style={{ background: ui.cardBg, border: `1px solid ${ui.innerBorder}`, borderRadius: 8, padding: 5 }}>
                        <div style={{ fontWeight: 800, color: ui.accent }}>{w}</div>
                        <div>{ws ? ws.rg : "-"}</div>
                        <div style={{ color: ui.textMuted }}>{ws ? ws.diff : "-"}</div>
                      </div>
                    );
                  })}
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
          ui={ui}
          styles={styles}
        />
      )}

      {showAddBallModal && (
        <div style={styles.modalBackdrop} onClick={() => setShowAddBallModal(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 16 }}>+ ボールを追加</strong>
              <button type="button" onClick={() => setShowAddBallModal(false)} style={styles.pillBtn(false)}>
                閉じる ✕
              </button>
            </div>

            {pickingBall ? (
              <div style={{ display: "grid", gap: 10 }}>
                <div style={styles.innerBox}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <BallAvatar imageUrl={pickBallImg(pickImageUrl || pickingBall, ballManifestItems) || pickImageUrl || pickingBall.imageUrl} label={pickWeight} size={56} ui={ui} />
                    <div>
                      <strong style={{ fontSize: 15 }}>{pickingBall.name}</strong>
                      <div style={{ fontSize: 11, color: ui.textMuted }}>
                        {pickingBall.maker} / {pickingBall.type} / {pickingBall.coverCategory}
                      </div>
                      {previewPickedSpecs && (
                        <div style={{ fontSize: 12, color: ui.accent, fontWeight: 700, marginTop: 3 }}>
                          {pickWeight}カタログスペック: RG {previewPickedSpecs.rg} / Diff {previewPickedSpecs.diff}
                        </div>
                      )}
                    </div>
                  </div>

                  {candidateImages.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontSize: 11, color: ui.textMuted, marginBottom: 4 }}>ボール画像・カラーを選択</div>
                      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
                        {candidateImages.map((imgU, idx) => (
                          <button
                            key={imgU}
                            type="button"
                            onClick={() => setPickImageUrl(imgU)}
                            style={{
                              padding: 4,
                              borderRadius: 10,
                              border: pickImageUrl === imgU ? `2px solid ${ui.accent}` : `1px solid ${ui.inputBorder}`,
                              background: ui.cardBg,
                              cursor: "pointer",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            <BallAvatar imageUrl={imgU} label={`#${idx + 1}`} size={40} ui={ui} />
                            <span style={{ fontSize: 10, color: ui.text }}>パターン{idx + 1}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ marginTop: 8 }}>
                    <label style={{ ...styles.pillBtn(false), cursor: "pointer", display: "inline-block" }}>
                      📷 自分のボール写真をカメラ/アルバムから設定
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const { dataUrl } = await compressImageToDataUrl(f, 640, 0.78);
                          setPickImageUrl(dataUrl);
                          e.target.value = "";
                        }}
                        style={{ display: "none" }}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 12, marginBottom: 4 }}>ポンドを選択（カタログ記載のポンド別数値）</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 6 }}>
                    {["12P", "13P", "14P", "15P", "16P"].map((w) => (
                      <button key={w} type="button" onClick={() => setPickWeight(w)} style={styles.pillBtn(pickWeight === w)}>
                        {w}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 12, marginBottom: 4 }}>現在の表面仕上げ（初期値は箱出し・あとから変更可）</div>
                  <ClearableInput value={pickSurface} onChange={(e) => setPickSurface(e.target.value)} style={styles.input} ui={ui} />
                </div>

                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                  <input type="checkbox" checked={pickIsSub} onChange={(e) => setPickIsSub(e.target.checked)} />
                  サブとして追加
                </label>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 8 }}>
                  <button type="button" onClick={() => setPickingBall(null)} style={{ ...styles.pillBtn(false), borderRadius: 12 }}>
                    一覧へ戻る
                  </button>
                  <button type="button" onClick={confirmAddBallToArsenal} style={styles.primaryGlowBtn}>
                    この設定で追加する ✓
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                <div style={styles.innerBox}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: ui.accent, marginBottom: 4 }}>メーカー公式サイトURLからスペック表・画像を自動取込</div>
                  <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 6 }}>
                    <ClearableInput
                      value={officialPageUrl}
                      placeholder="https://www.absbowling.co.jp/... 等"
                      onChange={(e) => setOfficialPageUrl(e.target.value)}
                      style={styles.input}
                      ui={ui}
                    />
                    <button type="button" disabled={aiBusy} onClick={handleImportOfficialUrl} style={styles.primaryGlowBtnSmall}>
                      {aiBusy ? "取得中..." : "取込"}
                    </button>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6, fontSize: 11 }}>
                    {EXTERNAL_LINKS.map((lk) => (
                      <a key={lk.url} href={lk.url} target="_blank" rel="noopener noreferrer" style={{ color: ui.accent }}>
                        {lk.name} ↗
                      </a>
                    ))}
                  </div>
                  {aiMessage && <div style={{ fontSize: 11, color: ui.accent, marginTop: 4 }}>{aiMessage}</div>}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: ui.textMuted }}>カタログから選択（{filteredModalCatalog.length}件）</span>
                  <button type="button" onClick={() => setShowManualBallForm((v) => !v)} style={styles.pillBtn(showManualBallForm)}>
                    {showManualBallForm ? "手入力を閉じる" : "+ カタログに手入力追加"}
                  </button>
                </div>

                {showManualBallForm && (
                  <form onSubmit={handleAddManualCatalogBall} style={{ ...styles.innerBox, display: "grid", gap: 6 }}>
                    <ClearableInput
                      value={manualBall.name}
                      placeholder="ボール名（例: ベノム・ショック）"
                      onChange={(e) => setManualBall({ ...manualBall, name: e.target.value })}
                      style={styles.input}
                      ui={ui}
                    />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                      <select value={manualBall.maker} onChange={(e) => setManualBall({ ...manualBall, maker: e.target.value })} style={styles.input}>
                        {ALL_MAKERS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <select value={manualBall.type} onChange={(e) => setManualBall({ ...manualBall, type: e.target.value })} style={styles.input}>
                        <option value="対称">対称</option>
                        <option value="非対称">非対称</option>
                        <option value="スペア">スペア</option>
                      </select>
                      <select value={manualBall.coverCategory} onChange={(e) => setManualBall({ ...manualBall, coverCategory: e.target.value })} style={styles.input}>
                        <option value="ハイブリッド">ハイブリッド</option>
                        <option value="パール">パール</option>
                        <option value="ソリッド">ソリッド</option>
                        <option value="ウレタン">ウレタン</option>
                        <option value="ポリ">ポリ</option>
                      </select>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                      <ClearableInput
                        value={manualBall.rg}
                        placeholder="RG"
                        onChange={(e) => setManualBall({ ...manualBall, rg: e.target.value })}
                        style={styles.input}
                        ui={ui}
                      />
                      <ClearableInput
                        value={manualBall.diff}
                        placeholder="Diff"
                        onChange={(e) => setManualBall({ ...manualBall, diff: e.target.value })}
                        style={styles.input}
                        ui={ui}
                      />
                      <ClearableInput
                        value={manualBall.imageUrl}
                        placeholder="画像URL（任意）"
                        onChange={(e) => setManualBall({ ...manualBall, imageUrl: e.target.value })}
                        style={styles.input}
                        ui={ui}
                      />
                    </div>
                    <button type="submit" style={styles.primaryGlowBtnSmall}>
                      カタログに追加してポンド選択へ
                    </button>
                  </form>
                )}

                <ClearableInput
                  value={modalSearch}
                  placeholder="ボール名・メーカー名で検索"
                  onChange={(e) => setModalSearch(e.target.value)}
                  style={styles.input}
                  ui={ui}
                />

                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {["ALL", ...ALL_MAKERS].map((m) => (
                    <button key={m} type="button" onClick={() => setModalMaker(m)} style={{ ...styles.pillBtn(modalMaker === m), padding: "4px 8px", fontSize: 11 }}>
                      {m === "ALL" ? "全メーカー" : m}
                    </button>
                  ))}
                </div>

                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {["ALL", "対称", "非対称", "スペア"].map((c) => (
                    <button key={c} type="button" onClick={() => setModalCore(c)} style={{ ...styles.pillBtn(modalCore === c), padding: "4px 8px", fontSize: 11 }}>
                      {c === "ALL" ? "全コア" : c}
                    </button>
                  ))}
                  {["ALL", "ハイブリッド", "パール", "ソリッド", "ウレタン", "ポリ"].map((cv) => (
                    <button key={cv} type="button" onClick={() => setModalCover(cv)} style={{ ...styles.pillBtn(modalCover === cv), padding: "4px 8px", fontSize: 11 }}>
                      {cv === "ALL" ? "全カバー" : cv}
                    </button>
                  ))}
                </div>

                <div style={{ display: "grid", gap: 6, maxHeight: 340, overflowY: "auto" }}>
                  {filteredModalCatalog.map((item) => {
                    const badge = COVER_BADGE_COLORS[item.coverCategory] || COVER_BADGE_COLORS["ハイブリッド"];
                    const s15 = getSpecsForWeight(item, "15P");
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          setPickingBall(item);
                          setPickWeight("15P");
                          setPickSurface("箱出し");
                          setPickImageUrl(item.imageUrl || "");
                          setPickIsSub(false);
                        }}
                        style={{ ...styles.innerBox, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, cursor: "pointer" }}
                      >
                        <div style={{ display: "flex", gap: 8, alignItems: "center", minWidth: 0 }}>
                          <BallAvatar imageUrl={pickBallImg(item, ballManifestItems) || item.imageUrl} label={item.maker.slice(0, 2)} size={40} ui={ui} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 700 }}>{item.name}</div>
                            <div style={{ fontSize: 11, color: ui.textMuted }}>
                              {item.maker} / {item.type} ・ 15P: RG {s15.rg} / Diff {s15.diff}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: 10, padding: "2px 6px", borderRadius: 6, background: badge.bg, color: badge.text, border: `1px solid ${badge.border}`, flexShrink: 0 }}>
                          {item.coverCategory}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showAdminDrawer && (
        <div style={styles.modalBackdrop} onClick={() => setShowAdminDrawer(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 16 }}>⚙ 公式URL・カラーテーマ・設定</strong>
              <button type="button" onClick={() => setShowAdminDrawer(false)} style={styles.pillBtn(false)}>
                閉じる ✕
              </button>
            </div>

            <div style={{ ...styles.innerBox, marginBottom: 10 }}>
              <strong style={{ fontSize: 13, color: ui.accent }}>🎨 カラーテーマ選択</strong>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 6, marginTop: 8 }}>
                {Object.values(THEMES).map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, theme: th.id }))}
                    style={styles.pillBtn(state.theme === th.id)}
                  >
                    {th.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ ...styles.innerBox, marginBottom: 10 }}>
              <strong style={{ fontSize: 13, color: ui.accent }}>🔑 各自取得したAPIキー設定（AI読取・分析用）</strong>
              <div style={{ fontSize: 11, color: ui.textMuted, margin: "4px 0 6px", lineHeight: 1.5 }}>
                スコア写真読取・レーンコンディション分析・公式URL取込を使う場合は、ご自身で取得したAPIキーを入力してください。
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 6 }}>
                <button
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...aiCfg, provider: "gemini" } }))}
                  style={styles.pillBtn(aiCfg.provider !== "chatgpt")}
                >
                  Gemini API
                </button>
                <button
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...aiCfg, provider: "chatgpt" } }))}
                  style={styles.pillBtn(aiCfg.provider === "chatgpt")}
                >
                  OpenAI (ChatGPT) API
                </button>
              </div>
              <div style={{ marginTop: 6, marginBottom: 8, padding: 8, borderRadius: 8, background: "rgba(15,23,42,0.04)", border: "1px solid rgba(148,163,184,0.35)", fontSize: 11, lineHeight: 1.55 }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>APIキー取得ガイド＆公式リンク</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #0284c7", background: "#e0f2fe", color: "#0369a1", fontWeight: 700, textDecoration: "none", fontSize: 11 }}>Gemini APIキー取得ページ</a>
                <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #64748b", background: "#f8fafc", color: "#0f172a", fontWeight: 700, textDecoration: "none", fontSize: 11 }}>OpenAI APIキー取得ページ</a>
              </div>
              <div>1. 上の公式リンクを開き、アカウントでログインします。</div>
              <div>2. キーを新規作成してコピーします。</div>
              <div>3. 下の入力欄に貼り付けると端末に保存・維持されます。</div>
            </div>
            
              <ClearableInput

                type="password"
                value={aiCfg.userApiKey}
                placeholder={aiCfg.provider === "chatgpt" ? "sk-... (OpenAI APIキー)" : "AIza... (Gemini APIキー)"}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    aiConfig: { ...aiCfg, userApiKey: (() => { writeSavedApiKey(typeof aiCfg !== "undefined" ? aiCfg?.provider : "gemini", e.target.value); return e.target.value; })() },
                  }))
                }
                style={styles.input}
                ui={ui}
              />
            </div>

            <div style={{ ...styles.innerBox, marginBottom: 10 }}>
              <strong style={{ fontSize: 13, color: ui.accent }}>🔊 アプリ内BGM音量・ミュート</strong>
              <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12 }}>♪ videoplayback.mp3</span>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        bgmConfig: { ...bgmCfg, muted: !bgmCfg.muted },
                      }))
                    }
                    style={styles.pillBtn(Boolean(bgmCfg.muted))}
                  >
                    {bgmCfg.muted ? "🔇 ミュート中" : "🔊 音声ON"}
                  </button>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11, color: ui.textMuted }}>音量</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={bgmCfg.muted ? 0 : bgmCfg.volume ?? 0.4}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setState((prev) => ({
                        ...prev,
                        bgmConfig: { ...bgmCfg, volume: v, muted: v === 0 },
                      }));
                    }}
                    style={{ flex: 1 }}
                  />
                  <span style={{ fontSize: 11, fontWeight: 700, width: 38, textAlign: "right" }}>
                    {Math.round((bgmCfg.muted ? 0 : bgmCfg.volume ?? 0.4) * 100)}%
                  </span>
                </div>
              </div>
            </div>

            <div style={{ ...styles.innerBox, marginBottom: 10 }}>
              <strong style={{ fontSize: 13, color: ui.accent }}>🌐 公式メーカー・会場サイトリンク</strong>
              <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
                {EXTERNAL_LINKS.map((lk) => (
                  <a key={lk.url} href={lk.url} target="_blank" rel="noopener noreferrer" style={{ color: ui.accent, fontSize: 12, textDecoration: "none" }}>
                    • {lk.name} ↗
                  </a>
                ))}
              </div>
            </div>

            <div style={styles.innerBox}>
              <strong style={{ fontSize: 13, color: ui.accent }}>💾 バックアップ（JSON書出・復元）</strong>
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                <button type="button" onClick={exportBackupJson} style={styles.primaryGlowBtnSmall}>
                  JSONダウンロード
                </button>
                <label style={{ ...styles.pillBtn(false), cursor: "pointer" }}>
                  JSON読込復元
                  <input type="file" accept="application/json" onChange={importBackupJson} style={{ display: "none" }} />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

{showApiSetupModal && !(aiConfig && aiConfig.userApiKey && aiConfig.userApiKey.trim()) && (
  <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
    <div style={{ width: "100%", maxWidth: 400, borderRadius: 16, padding: 18, background: "#0f172a", color: "#f8fafc", border: "1px solid rgba(148,163,184,0.35)", boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
      <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>🔑 APIキーの初期設定</div>
      <div style={{ fontSize: 12, color: "#cbd5e1", lineHeight: 1.5, marginBottom: 12 }}>
        AI読取・レーン分析を使う場合はAPIキーを入力してください。保存すると次回からこの画面は表示されません。
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 10 }}>
        <button type="button" onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...aiConfig, provider: "gemini" } }))} style={styles.pillBtn(aiConfig.provider !== "chatgpt")}>Gemini API</button>
        <button type="button" onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...aiConfig, provider: "chatgpt" } }))} style={styles.pillBtn(aiConfig.provider === "chatgpt")}>OpenAI API</button>
      </div>
      <input
        type="password"
        value={apiKeyDraft}
        onChange={(e) => setApiKeyDraft(e.target.value)}
        placeholder={aiConfig.provider === "chatgpt" ? "sk-... (OpenAI APIキー)" : "AIza... (Gemini APIキー)"}
        style={{ ...styles.input, width: "100%", boxSizing: "border-box", marginBottom: 12 }}
      />
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button type="button" onClick={() => setShowApiSetupModal(false)} style={styles.pillBtn(false)}>あとで設定</button>
        <button
          type="button"
          onClick={() => {
            const trimmed = apiKeyDraft.trim();
            if (!trimmed) return;
            try {
              if (typeof writeSavedApiKey === "function") writeSavedApiKey(aiConfig.provider || "gemini", trimmed);
            } catch (e) {}
            setState((prev) => ({ ...prev, aiConfig: { ...aiConfig, userApiKey: trimmed } }));
            setShowApiSetupModal(false);
          }}
          style={styles.primaryGlowBtnSmall}
        >保存して始める</button>
      </div>
    </div>
  </div>
)}

{!dismissedApiModal && !String((state && state.aiConfig && state.aiConfig.userApiKey) || "").trim() && (
  <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
    <div style={{ width: "100%", maxWidth: 380, borderRadius: 16, padding: 18, background: ui.cardBg, color: ui.text, border: `1px solid ${ui.cardBorder}`, boxShadow: "0 14px 36px rgba(0,0,0,0.32)" }}>
      <div style={{ fontSize: 15, fontWeight: 800, color: ui.text, marginBottom: 6 }}>🔑 AI連携（APIキー）の設定</div>
      <div style={{ fontSize: 12, color: ui.textMuted, lineHeight: 1.5, marginBottom: 12 }}>AI読取・レーン分析を使う場合はAPIキーを入力してください。保存後は次回から表示されません。</div>
      <input type="password" value={apiKeyDraft} onChange={(e) => setApiKeyDraft(e.target.value)} placeholder="APIキーを入力" style={{ ...styles.input, width: "100%", boxSizing: "border-box", marginBottom: 12 }} />
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button type="button" onClick={() => setDismissedApiModal(true)} style={styles.pillBtn(false)}>あとで</button>
        <button type="button" onClick={() => { const k = apiKeyDraft.trim(); if (!k) return; try { if (typeof writeSavedApiKey === "function") writeSavedApiKey((state?.aiConfig?.provider) || "gemini", k); } catch (e) {} setState((prev) => ({ ...prev, aiConfig: { ...(prev.aiConfig || {}), userApiKey: k } })); setDismissedApiModal(true); }} style={styles.primaryGlowBtnSmall}>保存</button>
      </div>
    </div>
  </div>
)}
<nav style={styles.bottomNav}>
        {TABS.map((t) => {
          const active = state.activeTab === t.id;
            const isHomeTab = t.id === "home" || t.label === "ホーム";
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                background: "transparent",
                border: "none",
                color: active ? ui.accent : ui.textMuted,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                cursor: "pointer",
                padding: "4px 0",
              }}
            >
              <span
                    style={
                      isHomeTab
                        ? {
                            width: 40,
                            height: 40,
                            borderRadius: "50%",
                            background: active ? "#e11d48" : "#f43f5e",
                            color: "#ffffff",
                            border: "2px solid rgba(255,255,255,0.92)",
                            boxShadow: "0 4px 14px rgba(244, 63, 94, 0.55)",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 20,
                            marginTop: -10,
                          }
                        : { fontSize: 18 }
                    }
                  >
                    {t.icon}
                  </span>
              <span style={{ fontSize: 10, fontWeight: active ? 800 : 500 }}>{t.label}</span>
              {isHomeTab && (
                <span style={{ position: "absolute", inset: -3, borderRadius: 14, border: "2px solid #38bdf8", boxShadow: "0 0 12px rgba(56,189,248,0.55)", pointerEvents: "none" }} />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}