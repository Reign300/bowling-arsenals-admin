import React, { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "bowling_locker_state_v5";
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
  サンブリッジ系: ["BRUNSWICK", "HAMMER", "RADICAL", "DV8", "EBONITE", "TRACK"],
};

const ALL_MAKERS = [
  "STORM",
  "ROTO GRIP",
  "900GLOBAL",
  "MOTIV",
  "BRUNSWICK",
  "HAMMER",
  "RADICAL",
  "DV8",
  "EBONITE",
  "TRACK",
  "COLUMBIA 300",
  "PRO-am",
  "NANODESU",
];

const EXTERNAL_LINKS = [
  { name: "ABS ボール一覧", url: "https://www.absbowling.co.jp/product-category/cat01/" },
  { name: "HI-SP ボール一覧", url: "https://hi-sp.co.jp/product-category/ball/" },
  { name: "サンブリッジ ボール一覧", url: "https://www.sunbridge-group.com/product/product_cat/ball/" },
  { name: "Gemini Web", url: "https://gemini.google.com/" },
  { name: "ChatGPT Web", url: "https://chatgpt.com/" },
];

const COVER_BADGE_COLORS = {
  ポリ: { bg: "#1e3a5f", text: "#93c5fd", border: "#3b82f6" },
  ウレタン: { bg: "#422006", text: "#fcd34d", border: "#f59e0b" },
  ソリッド: { bg: "#451a1a", text: "#fca5a5", border: "#ef4444" },
  ハイブリッド: { bg: "#064e3b", text: "#6ee7b7", border: "#10b981" },
  パール: { bg: "#311042", text: "#d8b4fe", border: "#a855f7" },
};

// ABS / HI-SP / サンブリッジ 各系統の事前カタログ
const DEFAULT_CATALOG = [
  // --- HI-SP系 (STORM / ROTO GRIP) ---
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
    surface: "3000番アブラロン",
    rg: 2.48,
    diff: 0.051,
    coreStrength: 8.2,
    backendCut: 6.4,
    imageUrl: "",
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
    surface: "4000番アブラロン",
    rg: 2.48,
    diff: 0.053,
    coreStrength: 8.7,
    backendCut: 7.8,
    imageUrl: "",
  },
  {
    id: "cat_hisp_3",
    name: "マーベル・マックス・ピンク",
    enName: "MARVEL MAXX PINK",
    maker: "STORM",
    distributor: "ハイスポーツ系",
    releaseYm: "定番",
    type: "対称",
    coverCategory: "パール",
    coverName: "R2S Pearl Reactive",
    surface: "1500番ポリッシュ",
    rg: 2.5,
    diff: 0.04,
    coreStrength: 6.0,
    backendCut: 8.2,
    imageUrl: "",
  },
  {
    id: "cat_hisp_4",
    name: "アテンション B/P",
    enName: "ATTENTION B/P",
    maker: "ROTO GRIP",
    distributor: "ハイスポーツ系",
    releaseYm: "2026/12",
    type: "非対称",
    coverCategory: "パール",
    coverName: "V-R1 Pearl Reactive",
    surface: "リアクタグロス",
    rg: 2.5,
    diff: 0.053,
    coreStrength: 8.4,
    backendCut: 8.9,
    imageUrl: "",
  },
  {
    id: "cat_hisp_5",
    name: "アイドル・スター",
    enName: "IDOL STAR",
    maker: "ROTO GRIP",
    distributor: "ハイスポーツ系",
    releaseYm: "2026/12",
    type: "対称",
    coverCategory: "ソリッド",
    coverName: "V-R1 Solid Reactive",
    surface: "2000番アブラロン",
    rg: 2.49,
    diff: 0.052,
    coreStrength: 7.8,
    backendCut: 6.0,
    imageUrl: "",
  },
  // --- ABS系 (MOTIV / 900GLOBAL / NANODESU / COLUMBIA 300 / PRO-am) ---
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
    surface: "3000番",
    rg: 2.49,
    diff: 0.046,
    coreStrength: 6.8,
    backendCut: 7.5,
    imageUrl: "",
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
    surface: "4000番",
    rg: 2.48,
    diff: 0.034,
    coreStrength: 6.2,
    backendCut: 5.8,
    imageUrl: "",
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
    surface: "1000番",
    rg: 2.57,
    diff: 0.013,
    coreStrength: 3.6,
    backendCut: 3.4,
    imageUrl: "",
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
    surface: "2000番",
    rg: 2.47,
    diff: 0.054,
    coreStrength: 9.0,
    backendCut: 6.6,
    imageUrl: "",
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
    surface: "3000番",
    rg: 2.5,
    diff: 0.048,
    coreStrength: 7.1,
    backendCut: 7.7,
    imageUrl: "",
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
    surface: "2000番",
    rg: 2.49,
    diff: 0.044,
    coreStrength: 7.2,
    backendCut: 6.3,
    imageUrl: "",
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
    surface: "ポリッシュ",
    rg: 2.75,
    diff: 0.028,
    coreStrength: 1.8,
    backendCut: 1.5,
    imageUrl: "",
  },
  // --- サンブリッジ系 (BRUNSWICK / HAMMER / RADICAL / DV8 / EBONITE / TRACK) ---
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
    surface: "2000番",
    rg: 2.5,
    diff: 0.058,
    coreStrength: 8.8,
    backendCut: 7.2,
    imageUrl: "",
  },
  {
    id: "cat_sb_2",
    name: "パープル・ハンマー・パール・ウレタン",
    enName: "PURPLE HAMMER PEARL URETHANE",
    maker: "HAMMER",
    distributor: "サンブリッジ系",
    releaseYm: "定番",
    type: "対称",
    coverCategory: "ウレタン",
    coverName: "Pearl Urethane",
    surface: "1500番ポリッシュ",
    rg: 2.65,
    diff: 0.015,
    coreStrength: 3.2,
    backendCut: 4.5,
    imageUrl: "",
  },
  {
    id: "cat_sb_3",
    name: "メズマライズ",
    enName: "MESMERIZE",
    maker: "BRUNSWICK",
    distributor: "サンブリッジ系",
    releaseYm: "定番",
    type: "非対称",
    coverCategory: "ソリッド",
    coverName: "HK22 - Evolution Solid",
    surface: "2000番",
    rg: 2.48,
    diff: 0.054,
    coreStrength: 8.6,
    backendCut: 7.0,
    imageUrl: "",
  },
  {
    id: "cat_sb_4",
    name: "コンスピラシー・パール",
    enName: "CONSPIRACY PEARL",
    maker: "RADICAL",
    distributor: "サンブリッジ系",
    releaseYm: "定番",
    type: "非対称",
    coverCategory: "パール",
    coverName: "HK22 Pearl",
    surface: "500/1000/1500/Factory",
    rg: 2.51,
    diff: 0.052,
    coreStrength: 7.6,
    backendCut: 8.6,
    imageUrl: "",
  },
  {
    id: "cat_sb_5",
    name: "トラブルメーカー・パール",
    enName: "TROUBLEMAKER PEARL",
    maker: "DV8",
    distributor: "サンブリッジ系",
    releaseYm: "定番",
    type: "対称",
    coverCategory: "パール",
    coverName: "HK22 Pearl",
    surface: "500/1000/1500/Factory",
    rg: 2.53,
    diff: 0.043,
    coreStrength: 5.8,
    backendCut: 8.0,
    imageUrl: "",
  },
  {
    id: "cat_sb_6",
    name: "セオレム・パール",
    enName: "THEOREM PEARL",
    maker: "EBONITE",
    distributor: "サンブリッジ系",
    releaseYm: "定番",
    type: "対称",
    coverCategory: "パール",
    coverName: "HK22 Pearl",
    surface: "500/1000/1500/Factory",
    rg: 2.49,
    diff: 0.05,
    coreStrength: 6.7,
    backendCut: 8.5,
    imageUrl: "",
  },
  {
    id: "cat_sb_7",
    name: "マキナ・ソリッド",
    enName: "MAKHINA SOLID",
    maker: "TRACK",
    distributor: "サンブリッジ系",
    releaseYm: "定番",
    type: "非対称",
    coverCategory: "ソリッド",
    coverName: "HK22 Solid",
    surface: "2000番",
    rg: 2.49,
    diff: 0.055,
    coreStrength: 8.3,
    backendCut: 6.8,
    imageUrl: "",
  },
];

const INITIAL_NEWS = [
  {
    id: "n1",
    date: "2026-12-02",
    title: "ボウリングニュース＆コンディション情報",
    source: "ホーム",
    summary: "ABS・HI-SP・サンブリッジの事前ボールカタログを搭載済み。メンテ周期もホームから変更できます。",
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

function createEmptyGameEntries() {
  const obj = {};
  ADJUST_ROWS.forEach((r) => {
    obj[r] = { ballNo: "", pos: "", spat: "", hook: "", pin: "", note: "" };
  });
  return obj;
}

function createEmptyGameSlot() {
  return {
    mode: "total",
    totalScore: "",
    frames: Array.from({ length: 10 }, () => ({ b1: "", b2: "", b3: "" })),
    pinFrames: Array.from({ length: 10 }, () => ({
      standing1: [],
      standing2: [],
      isStrike: false,
      isSpare: false,
    })),
  };
}

function calcGameScore(game) {
  if (!game) return 0;
  if (game.mode === "total") return Number(game.totalScore) || 0;
  if (game.mode === "frames") {
    return (game.frames || []).reduce(
      (sum, f) => sum + (Number(f.b1) || 0) + (Number(f.b2) || 0) + (Number(f.b3) || 0),
      0
    );
  }
  return (game.pinFrames || []).reduce((sum, pf) => {
    const s1 = Array.isArray(pf.standing1) ? pf.standing1.length : 0;
    const s2 = Array.isArray(pf.standing2) ? pf.standing2.length : 0;
    const k1 = 10 - s1;
    const k2 = pf.isSpare ? s1 : Math.max(0, s1 - s2);
    return sum + k1 + k2;
  }, 0);
}

const DEFAULT_STATE = {
  activeTab: "stats",
  targetAverage: 200,
  maintThresholds: { polish: 15, oilPull: 30, resurface: 90 },
  aiConfig: {
    mode: "local_first", // "local_first" | "external_gemini" | "external_chatgpt"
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
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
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
      balls: Array.isArray(parsed.balls) ? parsed.balls : [],
      catalog: Array.isArray(parsed.catalog) && parsed.catalog.length ? parsed.catalog : DEFAULT_CATALOG,
      drillSheet: { ...DEFAULT_STATE.drillSheet, ...(parsed.drillSheet || {}) },
    };
    return applyDailyResetIfNeeded(merged);
  } catch {
    return DEFAULT_STATE;
  }
}

function saveToIndexedDb(dataObj) {
  try {
    if (!("indexedDB" in window)) return;
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(dataObj, "main_state");
    };
  } catch {
    // ignore
  }
}

function loadFromIndexedDb(onLoaded) {
  try {
    if (!("indexedDB" in window)) return;
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction(IDB_STORE, "readonly");
      const getReq = tx.objectStore(IDB_STORE).get("main_state");
      getReq.onsuccess = () => {
        if (getReq.result) {
          onLoaded(applyDailyResetIfNeeded(getReq.result));
        }
      };
    };
  } catch {
    // ignore
  }
}

function compressImageDataUrl(file, maxSize = 1024, quality = 0.72) {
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

// 各入力項目にワンタップで文字を消せる「×」ボタン付き入力コンポーネント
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
          border: "1px solid #334155",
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
    // 上部の靄（白っぽい放射グラデーション）を解消したクリアな濃紺背景
    background: "linear-gradient(180deg, #070d19 0%, #0a1222 25%, #050912 100%)",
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

  // 成績タブ状態
  const [statsScope, setStatsScope] = useState("all");
  const [showTargetPicker, setShowTargetPicker] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [listMode, setListMode] = useState("folder");
  const [recType, setRecType] = useState("practice");
  const [recDate, setRecDate] = useState(getTodayStr());
  const [recVenue, setRecVenue] = useState("");
  const [gamesList, setGamesList] = useState([createEmptyGameSlot()]);
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [pinThrowStep, setPinThrowStep] = useState(1);
  const [selectedBallIds, setSelectedBallIds] = useState([]);
  const [recMemo, setRecMemo] = useState("");

  // アーセナル＆ボール追加モーダル
  const [laneSortPreset, setLaneSortPreset] = useState("house");
  const [arsenalSubSection, setArsenalSubSection] = useState("balls");
  const [showAddBallModal, setShowAddBallModal] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [modalMaker, setModalMaker] = useState("ALL");
  const [modalCore, setModalCore] = useState("ALL");
  const [modalCover, setModalCover] = useState("ALL");
  const [pickingBall, setPickingBall] = useState(null);
  const [pickWeight, setPickWeight] = useState("15P");
  const [pickSurface, setPickSurface] = useState("");
  const [pickIsSub, setPickIsSub] = useState(false);

  // AI・カタログ管理
  const [aiBusy, setAiBusy] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [syncDistributor, setSyncDistributor] = useState("ABS系");

  // ツール＆2025〜2030カレンダー
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(12);
  const [selectedDay, setSelectedDay] = useState(2);
  const [venueForm, setVenueForm] = useState({ name: "", lanes: "", oilMemo: "" });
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
          return { ...DEFAULT_STATE, ...idbState, activeTab: normalizeTabId(idbState.activeTab) };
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

  // アジャストシートのスコアを成績タブへ自動保存・同期する関数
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
    const parts = String(newDate).split("-");
    if (parts.length === 3) {
      const y = Number(parts[0]);
      const m = Number(parts[1]);
      const d = Number(parts[2]);
      if (y >= 2025 && y <= 2030) setCalYear(y);
      if (m >= 1 && m <= 12) setCalMonth(m);
      if (d >= 1 && d <= 31) setSelectedDay(d);
    }
  };

  // 前のゲームへ戻る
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
    setAiMessage(`Game ${prevGame} へ戻りました（日付・パターン・ボールは維持）。`);
  };

  // 次のゲームへめくる（＋現在のスコアを成績へ自動保存）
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
    setAiMessage(`Game ${curG} を成績へ自動保存し、Game ${nextGame} へめくりました。`);
  };

  // 保存ボタン押下時も成績へ自動保存＆履歴保存
  const saveAdjustSheetToHistory = () => {
    const curG = Number(draft.gameNo) || 1;
    syncAdjustScoreToStats(draft.date, draft.center, curG, Number(draft.score));
    const record = {
      id: `adj_${Date.now()}`,
      ...draft,
    };
    setState((prev) => ({
      ...prev,
      adjustSheets: [record, ...prev.adjustSheets],
    }));
    setAiMessage(`Game ${curG} のアジャスト記録を保存し、成績へ自動反映しました。`);
  };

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
    return { filtered, allScores, totalGames, avg, high, diffToTarget };
  }, [state.sessions, statsScope, state.targetAverage]);

  const ballStatsMap = useMemo(() => {
    const map = {};
    state.balls.forEach((b) => {
      map[b.id] = { games: Number(b.totalGames || 0), scoreSum: 0, scoredGames: 0 };
    });
    state.sessions.forEach((ses) => {
      const validScores = (ses.scores || []).map(Number).filter((n) => !Number.isNaN(n) && n > 0);
      const sesAvg = validScores.length
        ? validScores.reduce((a, b) => a + b, 0) / validScores.length
        : null;
      (ses.usedBallIds || []).forEach((bId) => {
        if (!map[bId]) map[bId] = { games: 0, scoreSum: 0, scoredGames: 0 };
        if (sesAvg !== null && validScores.length) {
          map[bId].scoreSum += sesAvg * validScores.length;
          map[bId].scoredGames += validScores.length;
        }
      });
    });
    return map;
  }, [state.balls, state.sessions]);

  const handleScoreImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiBusy(true);
    setAiMessage("画像を圧縮して解析中...");
    try {
      const { base64, mimeType } = await compressImageDataUrl(file, 1024, 0.72);
      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "score_image",
          provider: state.aiConfig.mode === "external_chatgpt" ? "chatgpt" : "gemini",
          userApiKey: state.aiConfig.userApiKey,
          imageBase64: base64,
          mimeType,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "読取失敗");
      const d = json.data || {};
      if (Array.isArray(d.scores) && d.scores.length > 0) {
        setGamesList(
          d.scores.map((sc) => ({
            ...createEmptyGameSlot(),
            mode: "total",
            totalScore: String(sc),
          }))
        );
        setActiveGameIdx(0);
      }
      if (d.venueHint) setRecVenue(d.venueHint);
      setAiMessage(`読取完了（${json.model}）`);
    } catch (err) {
      setAiMessage(`読取エラー: ${err.message}`);
    } finally {
      setAiBusy(false);
      e.target.value = "";
    }
  };

  const updateActiveGame = (updater) => {
    setGamesList((prev) => prev.map((g, idx) => (idx === activeGameIdx ? updater(g) : g)));
  };

  const toggleStandingPin = (frameIdx, pinNum) => {
    updateActiveGame((g) => {
      const copyFrames = [...g.pinFrames];
      const cur = copyFrames[frameIdx] || { standing1: [], standing2: [], isStrike: false, isSpare: false };
      if (pinThrowStep === 1) {
        const exists = cur.standing1.includes(pinNum);
        const nextS1 = exists
          ? cur.standing1.filter((p) => p !== pinNum)
          : [...cur.standing1, pinNum].sort((a, b) => a - b);
        copyFrames[frameIdx] = {
          ...cur,
          standing1: nextS1,
          standing2: cur.standing2.filter((p) => nextS1.includes(p)),
          isStrike: nextS1.length === 0,
        };
      } else {
        if (!cur.standing1.includes(pinNum)) return g;
        const exists = cur.standing2.includes(pinNum);
        const nextS2 = exists
          ? cur.standing2.filter((p) => p !== pinNum)
          : [...cur.standing2, pinNum].sort((a, b) => a - b);
        copyFrames[frameIdx] = {
          ...cur,
          standing2: nextS2,
          isSpare: cur.standing1.length > 0 && nextS2.length === 0,
        };
      }
      return { ...g, pinFrames: copyFrames };
    });
  };

  const handleSaveSession = (e) => {
    e.preventDefault();
    const computedScores = gamesList.map((g) => calcGameScore(g)).filter((n) => n > 0 && n <= 300);
    if (!computedScores.length) return;
    const gameCount = computedScores.length;
    const usedIds = [...selectedBallIds];

    const newSession = {
      id: `ses_${Date.now()}`,
      date: recDate,
      type: recType,
      venue: recVenue.trim() || "センター未設定",
      scores: computedScores,
      totalGames: gameCount,
      usedBallIds: usedIds,
      memo: recMemo.trim(),
    };

    setState((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions],
      balls: prev.balls.map((b) =>
        usedIds.includes(b.id)
          ? {
              ...b,
              gamesSinceMaint: Number(b.gamesSinceMaint || 0) + gameCount,
              totalGames: Number(b.totalGames || 0) + gameCount,
            }
          : b
      ),
    }));

    setGamesList([createEmptyGameSlot()]);
    setActiveGameIdx(0);
    setRecMemo("");
    setShowRecordForm(false);
  };

  const handleMaintenanceAction = (ballId, actionLabel, resetCounter = true) => {
    const targetBall = state.balls.find((b) => b.id === ballId);
    if (!targetBall) return;
    setState((prev) => ({
      ...prev,
      balls: prev.balls.map((b) =>
        b.id === ballId
          ? {
              ...b,
              gamesSinceMaint: resetCounter ? 0 : b.gamesSinceMaint,
              lastMaintType: actionLabel,
            }
          : b
      ),
      maintLogs: [
        {
          id: `m_${Date.now()}`,
          date: getTodayStr(),
          ballId,
          ballName: targetBall.name,
          action: actionLabel,
          gamesAtAction: targetBall.gamesSinceMaint,
        },
        ...prev.maintLogs,
      ],
    }));
  };

  const createLocalFallbackBalls = (q) => {
    const clean = q.trim();
    const upper = clean.toUpperCase();
    let maker = "STORM";
    if (upper.includes("VENOM") || upper.includes("TANK") || upper.includes("MOTIV") || clean.includes("ベノム") || clean.includes("タンク")) {
      maker = "MOTIV";
    } else if (upper.includes("WIDOW") || upper.includes("HAMMER") || clean.includes("ウィドー") || clean.includes("ハンマー")) {
      maker = "HAMMER";
    } else if (upper.includes("ROTO") || clean.includes("ロト")) {
      maker = "ROTO GRIP";
    }
    return [
      {
        id: `cat_loc_${Date.now()}`,
        name: clean,
        enName: upper,
        maker,
        distributor: maker === "MOTIV" ? "ABS系" : maker === "HAMMER" ? "サンブリッジ系" : "ハイスポーツ系",
        releaseYm: "2026",
        type: "対称",
        coverCategory: "ハイブリッド",
        coverName: "事前カタログ未掲載モデル",
        surface: "箱出し",
        rg: 2.5,
        diff: 0.045,
        coreStrength: 7.0,
        backendCut: 7.0,
        imageUrl: "",
      },
    ];
  };

  const searchBallWithFallback = async (keyword) => {
    const q = keyword.trim();
    if (!q) return;

    const hits = state.catalog.filter(
      (c) =>
        c.name.toLowerCase().includes(q.toLowerCase()) ||
        (c.enName || "").toLowerCase().includes(q.toLowerCase()) ||
        (c.maker || "").toLowerCase().includes(q.toLowerCase())
    );
    if (state.aiConfig.mode === "local_first") {
      if (hits.length > 0) {
        setAiMessage(`事前カタログから${hits.length}件ヒットしました`);
        return;
      }
      const fallback = createLocalFallbackBalls(q);
      setState((prev) => ({ ...prev, catalog: [...fallback, ...prev.catalog] }));
      setAiMessage(`「${q}」を候補に追加しました（AIエラーなし）。`);
      return;
    }

    setAiBusy(true);
    setAiMessage(`外部AIで「${q}」を検索中...`);
    try {
      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "ball_lookup",
          provider: state.aiConfig.mode === "external_chatgpt" ? "chatgpt" : "gemini",
          userApiKey: state.aiConfig.userApiKey,
          query: q,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "APIエラー");
      const fetched = (json.balls || []).map((b, idx) => ({
        id: `cat_${Date.now()}_${idx}`,
        name: b.name || q,
        enName: b.enName || "",
        maker: b.maker || "STORM",
        distributor: b.distributor || "",
        releaseYm: b.releaseYm || "",
        type: b.type || "対称",
        coverCategory: b.coverCategory || "ハイブリッド",
        coverName: b.coverName || "",
        surface: b.surface || "箱出し",
        rg: Number(b.rg) || 2.5,
        diff: Number(b.diff) || 0.045,
        coreStrength: Number(b.coreStrength) || 7.0,
        backendCut: Number(b.backendCut) || 7.0,
        imageUrl: b.imageUrl || "",
      }));
      setState((prev) => {
        const names = new Set(prev.catalog.map((x) => x.name));
        return { ...prev, catalog: [...fetched.filter((x) => !names.has(x.name)), ...prev.catalog] };
      });
      setAiMessage(`取得完了（${json.model}）`);
    } catch {
      const fallback = createLocalFallbackBalls(q);
      setState((prev) => ({ ...prev, catalog: [...fallback, ...prev.catalog] }));
      setAiMessage("外部AIエラーのため、事前カタログ／ローカル補完を表示しました。");
    } finally {
      setAiBusy(false);
    }
  };

  const handleCatalogSync = async () => {
    setAiBusy(true);
    setAiMessage(`${syncDistributor}のモデルを取得中...`);
    try {
      const excludeNames = state.catalog.map((c) => c.name);
      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "catalog_sync",
          provider: state.aiConfig.mode === "external_chatgpt" ? "chatgpt" : "gemini",
          userApiKey: state.aiConfig.userApiKey,
          distributor: syncDistributor,
          excludeNames,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "同期失敗");
      const added = (json.balls || [])
        .filter((b) => b?.name && !excludeNames.includes(b.name))
        .map((b, idx) => ({
          id: `cat_${Date.now()}_${idx}`,
          name: b.name,
          enName: b.enName || "",
          maker: b.maker || "STORM",
          distributor: b.distributor || syncDistributor,
          releaseYm: b.releaseYm || "",
          type: b.type || "対称",
          coverCategory: b.coverCategory || "ハイブリッド",
          coverName: b.coverName || "",
          surface: b.surface || "箱出し",
          rg: Number(b.rg) || 2.5,
          diff: Number(b.diff) || 0.045,
          coreStrength: Number(b.coreStrength) || 7.0,
          backendCut: Number(b.backendCut) || 7.0,
          imageUrl: b.imageUrl || "",
        }));
      setState((prev) => ({ ...prev, catalog: [...added, ...prev.catalog] }));
      setAiMessage(`${added.length}件追加しました（${json.model}）`);
    } catch (err) {
      setAiMessage(`外部AIエラー（${err.message}）。事前カタログから選択できます。`);
    } finally {
      setAiBusy(false);
    }
  };

  const copyPromptForExternalAi = async () => {
    const promptText =
      "ボウリングボール「〇〇」のメーカー、コア種別（対称/非対称/スペア）、カバー種別（ソリッド/ハイブリッド/パール/ウレタン/ポリ）、RG、Diffを教えてください。";
    try {
      await navigator.clipboard.writeText(promptText);
      setAiMessage("プロンプトをコピーしました。");
    } catch {
      setAiMessage("コピーできませんでした。");
    }
  };

  const confirmAddBallToArsenal = () => {
    if (!pickingBall) return;
    setState((prev) => ({
      ...prev,
      balls: [
        ...prev.balls,
        {
          id: `b_${Date.now()}`,
          slot: prev.balls.length + 1,
          name: pickingBall.name,
          enName: pickingBall.enName || "",
          maker: pickingBall.maker,
          distributor: pickingBall.distributor || "",
          weight: pickWeight,
          coreType: pickingBall.type || "対称",
          coverCategory: pickingBall.coverCategory || "ハイブリッド",
          coverName: pickingBall.coverName || "",
          surface: pickSurface.trim() || pickingBall.surface || "箱出し",
          rg: pickingBall.rg ?? 2.5,
          diff: pickingBall.diff ?? 0.045,
          isSpare: pickingBall.type === "スペア" || pickingBall.coverCategory === "ポリ",
          isSub: pickIsSub,
          gamesSinceMaint: 0,
          totalGames: 0,
          lastMaintType: "新規登録",
          coreStrength: pickingBall.coreStrength ?? 7.0,
          backendCut: pickingBall.backendCut ?? 7.0,
          imageUrl: pickingBall.imageUrl || "",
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
    const list = [...state.balls];
    if (laneSortPreset === "long") return list.sort((a, b) => Number(b.coreStrength || 0) - Number(a.coreStrength || 0));
    if (laneSortPreset === "short") return list.sort((a, b) => Number(a.coreStrength || 0) - Number(b.coreStrength || 0));
    if (laneSortPreset === "medium") {
      return list.sort(
        (a, b) =>
          Number(b.coreStrength || 0) + Number(b.backendCut || 0) - (Number(a.coreStrength || 0) + Number(a.backendCut || 0))
      );
    }
    return list.sort((a, b) => Number(b.backendCut || 0) - Number(a.backendCut || 0));
  }, [state.balls, laneSortPreset]);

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
      const next = applyDailyResetIfNeeded({ ...DEFAULT_STATE, ...parsed, activeTab: normalizeTabId(parsed.activeTab) });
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
  const currentGameScore = calcGameScore(currentGame);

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
            ⚙ カタログ・AI
          </button>
        </header>

        {/* ================= 1. 成績タブ ================= */}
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
                <strong style={{ fontSize: 15 }}>スコア記録</strong>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>HIGH: {scopedStats.high ?? "-"}</span>
              </div>

              {!showRecordForm ? (
                <button type="button" onClick={() => setShowRecordForm(true)} style={styles.primaryGlowBtn}>
                  ゲームを記録する
                </button>
              ) : (
                <form onSubmit={handleSaveSession} style={{ display: "grid", gap: 10 }}>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                    <button type="button" onClick={() => setRecType("tournament")} style={styles.pillBtn(recType === "tournament")}>
                      競技会
                    </button>
                    <button type="button" onClick={() => setRecType("practice")} style={styles.pillBtn(recType === "practice")}>
                      練習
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
                      🖼 フォルダ
                      <input type="file" accept="image/*" disabled={aiBusy} onChange={handleScoreImageUpload} style={{ display: "none" }} />
                    </label>
                    <label style={{ ...styles.pillBtn(false), cursor: "pointer" }}>
                      📷 撮影
                      <input type="file" accept="image/*" capture="environment" disabled={aiBusy} onChange={handleScoreImageUpload} style={{ display: "none" }} />
                    </label>
                  </div>

                  {aiMessage && <div style={{ fontSize: 12, color: "#38bdf8" }}>{aiMessage}</div>}

                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {gamesList.map((_, idx) => (
                          <button key={idx} type="button" onClick={() => setActiveGameIdx(idx)} style={styles.pillBtn(activeGameIdx === idx)}>
                            {idx + 1}G ({calcGameScore(gamesList[idx])})
                          </button>
                        ))}
                      </div>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button
                          type="button"
                          onClick={() => {
                            setGamesList((prev) => [...prev, createEmptyGameSlot()]);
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
                        { id: "frames", label: "各フレーム" },
                        { id: "pins", label: "ピン残り入力" },
                      ].map((m) => (
                        <button key={m.id} type="button" onClick={() => updateActiveGame((g) => ({ ...g, mode: m.id }))} style={styles.segmentBtn(currentGame.mode === m.id)}>
                          {m.label}
                        </button>
                      ))}
                    </div>

                    {currentGame.mode === "total" && (
                      <div style={styles.innerBox}>
                        <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>{activeGameIdx + 1}G目 スコア</div>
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
                            <div style={{ fontSize: 10, color: "#94a3b8", textAlign: "center", marginBottom: 3 }}>{fIdx + 1}F</div>
                            <ClearableInput
                              type="number"
                              placeholder="1投"
                              value={fr.b1}
                              onChange={(e) => {
                                const copy = [...currentGame.frames];
                                copy[fIdx] = { ...copy[fIdx], b1: e.target.value };
                                updateActiveGame((g) => ({ ...g, frames: copy }));
                              }}
                              style={{ padding: "4px", fontSize: 12, textAlign: "center", marginBottom: 3 }}
                            />
                            <ClearableInput
                              type="number"
                              placeholder="2投"
                              value={fr.b2}
                              onChange={(e) => {
                                const copy = [...currentGame.frames];
                                copy[fIdx] = { ...copy[fIdx], b2: e.target.value };
                                updateActiveGame((g) => ({ ...g, frames: copy }));
                              }}
                              style={{ padding: "4px", fontSize: 12, textAlign: "center" }}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {currentGame.mode === "pins" && (
                      <div style={styles.innerBox}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                          <span style={{ fontSize: 12, color: "#cbd5e1", fontWeight: 700 }}>
                            残ピンをタップ（算出: {currentGameScore}点）
                          </span>
                          <div style={{ display: "flex", gap: 4 }}>
                            <button type="button" onClick={() => setPinThrowStep(1)} style={styles.pillBtn(pinThrowStep === 1)}>
                              1投目残ピン
                            </button>
                            <button type="button" onClick={() => setPinThrowStep(2)} style={styles.pillBtn(pinThrowStep === 2)}>
                              2投目残ピン
                            </button>
                          </div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 6 }}>
                          {currentGame.pinFrames.map((pf, fIdx) => {
                            const activeStanding = pinThrowStep === 1 ? pf.standing1 : pf.standing2;
                            return (
                              <div key={fIdx} style={{ background: "#060b14", border: "1px solid #1e2d4a", borderRadius: 8, padding: 6 }}>
                                <div style={{ fontSize: 10, color: "#94a3b8", textAlign: "center", marginBottom: 4 }}>
                                  {fIdx + 1}F ({pf.standing1.length ? `残${pf.standing1.join(",")}` : "X"})
                                </div>
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 2 }}>
                                  {[7, 8, 9, 10, 4, 5, 6, 2, 3, 1].map((p) => {
                                    const isStanding = activeStanding.includes(p);
                                    return (
                                      <button
                                        key={p}
                                        type="button"
                                        onClick={() => toggleStandingPin(fIdx, p)}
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
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: 12, color: "#cbd5e1", fontWeight: 700, marginBottom: 6 }}>
                      使ったボールを選択（累計Gへ加算）
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {state.balls.map((ball) => {
                        const active = selectedBallIds.includes(ball.id);
                        return (
                          <button
                            key={ball.id}
                            type="button"
                            onClick={() =>
                              setSelectedBallIds((prev) =>
                                prev.includes(ball.id) ? prev.filter((id) => id !== ball.id) : [...prev, ball.id]
                              )
                            }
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
                    <button type="button" onClick={() => setShowRecordForm(false)} style={{ ...styles.pillBtn(false), borderRadius: 12 }}>
                      閉じる
                    </button>
                    <button type="submit" style={styles.primaryGlowBtn}>
                      保存する ✓
                    </button>
                  </div>
                </form>
              )}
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
                        <div style={{ fontSize: 13, fontWeight: 700 }}>
                          📁 [{ses.type === "tournament" ? "競技会" : "練習"}] {ses.date} {ses.venue} ・ {ses.scores.length}G ・ AVG {sAvg}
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

        {/* ================= 2. アーセナルタブ ================= */}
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
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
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
                        const cumGames = ballStatsMap[b.id]?.games ?? Number(b.totalGames || 0);
                        const sinceG = Number(b.gamesSinceMaint || 0);
                        const remPolish = Math.max(0, Number(state.maintThresholds.polish || 15) - sinceG);
                        const remOil = Math.max(0, Number(state.maintThresholds.oilPull || 30) - sinceG);
                        const remResurf = Math.max(0, Number(state.maintThresholds.resurface || 90) - sinceG);
                        const badge = COVER_BADGE_COLORS[b.coverCategory] || COVER_BADGE_COLORS["ハイブリッド"];

                        return (
                          <div key={b.id} style={styles.innerBox}>
                            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                              <BallAvatar imageUrl={b.imageUrl} label={b.weight} size={48} />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                  <strong style={{ fontSize: 14 }}>{b.name}</strong>
                                  <button
                                    type="button"
                                    onClick={() => setState((prev) => ({ ...prev, balls: prev.balls.filter((x) => x.id !== b.id) }))}
                                    style={{ background: "transparent", border: "none", color: "#64748b", fontSize: 11, cursor: "pointer" }}
                                  >
                                    削除
                                  </button>
                                </div>
                                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginTop: 4 }}>
                                  <span style={{ fontSize: 10, padding: "1px 6px", borderRadius: 5, background: badge.bg, color: badge.text, border: `1px solid ${badge.border}` }}>
                                    {b.coverCategory}
                                  </span>
                                  <span style={{ fontSize: 12, color: "#38bdf8", fontWeight: 700 }}>
                                    累計 {cumGames}G（現周期 {sinceG}G）
                                  </span>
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

                                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>
                                  <button type="button" onClick={() => handleMaintenanceAction(b.id, "手磨き", true)} style={{ ...styles.pillBtn(false), padding: "3px 8px", fontSize: 11 }}>
                                    手磨き実施
                                  </button>
                                  <button type="button" onClick={() => handleMaintenanceAction(b.id, "オイル抜き", true)} style={{ ...styles.pillBtn(false), padding: "3px 8px", fontSize: 11 }}>
                                    オイル抜き実施
                                  </button>
                                  <button type="button" onClick={() => handleMaintenanceAction(b.id, "フルリサーフェス", true)} style={{ ...styles.pillBtn(false), padding: "3px 8px", fontSize: 11 }}>
                                    リサーフェス実施
                                  </button>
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
                  <strong style={{ fontSize: 15 }}>強さの地図（2D分析）</strong>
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
                          }}
                        >
                          {b.name}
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

        {/* ================= 3. ホームタブ ================= */}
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

        {/* ================= 4. ツールタブ ================= */}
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

            <div style={styles.card}>
              <strong style={{ fontSize: 15 }}>ボウリング場登録</strong>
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
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 6 }}>
                  <ClearableInput
                    placeholder="オイル傾向メモ"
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
                      setVenueForm({ name: "", lanes: "", oilMemo: "" });
                    }}
                  >
                    追加
                  </button>
                </div>
                {state.venues.map((v) => (
                  <div key={v.id} style={styles.innerBox}>
                    <strong style={{ fontSize: 13 }}>{v.name}</strong>（{v.lanes || "-"}L） {v.oilMemo && <span style={{ fontSize: 11, color: "#94a3b8" }}>/ {v.oilMemo}</span>}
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

        {/* ================= 5. アジャストタブ ================= */}
        {state.activeTab === "adjust" && (
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ ...styles.card, background: "#f8fafc", color: "#0f172a", border: "1px solid #cbd5e1" }}>
              {/* 前へ戻る / 次へめくる / 保存 */}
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

              {/* Date（成績・カレンダーと同期） */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, fontSize: 13, fontWeight: 700 }}>
                <span>Date:</span>
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) => handleAdjustDateChange(e.target.value)}
                  style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid #94a3b8", fontSize: 13 }}
                />
              </div>

              {/* Center */}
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

              {/* Pattern：長さ ft / オイル量 mm / スペース空けて 3 : 1 のように数字選択 */}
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
                <span>mm&nbsp;&nbsp;</span>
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

              {/* Ball ①〜④ */}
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

              {/* 【Game】・SCORE（変更時に成績へ自動保存） */}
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

              {/* F / Ball / Pos / Spat / Hook / Pin/Note */}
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
                              {Array.from({ length: 51 }, (_, n) => n).map((n) => (
                                <option key={n} value={String(n)}>{n}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding: 2 }}>
                            <select value={row.spat} onChange={(e) => setRowField("spat", e.target.value)} style={{ width: "100%", padding: 2, fontSize: 11 }}>
                              <option value="">-</option>
                              {Array.from({ length: 41 }, (_, n) => n).map((n) => (
                                <option key={n} value={String(n)}>{n}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding: 2 }}>
                            <select value={row.hook} onChange={(e) => setRowField("hook", e.target.value)} style={{ width: "100%", padding: 2, fontSize: 11 }}>
                              <option value="">-</option>
                              {Array.from({ length: 41 }, (_, n) => n).map((n) => (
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
          </div>
        )}
      </div>

      {/* ================= 右上「⚙ カタログ・AI」モーダル ================= */}
      {showAdminDrawer && (
        <div style={styles.modalBackdrop} onClick={() => setShowAdminDrawer(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 16 }}>カタログ・AI連携・保存管理</strong>
              <button type="button" onClick={() => setShowAdminDrawer(false)} style={styles.pillBtn(false)}>
                ✕ 閉じる
              </button>
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              <div style={styles.innerBox}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>AI連携モード</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...prev.aiConfig, mode: "local_first" } }))}
                    style={styles.pillBtn(state.aiConfig.mode === "local_first")}
                  >
                    事前カタログ・独自補完（推奨）
                  </button>
                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...prev.aiConfig, mode: "external_gemini" } }))}
                    style={styles.pillBtn(state.aiConfig.mode === "external_gemini")}
                  >
                    自分のGemini連携
                  </button>
                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...prev.aiConfig, mode: "external_chatgpt" } }))}
                    style={styles.pillBtn(state.aiConfig.mode === "external_chatgpt")}
                  >
                    自分のChatGPT連携
                  </button>
                </div>

                {state.aiConfig.mode !== "local_first" && (
                  <div style={{ display: "grid", gap: 6 }}>
                    <ClearableInput
                      type="password"
                      placeholder="APIキー（Gemini AIza... または OpenAI sk-...）"
                      value={state.aiConfig.userApiKey}
                      onChange={(e) =>
                        setState((prev) => ({ ...prev, aiConfig: { ...prev.aiConfig, userApiKey: e.target.value } }))
                      }
                    />
                    <button type="button" onClick={copyPromptForExternalAi} style={styles.pillBtn(false)}>
                      📋 Gemini / ChatGPT 用プロンプトをコピー
                    </button>
                  </div>
                )}
              </div>

              <div style={styles.innerBox}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>メーカーボール一覧・外部AI</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {EXTERNAL_LINKS.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" style={{ ...styles.pillBtn(false), textDecoration: "none" }}>
                      {l.name} ↗
                    </a>
                  ))}
                </div>
              </div>

              <div style={styles.innerBox}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>AIカタログ追加取得</div>
                <div style={{ display: "flex", gap: 6 }}>
                  <select value={syncDistributor} onChange={(e) => setSyncDistributor(e.target.value)} style={styles.input}>
                    {Object.keys(DISTRIBUTOR_GROUPS).map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  <button type="button" disabled={aiBusy} onClick={handleCatalogSync} style={styles.primaryGlowBtnSmall}>
                    取得
                  </button>
                </div>
                {aiMessage && <div style={{ fontSize: 12, color: "#38bdf8", marginTop: 6 }}>{aiMessage}</div>}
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

      {/* ================= ボール選択モーダル ================= */}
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
                  <BallAvatar imageUrl={pickingBall.imageUrl} label={pickingBall.maker.slice(0, 3)} size={48} />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>{pickingBall.name}</div>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>{pickingBall.maker} ・ RG {pickingBall.rg} ・ Diff {pickingBall.diff}</div>
                  </div>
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
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 6 }}>
                  <ClearableInput
                    placeholder="ボール名・メーカーで検索"
                    value={modalSearch}
                    onChange={(e) => setModalSearch(e.target.value)}
                  />
                  <button
                    type="button"
                    disabled={aiBusy || !modalSearch.trim()}
                    onClick={() => searchBallWithFallback(modalSearch)}
                    style={styles.primaryGlowBtnSmall}
                  >
                    検索・補完
                  </button>
                </div>

                {aiMessage && <div style={{ fontSize: 12, color: "#38bdf8" }}>{aiMessage}</div>}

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

                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8, marginTop: 4 }}>
                  {filteredModalCatalog.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setPickingBall(item);
                        setPickWeight("15P");
                        setPickSurface(item.surface || "箱出し");
                        setPickIsSub(false);
                      }}
                      style={{ ...styles.innerBox, textAlign: "center", cursor: "pointer" }}
                    >
                      <div style={{ display: "flex", justifyContent: "center" }}>
                        <BallAvatar imageUrl={item.imageUrl} label={item.maker.slice(0, 3)} size={48} />
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 800, marginTop: 6 }}>{item.name}</div>
                      <div style={{ fontSize: 11, color: "#94a3b8" }}>{item.maker} ・ {item.coverCategory}</div>
                      <div style={{ fontSize: 11, color: "#cbd5e1" }}>RG {item.rg} / Diff {item.diff}</div>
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