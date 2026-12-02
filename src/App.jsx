import React, { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "bowling_arsenal_app_v2";

const TABS = [
  { id: "stats", label: "成績", icon: "📊" },
  { id: "arsenal", label: "アーセナル", icon: "🎳" },
  { id: "home", label: "ホーム", icon: "🏠" },
  { id: "tools", label: "ツール", icon: "🧰" },
  { id: "catalog_ai_logs", label: "カタログ・AI", icon: "✨" },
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
  { name: "ABS（アメリカンボウリングサービス）", url: "https://www.absbowling.co.jp/" },
  { name: "HI-SP（ハイ・スポーツ社）", url: "https://hi-sp.co.jp/" },
  { name: "サンブリッジ（SUNBRIDGE）", url: "https://www.sunbridge-group.com/" },
];

const COVER_BADGE_COLORS = {
  ポリ: { bg: "#1e3a5f", text: "#93c5fd", border: "#3b82f6" },
  ウレタン: { bg: "#422006", text: "#fcd34d", border: "#f59e0b" },
  ソリッド: { bg: "#451a1a", text: "#fca5a5", border: "#ef4444" },
  ハイブリッド: { bg: "#064e3b", text: "#6ee7b7", border: "#10b981" },
  パール: { bg: "#311042", text: "#d8b4fe", border: "#a855f7" },
};

// 誰でも使えるよう標準カタログプリセットを用意（アーセナル初期値は空）
const DEFAULT_CATALOG = [
  {
    id: "cat_1",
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
    id: "cat_2",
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
    id: "cat_3",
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
  {
    id: "cat_4",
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
    id: "cat_5",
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
    id: "cat_6",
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
    id: "cat_7",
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
    id: "cat_8",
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
];

const INITIAL_NEWS = [
  {
    id: "n1",
    date: "2026-12-02",
    title: "アーセナル管理アプリへようこそ！",
    source: "ガイド",
    summary: "「アーセナル」タブの「+ ボールを追加」から各メーカーのボールを検索・選択して自分のロッカーに登録できます。",
  },
  {
    id: "n2",
    date: "2026-12-01",
    title: "メンテ周期管理：15G手磨き / 30Gジェル＋表面調整 / 90Gリサーフェス",
    source: "メンテガイド",
    summary: "スペアボールは拭き取りのみ対象。成績タブでゲーム記録時に使ったボールを選ぶと累計ゲーム数が自動加算されます。",
  },
];

const DEFAULT_STATE = {
  activeTab: "arsenal",
  targetAverage: 200,
  balls: [], // 初期は空！ユーザーが「+ ボールを追加」で登録していく
  shoes: [{ id: "s1", name: "メインシューズ", slide: "S8", heel: "H2", games: 0, memo: "" }],
  drillSheet: {
    span: "",
    fingerHole: "",
    thumbHole: "",
    pitch: "",
    balanceHole: "なし",
    memo: "",
  },
  sessions: [],
  maintLogs: [],
  catalog: DEFAULT_CATALOG,
  venues: [],
  tournaments: [],
  vouchers: [],
  finances: [],
  news: INITIAL_NEWS,
};

function normalizeTabId(tabId) {
  const valid = new Set(TABS.map((t) => t.id));
  return valid.has(tabId) ? tabId : "arsenal";
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      activeTab: normalizeTabId(parsed.activeTab),
      balls: Array.isArray(parsed.balls) ? parsed.balls : [],
      catalog: Array.isArray(parsed.catalog) && parsed.catalog.length ? parsed.catalog : DEFAULT_CATALOG,
      shoes: Array.isArray(parsed.shoes) && parsed.shoes.length ? parsed.shoes : DEFAULT_STATE.shoes,
      drillSheet: { ...DEFAULT_STATE.drillSheet, ...(parsed.drillSheet || {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function getMaintStatus(ball) {
  if (ball.isSpare) {
    return { color: "#94a3b8", label: "拭き取りのみ（周期対象外）" };
  }
  const g = Number(ball.gamesSinceMaint || 0);
  if (g >= 90) return { color: "#f87171", label: `90G到達：リサーフェス推奨（${g}G）` };
  if (g >= 30) return { color: "#fbbf24", label: `30G到達：ジェル＋表面調整推奨（${g}G）` };
  if (g >= 15) return { color: "#38bdf8", label: `15G目安：手磨き・反応確認（${g}G）` };
  return { color: "#34d399", label: `良好（${g}G / 次15G）` };
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.split(",")[1] || "";
      resolve({ base64, mimeType: file.type || "image/jpeg" });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function BallAvatar({ imageUrl, label, size = 48 }) {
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
    if (listRef.current) {
      listRef.current.scrollTop = idx * ITEM_H;
    }
  }, [numbers, value]);

  const handleScroll = () => {
    if (!listRef.current) return;
    const idx = Math.round(listRef.current.scrollTop / ITEM_H);
    const picked = numbers[Math.min(numbers.length - 1, Math.max(0, idx))];
    if (picked && picked !== value) {
      onChange(picked);
    }
  };

  return (
    <div style={styles.modalBackdrop} onClick={onClose}>
      <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <strong style={{ fontSize: 16 }}>目標アベレージをスクロール選択</strong>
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
    background: "radial-gradient(circle at top, #0f1c34 0%, #070d19 60%, #050912 100%)",
    color: "#f1f5f9",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Hiragino Kaku Gothic ProN', sans-serif",
    paddingBottom: 92,
  },
  container: {
    maxWidth: 680,
    margin: "0 auto",
    padding: "14px 14px 24px",
  },
  topHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  card: {
    background: "linear-gradient(180deg, #0f192d 0%, #0b1322 100%)",
    border: "1px solid #1e2d4a",
    borderRadius: 16,
    padding: 14,
    boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
  },
  innerBox: {
    background: "#080f1c",
    border: "1px solid #1b2842",
    borderRadius: 12,
    padding: 12,
  },
  segmentWrap: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    background: "#0b1322",
    border: "1px solid #1e2d4a",
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  segmentBtn: (active) => ({
    padding: "9px 6px",
    borderRadius: 9,
    border: "none",
    background: active ? "#17253f" : "transparent",
    color: active ? "#f8fafc" : "#94a3b8",
    fontWeight: active ? 700 : 500,
    fontSize: 13,
    cursor: "pointer",
  }),
  pillBtn: (active) => ({
    padding: "7px 14px",
    borderRadius: 999,
    border: active ? "1px solid #38bdf8" : "1px solid #233354",
    background: active ? "rgba(56, 189, 248, 0.16)" : "#0d1628",
    color: active ? "#38bdf8" : "#cbd5e1",
    fontWeight: 600,
    fontSize: 13,
    cursor: "pointer",
  }),
  primaryGlowBtn: {
    width: "100%",
    padding: "13px 16px",
    borderRadius: 12,
    border: "1px solid #38bdf8",
    background: "linear-gradient(180deg, #1d4ed8 0%, #173a9e 100%)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: 15,
    boxShadow: "0 0 18px rgba(56, 189, 248, 0.35)",
    cursor: "pointer",
  },
  primaryGlowBtnSmall: {
    padding: "7px 14px",
    borderRadius: 999,
    border: "1px solid #38bdf8",
    background: "linear-gradient(180deg, #1d4ed8 0%, #173a9e 100%)",
    color: "#fff",
    fontWeight: 700,
    fontSize: 13,
    cursor: "pointer",
  },
  input: {
    background: "#070d19",
    border: "1px solid #243454",
    borderRadius: 10,
    color: "#f8fafc",
    padding: "9px 11px",
    fontSize: 14,
    outline: "none",
  },
  bottomNav: {
    position: "fixed",
    bottom: 0,
    left: 0,
    right: 0,
    background: "rgba(7, 13, 25, 0.96)",
    backdropFilter: "blur(10px)",
    borderTop: "1px solid #1e2d4a",
    display: "grid",
    gridTemplateColumns: "repeat(5, 1fr)",
    padding: "6px 4px 10px",
    zIndex: 50,
  },
  modalBackdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(2, 6, 23, 0.84)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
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
    padding: 16,
    color: "#f8fafc",
  },
};

export default function App() {
  const [state, setState] = useState(loadInitialState);

  // 成績タブ状態
  const [statsScope, setStatsScope] = useState("all");
  const [showTargetPicker, setShowTargetPicker] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [listMode, setListMode] = useState("folder");

  // スコア記録フォーム状態
  const [recType, setRecType] = useState("practice");
  const [recDate, setRecDate] = useState(new Date().toISOString().slice(0, 10));
  const [recVenue, setRecVenue] = useState("");
  const [recScores, setRecScores] = useState(["", "", ""]);
  const [selectedBallIds, setSelectedBallIds] = useState([]);
  const [oilType, setOilType] = useState("ミディアム");
  const [laneCondition, setLaneCondition] = useState("普通");
  const [recMemo, setRecMemo] = useState("");

  // アーセナル＆ボール追加モーダル状態
  const [laneSortPreset, setLaneSortPreset] = useState("house");
  const [arsenalSubSection, setArsenalSubSection] = useState("balls");
  const [showAddBallModal, setShowAddBallModal] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [modalMaker, setModalMaker] = useState("ALL");
  const [modalDistributor, setModalDistributor] = useState("ALL");
  const [modalCore, setModalCore] = useState("ALL");
  const [modalCover, setModalCover] = useState("ALL");
  const [modalMinRg, setModalMinRg] = useState("");
  const [modalMaxRg, setModalMaxRg] = useState("");
  const [modalMinDiff, setModalMinDiff] = useState("");
  const [modalMaxDiff, setModalMaxDiff] = useState("");
  const [pickingBall, setPickingBall] = useState(null); // 選択確定前のポンド・表面調整画面用
  const [pickWeight, setPickWeight] = useState("15P");
  const [pickSurface, setPickSurface] = useState("");
  const [pickIsSub, setPickIsSub] = useState(false);

  // AI状態
  const [aiBusy, setAiBusy] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [syncDistributor, setSyncDistributor] = useState("ABS系");

  // ツールフォーム状態
  const [venueForm, setVenueForm] = useState({ name: "", lanes: "", oilMemo: "" });
  const [tourneyForm, setTourneyForm] = useState({ date: "", name: "", venue: "", fee: "", memo: "" });
  const [voucherForm, setVoucherForm] = useState({ shop: "", count: 1, valuePerTicket: 500, expiry: "" });
  const [financeForm, setFinanceForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    kind: "expense",
    category: "ゲーム代",
    amount: "",
    memo: "",
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const setTab = (tabId) => setState((prev) => ({ ...prev, activeTab: normalizeTabId(tabId) }));

  // 成績集計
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

  // ボールごとの使用ゲーム数＆アベレージ集計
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

  const toggleBallSelect = (ballId) => {
    setSelectedBallIds((prev) =>
      prev.includes(ballId) ? prev.filter((id) => id !== ballId) : [...prev, ballId]
    );
  };

  const handleScoreImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiBusy(true);
    setAiMessage("スコア写真を解析中...");
    try {
      const { base64, mimeType } = await fileToBase64(file);
      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "score_image", imageBase64: base64, mimeType }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "読取失敗");
      const d = json.data || {};
      if (Array.isArray(d.scores) && d.scores.length > 0) {
        setRecScores(d.scores.map((s) => String(s)));
      }
      if (d.venueHint) setRecVenue(d.venueHint);
      setAiMessage(`スコア読取完了（${json.model}）`);
    } catch (err) {
      setAiMessage(`読取エラー: ${err.message}`);
    } finally {
      setAiBusy(false);
      e.target.value = "";
    }
  };

  const handleSaveSession = (e) => {
    e.preventDefault();
    const numericScores = recScores
      .map((s) => Number(String(s).trim()))
      .filter((n) => !Number.isNaN(n) && n > 0 && n <= 300);

    if (!numericScores.length) return;
    const gameCount = numericScores.length;
    const usedIds = [...selectedBallIds];

    const newSession = {
      id: `ses_${Date.now()}`,
      date: recDate,
      type: recType,
      venue: recVenue.trim() || "センター未設定",
      scores: numericScores,
      totalGames: gameCount,
      usedBallIds: usedIds,
      oilType,
      laneCondition,
      memo: recMemo.trim(),
    };

    setState((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions],
      balls: prev.balls.map((b) => {
        if (!usedIds.includes(b.id)) return b;
        return {
          ...b,
          gamesSinceMaint: Number(b.gamesSinceMaint || 0) + gameCount,
          totalGames: Number(b.totalGames || 0) + gameCount,
        };
      }),
    }));

    setRecScores(["", "", ""]);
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
          date: new Date().toISOString().slice(0, 10),
          ballId,
          ballName: targetBall.name,
          action: actionLabel,
          gamesAtAction: targetBall.gamesSinceMaint,
        },
        ...prev.maintLogs,
      ],
    }));
  };

  const removeBallFromArsenal = (ballId) => {
    setState((prev) => ({
      ...prev,
      balls: prev.balls.filter((b) => b.id !== ballId),
    }));
  };

  // メーカーサイトからスペック・画像を取得してカタログへ追加
  const fetchFromManufacturerSite = async (keyword) => {
    if (!keyword.trim()) return;
    setAiBusy(true);
    setAiMessage(`「${keyword}」のメーカー公式スペック・画像を取得中...`);
    try {
      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "ball_lookup", query: keyword.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "取得失敗");

      const fetched = (json.balls || []).map((b, idx) => ({
        id: `cat_${Date.now()}_${idx}`,
        name: b.name || keyword.trim(),
        enName: b.enName || "",
        maker: b.maker || "不明",
        distributor: b.distributor || "",
        releaseYm: b.releaseYm || "",
        type: b.type || "対称",
        coverCategory: b.coverCategory || "ハイブリッド",
        coverName: b.coverName || "",
        surface: b.surface || "箱出し",
        rg: Number(b.rg ?? 2.5),
        diff: Number(b.diff ?? 0.045),
        coreStrength: Number(b.coreStrength ?? 6.5),
        backendCut: Number(b.backendCut ?? 6.5),
        imageUrl: b.imageUrl || "",
      }));

      setState((prev) => {
        const existingNames = new Set(prev.catalog.map((c) => c.name));
        const uniqueNew = fetched.filter((f) => !existingNames.has(f.name));
        return {
          ...prev,
          catalog: [...uniqueNew, ...prev.catalog],
        };
      });
      setAiMessage(`${fetched.length}件のスペックを取得しました（モデル: ${json.model}）`);
    } catch (err) {
      setAiMessage(`メーカー取得エラー: ${err.message}`);
    } finally {
      setAiBusy(false);
    }
  };

  const handleCatalogSync = async () => {
    setAiBusy(true);
    setAiMessage(`${syncDistributor}の最新モデルを取得中...`);
    try {
      const excludeNames = state.catalog.map((c) => c.name);
      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "catalog_sync",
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
          maker: b.maker || "不明",
          distributor: b.distributor || syncDistributor,
          releaseYm: b.releaseYm || "",
          type: b.type || "対称",
          coverCategory: b.coverCategory || "ハイブリッド",
          coverName: b.coverName || "",
          surface: b.surface || "箱出し",
          rg: Number(b.rg ?? 2.5),
          diff: Number(b.diff ?? 0.045),
          coreStrength: Number(b.coreStrength ?? 6.5),
          backendCut: Number(b.backendCut ?? 6.5),
          imageUrl: b.imageUrl || "",
        }));

      setState((prev) => ({
        ...prev,
        catalog: [...added, ...prev.catalog],
      }));
      setAiMessage(`${added.length}件をカタログに追加しました（${json.model}）`);
    } catch (err) {
      setAiMessage(`同期エラー: ${err.message}`);
    } finally {
      setAiBusy(false);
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
          coreStrength: pickingBall.coreStrength ?? 6.5,
          backendCut: pickingBall.backendCut ?? 6.5,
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
      if (modalDistributor !== "ALL" && item.distributor !== modalDistributor) return false;
      if (modalCore !== "ALL" && item.type !== modalCore) return false;
      if (modalCover !== "ALL" && item.coverCategory !== modalCover) return false;
      if (modalMinRg !== "" && Number(item.rg) < Number(modalMinRg)) return false;
      if (modalMaxRg !== "" && Number(item.rg) > Number(modalMaxRg)) return false;
      if (modalMinDiff !== "" && Number(item.diff) < Number(modalMinDiff)) return false;
      if (modalMaxDiff !== "" && Number(item.diff) > Number(modalMaxDiff)) return false;

      const q = modalSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.enName || "").toLowerCase().includes(q) ||
        (item.maker || "").toLowerCase().includes(q) ||
        (item.coverName || "").toLowerCase().includes(q) ||
        (item.type || "").toLowerCase().includes(q)
      );
    });
  }, [
    state.catalog,
    modalMaker,
    modalDistributor,
    modalCore,
    modalCover,
    modalMinRg,
    modalMaxRg,
    modalMinDiff,
    modalMaxDiff,
    modalSearch,
  ]);

  const sortedBalls = useMemo(() => {
    const list = [...state.balls];
    if (laneSortPreset === "long") {
      return list.sort((a, b) => Number(b.coreStrength || 0) - Number(a.coreStrength || 0));
    }
    if (laneSortPreset === "short") {
      return list.sort((a, b) => Number(a.coreStrength || 0) - Number(b.coreStrength || 0));
    }
    if (laneSortPreset === "medium") {
      return list.sort(
        (a, b) =>
          Number(b.coreStrength || 0) +
          Number(b.backendCut || 0) -
          (Number(a.coreStrength || 0) + Number(a.backendCut || 0))
      );
    }
    return list.sort((a, b) => Number(b.backendCut || 0) - Number(a.backendCut || 0));
  }, [state.balls, laneSortPreset]);

  const exportBackupJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bowling-arsenal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackupJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      setState({
        ...DEFAULT_STATE,
        ...parsed,
        activeTab: normalizeTabId(parsed.activeTab),
      });
      setAiMessage("JSONバックアップから復元しました。");
    } catch {
      setAiMessage("JSONファイルの読み込みに失敗しました。");
    } finally {
      e.target.value = "";
    }
  };

  const balanceSummary = useMemo(() => {
    const income = state.finances
      .filter((f) => f.kind === "income")
      .reduce((a, b) => a + Number(b.amount || 0), 0);
    const expense = state.finances
      .filter((f) => f.kind === "expense")
      .reduce((a, b) => a + Number(b.amount || 0), 0);
    return { income, expense, net: income - expense };
  }, [state.finances]);

  const currentTabTitle = TABS.find((t) => t.id === state.activeTab)?.label || "アーセナル";

  return (
    <div style={styles.appShell}>
      <div style={styles.container}>
        {/* ヘッダー */}
        <header style={styles.topHeader}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: 0.4 }}>{currentTabTitle}</span>
            <span style={{ fontSize: 11, color: "#38bdf8", border: "1px solid #1e3a5f", padding: "2px 8px", borderRadius: 999 }}>
              BOWLING LOCKER
            </span>
          </div>
          <button
            type="button"
            onClick={() => setTab("catalog_ai_logs")}
            style={{
              background: "#0f192d",
              border: "1px solid #1e2d4a",
              color: "#cbd5e1",
              borderRadius: 999,
              padding: "6px 10px",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            ⚙ 管理
          </button>
        </header>

        {/* ================= 1. 成績タブ ================= */}
        {state.activeTab === "stats" && (
          <div style={{ display: "grid", gap: 14 }}>
            <div style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "#f87171", fontSize: 16 }}>◎</span>
                  <strong style={{ fontSize: 16 }}>目標アベレージ</strong>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTargetPicker(true)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#94a3b8",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  目標を変える ›
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                <div
                  onClick={() => setShowTargetPicker(true)}
                  style={{ ...styles.innerBox, textAlign: "center", cursor: "pointer" }}
                >
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>目標（タップでスクロール選択）</div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: "#f8fafc", marginTop: 2 }}>
                    {state.targetAverage}
                  </div>
                </div>
                <div style={{ ...styles.innerBox, textAlign: "center" }}>
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>
                    {statsScope === "tournament" ? "競技会アベ" : statsScope === "practice" ? "練習アベ" : "合算アベ"}
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: "#38bdf8", marginTop: 2 }}>
                    {scopedStats.avg !== null ? scopedStats.avg.toFixed(1) : "-"}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: 13, color: "#cbd5e1" }}>
                {scopedStats.avg === null ? (
                  <>ゲームを記録すると、あと何ピンかが出ます。</>
                ) : scopedStats.diffToTarget >= 0 ? (
                  <span style={{ color: "#34d399", fontWeight: 700 }}>
                    目標達成中！（+{scopedStats.diffToTarget.toFixed(1)} ピン）
                  </span>
                ) : (
                  <span>
                    目標まであと <strong style={{ color: "#fbbf24" }}>{Math.abs(scopedStats.diffToTarget).toFixed(1)}</strong> ピン
                  </span>
                )}
              </div>
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                {statsScope === "tournament" ? "競技会だけのアベ" : statsScope === "practice" ? "練習だけのアベ" : "競技会＋練習の合算"}（{scopedStats.totalGames}ゲーム）
              </div>
            </div>

            <div style={styles.segmentWrap}>
              {[
                { id: "tournament", label: "競技会" },
                { id: "practice", label: "練習" },
                { id: "all", label: "合算" },
              ].map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setStatsScope(seg.id)}
                  style={styles.segmentBtn(statsScope === seg.id)}
                >
                  {seg.label}
                </button>
              ))}
            </div>

            <div style={styles.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <strong style={{ fontSize: 16 }}>成績・スコア入力</strong>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>ハイゲーム: {scopedStats.high ?? "-"}</span>
              </div>

              {!showRecordForm ? (
                <button type="button" onClick={() => setShowRecordForm(true)} style={styles.primaryGlowBtn}>
                  ゲームを記録する
                </button>
              ) : (
                <form onSubmit={handleSaveSession} style={{ display: "grid", gap: 12 }}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    <button
                      type="button"
                      onClick={() => setRecType("tournament")}
                      style={styles.pillBtn(recType === "tournament")}
                    >
                      🏆 競技会
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecType("practice")}
                      style={styles.pillBtn(recType === "practice")}
                    >
                      ✓ 練習
                    </button>
                    <input
                      type="date"
                      value={recDate}
                      onChange={(e) => setRecDate(e.target.value)}
                      style={styles.input}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
                    <input
                      type="text"
                      placeholder="センター名"
                      value={recVenue}
                      onChange={(e) => setRecVenue(e.target.value)}
                      style={styles.input}
                    />
                    <label style={{ ...styles.pillBtn(false), display: "inline-flex", alignItems: "center", gap: 4 }}>
                      📷 写真読取
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        disabled={aiBusy}
                        onChange={handleScoreImageUpload}
                        style={{ display: "none" }}
                      />
                    </label>
                  </div>

                  {aiMessage && <div style={{ fontSize: 12, color: "#38bdf8" }}>{aiMessage}</div>}

                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, color: "#cbd5e1", fontWeight: 600 }}>
                        ゲームスコア（{recScores.length}G分）
                      </span>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => setRecScores((prev) => [...prev, ""])}
                          style={styles.pillBtn(true)}
                        >
                          + 1G追加
                        </button>
                        {recScores.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setRecScores((prev) => prev.slice(0, -1))}
                            style={styles.pillBtn(false)}
                          >
                            - 1G削除
                          </button>
                        )}
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                      {recScores.map((val, idx) => (
                        <div key={idx} style={{ ...styles.innerBox, padding: 8 }}>
                          <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>{idx + 1}G目</div>
                          <input
                            type="number"
                            min="0"
                            max="300"
                            placeholder="200"
                            value={val}
                            onChange={(e) => {
                              const copy = [...recScores];
                              copy[idx] = e.target.value;
                              setRecScores(copy);
                            }}
                            style={{ ...styles.input, width: "100%", boxSizing: "border-box", fontSize: 18, fontWeight: 700, textAlign: "center" }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: 13, color: "#cbd5e1", fontWeight: 600, marginBottom: 6 }}>
                      使ったボールを選択（アーセナルの累計Gに加算）
                    </div>
                    {state.balls.length === 0 ? (
                      <div style={{ fontSize: 12, color: "#94a3b8" }}>
                        ※まだアーセナルにボールが登録されていません。先に「アーセナル」タブから追加できます。
                      </div>
                    ) : (
                      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
                        {state.balls.map((ball) => {
                          const active = selectedBallIds.includes(ball.id);
                          return (
                            <button
                              key={ball.id}
                              type="button"
                              onClick={() => toggleBallSelect(ball.id)}
                              style={{
                                flex: "0 0 auto",
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                padding: "7px 12px",
                                borderRadius: 999,
                                border: active ? "1.5px solid #38bdf8" : "1px solid #243454",
                                background: active ? "rgba(56, 189, 248, 0.18)" : "#080f1c",
                                color: "#f8fafc",
                                cursor: "pointer",
                              }}
                            >
                              <BallAvatar imageUrl={ball.imageUrl} label={ball.weight} size={22} />
                              <span style={{ fontSize: 13, fontWeight: 700 }}>{ball.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {["ハウス", "ショート", "ミディアム", "ロング"].map((o) => (
                      <button key={o} type="button" onClick={() => setOilType(o)} style={styles.pillBtn(oilType === o)}>
                        {o}
                      </button>
                    ))}
                    {["引き立て", "普通", "伸びてきた"].map((c) => (
                      <button key={c} type="button" onClick={() => setLaneCondition(c)} style={styles.pillBtn(laneCondition === c)}>
                        {c}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    placeholder="立ち位置・スパット・メモ"
                    value={recMemo}
                    onChange={(e) => setRecMemo(e.target.value)}
                    style={styles.input}
                  />

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => setShowRecordForm(false)}
                      style={{ ...styles.pillBtn(false), borderRadius: 12, padding: "12px" }}
                    >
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
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>ゲーム一覧</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 10, background: "#080f1c", padding: 4, borderRadius: 10 }}>
                <button type="button" onClick={() => setListMode("folder")} style={styles.segmentBtn(listMode === "folder")}>
                  まとめて見る
                </button>
                <button type="button" onClick={() => setListMode("flat")} style={styles.segmentBtn(listMode === "flat")}>
                  ずらっと並べる
                </button>
              </div>

              {scopedStats.filtered.length === 0 ? (
                <div style={{ fontSize: 13, color: "#64748b", padding: "12px 0" }}>
                  まだ記録がありません。「ゲームを記録する」から追加できます。
                </div>
              ) : listMode === "folder" ? (
                <div style={{ display: "grid", gap: 8 }}>
                  {scopedStats.filtered.map((ses) => {
                    const sAvg = (ses.scores.reduce((a, b) => a + b, 0) / ses.scores.length).toFixed(1);
                    const sHigh = Math.max(...ses.scores);
                    const usedNames = (ses.usedBallIds || [])
                      .map((id) => state.balls.find((b) => b.id === id)?.name)
                      .filter(Boolean);
                    return (
                      <div key={ses.id} style={styles.innerBox}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <span style={{ color: "#38bdf8", fontSize: 16 }}>📁</span>
                          <span
                            style={{
                              fontSize: 11,
                              padding: "2px 7px",
                              borderRadius: 6,
                              border: ses.type === "tournament" ? "1px solid #f59e0b" : "1px solid #38bdf8",
                              color: ses.type === "tournament" ? "#fbbf24" : "#38bdf8",
                              fontWeight: 700,
                            }}
                          >
                            {ses.type === "tournament" ? "競技会" : "練習"}
                          </span>
                          <strong style={{ fontSize: 14 }}>
                            {ses.date} {ses.venue} ・ {ses.scores.length}ゲーム ・ AVG {sAvg} ・ ハイ {sHigh}
                          </strong>
                        </div>
                        <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 6 }}>
                          スコア: {ses.scores.join(" / ")}
                          {usedNames.length > 0 && ` ｜ 使用球: ${usedNames.join(", ")}`}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ display: "grid", gap: 6 }}>
                  {scopedStats.filtered.flatMap((ses) =>
                    ses.scores.map((sc, idx) => (
                      <div key={`${ses.id}_${idx}`} style={{ ...styles.innerBox, display: "flex", justifyContent: "space-between", padding: "8px 12px" }}>
                        <span style={{ fontSize: 13, color: "#cbd5e1" }}>
                          {ses.date} [{ses.type === "tournament" ? "競技会" : "練習"}] {ses.venue} ({idx + 1}G目)
                        </span>
                        <strong style={{ fontSize: 16, color: sc >= 200 ? "#38bdf8" : "#f8fafc" }}>{sc}</strong>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= 2. アーセナルタブ（自分で追加していくロッカー＋2D分析） ================= */}
        {state.activeTab === "arsenal" && (
          <div style={{ display: "grid", gap: 14 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={() => setArsenalSubSection("balls")}
                style={styles.pillBtn(arsenalSubSection === "balls")}
              >
                マイボール＆2D分析
              </button>
              <button
                type="button"
                onClick={() => setArsenalSubSection("gear")}
                style={styles.pillBtn(arsenalSubSection === "gear")}
              >
                シューズ＆ドリルメジャーシート
              </button>
            </div>

            {arsenalSubSection === "balls" && (
              <>
                <div style={styles.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <strong style={{ fontSize: 17 }}>マイボール（{state.balls.length}球）</strong>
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

                  <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 6 }}>レーン（強い順の切り替え）</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginBottom: 12 }}>
                    {[
                      { id: "house", label: "ハウス" },
                      { id: "short", label: "ショート\n~36ft" },
                      { id: "medium", label: "ミディアム\n37~42ft" },
                      { id: "long", label: "ロング\n43ft~" },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setLaneSortPreset(p.id)}
                        style={{
                          ...styles.pillBtn(laneSortPreset === p.id),
                          borderRadius: 12,
                          whiteSpace: "pre-line",
                          lineHeight: 1.25,
                          padding: "8px 4px",
                          fontSize: 12,
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  {sortedBalls.length === 0 ? (
                    <div style={{ ...styles.innerBox, textAlign: "center", padding: "24px 14px" }}>
                      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
                        まだマイボールが登録されていません
                      </div>
                      <p style={{ fontSize: 12, color: "#94a3b8", margin: "0 0 14px" }}>
                        各メーカーのカタログや公式サイトから性能・画像を取得して自分のアーセナルに追加できます。
                      </p>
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
                    <>
                      <div style={{ display: "grid", gap: 10 }}>
                        {sortedBalls.map((b) => {
                          const badge = COVER_BADGE_COLORS[b.coverCategory] || COVER_BADGE_COLORS["ハイブリッド"];
                          const maint = getMaintStatus(b);
                          const cumGames = ballStatsMap[b.id]?.games ?? Number(b.totalGames || 0);

                          return (
                            <div key={b.id} style={styles.innerBox}>
                              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                                <BallAvatar imageUrl={b.imageUrl} label={b.weight} size={52} />

                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                                      <strong style={{ fontSize: 15 }}>{b.name}</strong>
                                      {b.isSub && (
                                        <span style={{ fontSize: 11, color: "#94a3b8", border: "1px solid #334155", padding: "1px 6px", borderRadius: 6 }}>
                                          サブ保管
                                        </span>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => removeBallFromArsenal(b.id)}
                                      style={{ background: "transparent", border: "none", color: "#64748b", fontSize: 12, cursor: "pointer" }}
                                    >
                                      削除
                                    </button>
                                  </div>

                                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                                    <span
                                      style={{
                                        fontSize: 11,
                                        fontWeight: 700,
                                        padding: "2px 8px",
                                        borderRadius: 6,
                                        background: badge.bg,
                                        color: badge.text,
                                        border: `1px solid ${badge.border}`,
                                      }}
                                    >
                                      {b.coverCategory}
                                    </span>
                                    <span style={{ fontSize: 12, color: "#cbd5e1" }}>
                                      {b.maker} ・ {b.weight} ・ <strong style={{ color: "#38bdf8" }}>累計 {cumGames}ゲーム</strong>
                                    </span>
                                  </div>

                                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                                    表面: {b.surface} ・ {b.coreType}
                                  </div>

                                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                                    <span style={{ fontSize: 11, background: "#131f38", border: "1px solid #243659", padding: "2px 7px", borderRadius: 6 }}>
                                      RG {b.rg}
                                    </span>
                                    <span style={{ fontSize: 11, background: "#131f38", border: "1px solid #243659", padding: "2px 7px", borderRadius: 6 }}>
                                      Diff {b.diff}
                                    </span>
                                    {b.coverName && (
                                      <span style={{ fontSize: 11, background: "#131f38", border: "1px solid #243659", padding: "2px 7px", borderRadius: 6 }}>
                                        {b.coverName}
                                      </span>
                                    )}
                                  </div>

                                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid #162238", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                                    <span style={{ fontSize: 12, fontWeight: 700, color: maint.color }}>
                                      {maint.label}
                                    </span>
                                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                                      {b.isSpare ? (
                                        <button
                                          type="button"
                                          onClick={() => handleMaintenanceAction(b.id, "拭き取り", false)}
                                          style={{ ...styles.pillBtn(false), padding: "4px 9px", fontSize: 11 }}
                                        >
                                          拭き取り
                                        </button>
                                      ) : (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => handleMaintenanceAction(b.id, "15G手磨き", true)}
                                            style={{ ...styles.pillBtn(false), padding: "4px 8px", fontSize: 11 }}
                                          >
                                            15G手磨き
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleMaintenanceAction(b.id, "30Gジェル+調整", true)}
                                            style={{ ...styles.pillBtn(false), padding: "4px 8px", fontSize: 11 }}
                                          >
                                            30Gジェル
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleMaintenanceAction(b.id, "90Gリサーフェス", true)}
                                            style={{ ...styles.pillBtn(false), padding: "4px 8px", fontSize: 11 }}
                                          >
                                            90Gリサーフェス
                                          </button>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div style={{ marginTop: 12 }}>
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
                    </>
                  )}
                </div>

                {/* 強さの地図（2Dパフォーマンスマトリクス） */}
                <div style={styles.card}>
                  <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4 }}>強さの地図（マイボール全部）</div>
                  <p style={{ fontSize: 12, color: "#94a3b8", margin: "0 0 10px", lineHeight: 1.5 }}>
                    右ほど奥のキレが強いカバー、上ほどコアが強いボールです。空いている所が手持ちの穴です。
                  </p>

                  <div style={{ fontSize: 11, color: "#cbd5e1", marginBottom: 4 }}>↑ コアの強さ（強）</div>
                  <div
                    style={{
                      position: "relative",
                      height: 250,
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
                      const badge = COVER_BADGE_COLORS[b.coverCategory] || COVER_BADGE_COLORS["ハイブリッド"];
                      const leftPct = Math.min(86, Math.max(12, Number(b.backendCut ?? 5) * 9.2));
                      const bottomPct = Math.min(86, Math.max(12, Number(b.coreStrength ?? 5) * 9.0));
                      return (
                        <div
                          key={b.id}
                          style={{
                            position: "absolute",
                            left: `${leftPct}%`,
                            bottom: `${bottomPct}%`,
                            transform: "translate(-50%, 50%)",
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                            pointerEvents: "none",
                          }}
                        >
                          <span
                            style={{
                              width: 14,
                              height: 14,
                              borderRadius: "50%",
                              background: badge.bg,
                              border: `2px solid ${badge.border}`,
                              boxShadow: `0 0 8px ${badge.border}`,
                            }}
                          />
                          <span style={{ fontSize: 11, fontWeight: 800, color: "#f8fafc", textShadow: "0 1px 4px #000", whiteSpace: "nowrap" }}>
                            {b.name.slice(0, 9)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
                    {Object.entries(COVER_BADGE_COLORS).map(([label, c]) => (
                      <span
                        key={label}
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: 6,
                          background: c.bg,
                          color: c.text,
                          border: `1px solid ${c.border}`,
                        }}
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                  <div style={{ textAlign: "right", fontSize: 11, color: "#cbd5e1", marginTop: 4 }}>
                    奥のキレ（カバー） →
                  </div>

                  {state.balls.length > 0 && (
                    <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid #1e2d4a" }}>
                      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>ボールごとの累計ゲーム・成績</div>
                      <div style={{ display: "grid", gap: 6 }}>
                        {state.balls.map((b) => {
                          const st = ballStatsMap[b.id] || { games: 0, scoreSum: 0, scoredGames: 0 };
                          const avgStr = st.scoredGames ? (st.scoreSum / st.scoredGames).toFixed(1) : "-";
                          return (
                            <div
                              key={b.id}
                              style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 70px 70px",
                                alignItems: "center",
                                fontSize: 13,
                                padding: "6px 8px",
                                borderRadius: 8,
                                background: "#080f1c",
                              }}
                            >
                              <span style={{ fontWeight: 600 }}>{b.name}</span>
                              <span style={{ textAlign: "right", color: "#38bdf8", fontWeight: 700 }}>{st.games} G</span>
                              <span style={{ textAlign: "right", color: "#cbd5e1" }}>AVE {avgStr}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {arsenalSubSection === "gear" && (
              <>
                <div style={styles.card}>
                  <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 10 }}>シューズ管理</div>
                  {state.shoes.map((s) => (
                    <div key={s.id} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 8 }}>
                      <input
                        type="text"
                        value={s.name}
                        style={styles.input}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            shoes: prev.shoes.map((item) =>
                              item.id === s.id ? { ...item, name: e.target.value } : item
                            ),
                          }))
                        }
                      />
                      <input
                        type="text"
                        placeholder="スライド"
                        value={s.slide}
                        style={styles.input}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            shoes: prev.shoes.map((item) =>
                              item.id === s.id ? { ...item, slide: e.target.value } : item
                            ),
                          }))
                        }
                      />
                      <input
                        type="text"
                        placeholder="ヒール"
                        value={s.heel}
                        style={styles.input}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            shoes: prev.shoes.map((item) =>
                              item.id === s.id ? { ...item, heel: e.target.value } : item
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>

                <div style={styles.card}>
                  <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 10 }}>ドリルメジャーシート</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <input
                      type="text"
                      placeholder="スパン"
                      value={state.drillSheet.span}
                      style={styles.input}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          drillSheet: { ...prev.drillSheet, span: e.target.value },
                        }))
                      }
                    />
                    <input
                      type="text"
                      placeholder="フィンガー穴"
                      value={state.drillSheet.fingerHole}
                      style={styles.input}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          drillSheet: { ...prev.drillSheet, fingerHole: e.target.value },
                        }))
                      }
                    />
                    <input
                      type="text"
                      placeholder="サム穴"
                      value={state.drillSheet.thumbHole}
                      style={styles.input}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          drillSheet: { ...prev.drillSheet, thumbHole: e.target.value },
                        }))
                      }
                    />
                    <input
                      type="text"
                      placeholder="ピッチ・PAPメモ"
                      value={state.drillSheet.pitch}
                      style={styles.input}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          drillSheet: { ...prev.drillSheet, pitch: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ================= 3. ホームタブ ================= */}
        {state.activeTab === "home" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div style={styles.card}>
              <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 10 }}>ボウリングニュース</div>
              <div style={{ display: "grid", gap: 10 }}>
                {state.news.map((n) => (
                  <article key={n.id} style={styles.innerBox}>
                    <div style={{ fontSize: 11, color: "#38bdf8" }}>
                      {n.date} ・ {n.source}
                    </div>
                    <h3 style={{ margin: "4px 0 6px", fontSize: 15 }}>{n.title}</h3>
                    <p style={{ margin: 0, fontSize: 13, color: "#cbd5e1", lineHeight: 1.5 }}>{n.summary}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= 4. ツールタブ ================= */}
        {state.activeTab === "tools" && (
          <div style={{ display: "grid", gap: 14 }}>
            <div style={styles.card}>
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8 }}>ボウリング場登録</div>
              <div style={{ display: "grid", gap: 8, marginBottom: 10 }}>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 8 }}>
                  <input
                    type="text"
                    placeholder="センター名"
                    value={venueForm.name}
                    style={styles.input}
                    onChange={(e) => setVenueForm({ ...venueForm, name: e.target.value })}
                  />
                  <input
                    type="number"
                    placeholder="レーン数"
                    value={venueForm.lanes}
                    style={styles.input}
                    onChange={(e) => setVenueForm({ ...venueForm, lanes: e.target.value })}
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
                  <input
                    type="text"
                    placeholder="オイル傾向メモ"
                    value={venueForm.oilMemo}
                    style={styles.input}
                    onChange={(e) => setVenueForm({ ...venueForm, oilMemo: e.target.value })}
                  />
                  <button
                    type="button"
                    style={styles.primaryGlowBtnSmall}
                    onClick={() => {
                      if (!venueForm.name.trim()) return;
                      setState((prev) => ({
                        ...prev,
                        venues: [{ id: `v_${Date.now()}`, ...venueForm }, ...prev.venues],
                      }));
                      setVenueForm({ name: "", lanes: "", oilMemo: "" });
                    }}
                  >
                    追加
                  </button>
                </div>
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                {state.venues.map((v) => (
                  <div key={v.id} style={styles.innerBox}>
                    <strong>{v.name}</strong>（{v.lanes || "-"}L）<div style={{ fontSize: 12, color: "#94a3b8" }}>{v.oilMemo}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.card}>
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8 }}>大会スケジュール登録</div>
              <div style={{ display: "grid", gap: 8, marginBottom: 10 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 8 }}>
                  <input
                    type="date"
                    value={tourneyForm.date}
                    style={styles.input}
                    onChange={(e) => setTourneyForm({ ...tourneyForm, date: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="大会名"
                    value={tourneyForm.name}
                    style={styles.input}
                    onChange={(e) => setTourneyForm({ ...tourneyForm, name: e.target.value })}
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
                  <input
                    type="text"
                    placeholder="会場"
                    value={tourneyForm.venue}
                    style={styles.input}
                    onChange={(e) => setTourneyForm({ ...tourneyForm, venue: e.target.value })}
                  />
                  <button
                    type="button"
                    style={styles.primaryGlowBtnSmall}
                    onClick={() => {
                      if (!tourneyForm.name.trim()) return;
                      setState((prev) => ({
                        ...prev,
                        tournaments: [{ id: `t_${Date.now()}`, ...tourneyForm }, ...prev.tournaments],
                      }));
                      setTourneyForm({ date: "", name: "", venue: "", fee: "", memo: "" });
                    }}
                  >
                    追加
                  </button>
                </div>
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                {state.tournaments.map((t) => (
                  <div key={t.id} style={styles.innerBox}>
                    <span style={{ color: "#38bdf8", fontSize: 12 }}>{t.date}</span> <strong>{t.name}</strong> @ {t.venue}
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.card}>
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8 }}>金券管理（お店ごと）</div>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 70px 1fr auto", gap: 6, marginBottom: 10 }}>
                <input
                  type="text"
                  placeholder="お店・センター名"
                  value={voucherForm.shop}
                  style={styles.input}
                  onChange={(e) => setVoucherForm({ ...voucherForm, shop: e.target.value })}
                />
                <input
                  type="number"
                  min="1"
                  value={voucherForm.count}
                  style={styles.input}
                  onChange={(e) => setVoucherForm({ ...voucherForm, count: Number(e.target.value) })}
                />
                <input
                  type="date"
                  value={voucherForm.expiry}
                  style={styles.input}
                  onChange={(e) => setVoucherForm({ ...voucherForm, expiry: e.target.value })}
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
                    setVoucherForm({ shop: "", count: 1, valuePerTicket: 500, expiry: "" });
                  }}
                >
                  追加
                </button>
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                {state.vouchers.map((vc) => (
                  <div key={vc.id} style={{ ...styles.innerBox, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <strong>{vc.shop}</strong>：残り <strong style={{ color: "#38bdf8" }}>{vc.count}枚</strong>（期限: {vc.expiry || "なし"}）
                    </div>
                    <button
                      type="button"
                      style={styles.pillBtn(false)}
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          vouchers: prev.vouchers.map((x) =>
                            x.id === vc.id ? { ...x, count: Math.max(0, x.count - 1) } : x
                          ),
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
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 6 }}>お金の管理</div>
              <div style={{ fontSize: 13, color: "#cbd5e1", marginBottom: 10 }}>
                収入: ¥{balanceSummary.income.toLocaleString()} / 支出: ¥{balanceSummary.expense.toLocaleString()} / 収支:{" "}
                <strong style={{ color: balanceSummary.net >= 0 ? "#34d399" : "#f87171" }}>
                  ¥{balanceSummary.net.toLocaleString()}
                </strong>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "80px 1fr 100px auto", gap: 6 }}>
                <select
                  value={financeForm.kind}
                  style={styles.input}
                  onChange={(e) => setFinanceForm({ ...financeForm, kind: e.target.value })}
                >
                  <option value="expense">支出</option>
                  <option value="income">収入</option>
                </select>
                <input
                  type="text"
                  placeholder="項目"
                  value={financeForm.category}
                  style={styles.input}
                  onChange={(e) => setFinanceForm({ ...financeForm, category: e.target.value })}
                />
                <input
                  type="number"
                  placeholder="金額"
                  value={financeForm.amount}
                  style={styles.input}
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
                    setFinanceForm({ ...financeForm, amount: "", memo: "" });
                  }}
                >
                  記録
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= 5. カタログ・AI・履歴タブ ================= */}
        {state.activeTab === "catalog_ai_logs" && (
          <div style={{ display: "grid", gap: 14 }}>
            <div style={styles.card}>
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8 }}>メーカー公式サイト</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {EXTERNAL_LINKS.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      ...styles.pillBtn(false),
                      textDecoration: "none",
                      display: "inline-block",
                    }}
                  >
                    {link.name} ↗
                  </a>
                ))}
              </div>
            </div>

            <div style={styles.card}>
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8 }}>メーカーサイトから一括取得（AIスペック補完）</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
                <select
                  value={syncDistributor}
                  style={styles.input}
                  onChange={(e) => setSyncDistributor(e.target.value)}
                >
                  {Object.keys(DISTRIBUTOR_GROUPS).map((g) => (
                    <option key={g} value={g}>
                      {g}（{DISTRIBUTOR_GROUPS[g].join(" / ")}）
                    </option>
                  ))}
                </select>
                <button type="button" disabled={aiBusy} onClick={handleCatalogSync} style={styles.primaryGlowBtnSmall}>
                  一括取得
                </button>
              </div>
              {aiMessage && <div style={{ marginTop: 8, fontSize: 12, color: "#38bdf8" }}>{aiMessage}</div>}
            </div>

            <div style={styles.card}>
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8 }}>バックアップ（JSON保存・復元）</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" onClick={exportBackupJson} style={styles.primaryGlowBtnSmall}>
                  JSON保存
                </button>
                <label style={{ ...styles.pillBtn(false), display: "inline-block" }}>
                  JSON復元
                  <input type="file" accept="application/json" onChange={importBackupJson} style={{ display: "none" }} />
                </label>
              </div>
            </div>

            <div style={styles.card}>
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8 }}>メンテナンス履歴ログ</div>
              {state.maintLogs.length === 0 ? (
                <div style={{ fontSize: 12, color: "#64748b" }}>メンテ実施履歴はまだありません。</div>
              ) : (
                <div style={{ display: "grid", gap: 6 }}>
                  {state.maintLogs.map((m) => (
                    <div key={m.id} style={styles.innerBox}>
                      <span style={{ fontSize: 12, color: "#38bdf8" }}>{m.date}</span>{" "}
                      <strong>{m.ballName}</strong>：{m.action}（実施時 {m.gamesAtAction}G）
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ================= ボール選択モーダル（IMG_7153「カタログから選ぶ」準拠） ================= */}
      {showAddBallModal && (
        <div style={styles.modalBackdrop} onClick={() => setShowAddBallModal(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 18 }}>カタログから選ぶ</strong>
              <button
                type="button"
                onClick={() => setShowAddBallModal(false)}
                style={{ ...styles.pillBtn(false), padding: "5px 12px" }}
              >
                ✕ 閉じる
              </button>
            </div>

            {pickingBall ? (
              /* 選択したボールのポンド数・表面設定ステップ */
              <div style={{ display: "grid", gap: 12 }}>
                <div style={{ ...styles.innerBox, display: "flex", gap: 12, alignItems: "center" }}>
                  <BallAvatar imageUrl={pickingBall.imageUrl} label={pickingBall.maker.slice(0, 3)} size={54} />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{pickingBall.name}</div>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>
                      {pickingBall.maker} ・ RG {pickingBall.rg} ・ Diff {pickingBall.diff}
                    </div>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 6 }}>ポンド数</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {["12P", "13P", "14P", "15P", "16P"].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setPickWeight(w)}
                        style={styles.pillBtn(pickWeight === w)}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 6 }}>表面仕上げ（箱出し・番手変更）</div>
                  <input
                    type="text"
                    value={pickSurface}
                    onChange={(e) => setPickSurface(e.target.value)}
                    placeholder="例：箱出し / 3000番 / ポリッシュ"
                    style={{ ...styles.input, width: "100%", boxSizing: "border-box" }}
                  />
                </div>

                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={pickIsSub}
                    onChange={(e) => setPickIsSub(e.target.checked)}
                  />
                  サブ保管として登録する
                </label>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setPickingBall(null)}
                    style={{ ...styles.pillBtn(false), borderRadius: 12, padding: "11px" }}
                  >
                    一覧へ戻る
                  </button>
                  <button type="button" onClick={confirmAddBallToArsenal} style={styles.primaryGlowBtn}>
                    このボールを追加 ✓
                  </button>
                </div>
              </div>
            ) : (
              /* カタログ検索・絞り込み・メーカーサイト取得一覧 */
              <div style={{ display: "grid", gap: 10 }}>
                <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>
                  メーカー公式・国内代理店の数字とカバー情報（{state.catalog.length}個）。見つからないモデルは下のボタンでメーカーサイトから取得できます。
                </p>

                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                    さがす（英語名・日本語名・メーカー・カバー・コア）
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 6 }}>
                    <input
                      type="text"
                      placeholder="例：phaze / フェイズ / Storm / ベノム"
                      value={modalSearch}
                      onChange={(e) => setModalSearch(e.target.value)}
                      style={styles.input}
                    />
                    <button
                      type="button"
                      disabled={aiBusy || !modalSearch.trim()}
                      onClick={() => fetchFromManufacturerSite(modalSearch)}
                      style={styles.primaryGlowBtnSmall}
                    >
                      メーカー取得
                    </button>
                  </div>
                </div>

                {aiMessage && <div style={{ fontSize: 12, color: "#38bdf8" }}>{aiMessage}</div>}

                {/* 絞り込みセレクト（IMG_7153準拠） */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 3 }}>メーカー</div>
                    <select
                      value={modalMaker}
                      onChange={(e) => setModalMaker(e.target.value)}
                      style={{ ...styles.input, width: "100%" }}
                    >
                      <option value="ALL">全部</option>
                      {ALL_MAKERS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 3 }}>販売代理店</div>
                    <select
                      value={modalDistributor}
                      onChange={(e) => setModalDistributor(e.target.value)}
                      style={{ ...styles.input, width: "100%" }}
                    >
                      <option value="ALL">全部</option>
                      <option value="ハイスポーツ系">ハイスポーツ系</option>
                      <option value="ABS系">ABS系</option>
                      <option value="サンブリッジ系">サンブリッジ系</option>
                    </select>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 3 }}>コア</div>
                    <select
                      value={modalCore}
                      onChange={(e) => setModalCore(e.target.value)}
                      style={{ ...styles.input, width: "100%" }}
                    >
                      <option value="ALL">全部</option>
                      <option value="対称">対称</option>
                      <option value="非対称">非対称</option>
                      <option value="スペア">スペア</option>
                    </select>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 3 }}>カバー</div>
                    <select
                      value={modalCover}
                      onChange={(e) => setModalCover(e.target.value)}
                      style={{ ...styles.input, width: "100%" }}
                    >
                      <option value="ALL">全部</option>
                      <option value="ソリッド">ソリッド</option>
                      <option value="ハイブリッド">ハイブリッド</option>
                      <option value="パール">パール</option>
                      <option value="ウレタン">ウレタン</option>
                      <option value="ポリ">ポリ</option>
                    </select>
                  </div>
                </div>

                {/* RG・Diffで絞る */}
                <div>
                  <div style={{ fontSize: 12, color: "#38bdf8", fontWeight: 700, marginBottom: 4 }}>
                    RG・Diff で絞る
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="RG下限"
                      value={modalMinRg}
                      onChange={(e) => setModalMinRg(e.target.value)}
                      style={{ ...styles.input, padding: "6px 8px", fontSize: 12 }}
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="RG上限"
                      value={modalMaxRg}
                      onChange={(e) => setModalMaxRg(e.target.value)}
                      style={{ ...styles.input, padding: "6px 8px", fontSize: 12 }}
                    />
                    <input
                      type="number"
                      step="0.001"
                      placeholder="Diff下限"
                      value={modalMinDiff}
                      onChange={(e) => setModalMinDiff(e.target.value)}
                      style={{ ...styles.input, padding: "6px 8px", fontSize: 12 }}
                    />
                    <input
                      type="number"
                      step="0.001"
                      placeholder="Diff上限"
                      value={modalMaxDiff}
                      onChange={(e) => setModalMaxDiff(e.target.value)}
                      style={{ ...styles.input, padding: "6px 8px", fontSize: 12 }}
                    />
                  </div>
                </div>

                <div style={{ fontSize: 13, fontWeight: 700, color: "#cbd5e1" }}>
                  {filteredModalCatalog.length}件
                </div>

                {/* 2列ボールカードグリッド（IMG_7153準拠） */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
                  {filteredModalCatalog.map((item) => {
                    const badge = COVER_BADGE_COLORS[item.coverCategory] || COVER_BADGE_COLORS["ハイブリッド"];
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          setPickingBall(item);
                          setPickWeight("15P");
                          setPickSurface(item.surface || "箱出し");
                          setPickIsSub(false);
                        }}
                        style={{
                          ...styles.innerBox,
                          textAlign: "center",
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <BallAvatar
                          imageUrl={item.imageUrl}
                          label={item.maker.slice(0, 4)}
                          size={58}
                        />
                        {item.enName && (
                          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.3, marginTop: 4 }}>
                            {item.enName}
                          </div>
                        )}
                        <div style={{ fontSize: 13, fontWeight: 700, color: "#f8fafc" }}>{item.name}</div>
                        <div style={{ fontSize: 11, color: "#94a3b8" }}>
                          {item.maker} {item.releaseYm ? `・ ${item.releaseYm}` : ""}
                        </div>
                        <div style={{ fontSize: 11, color: "#cbd5e1" }}>
                          RG {item.rg} ・ Diff {item.diff}
                        </div>
                        <span style={{ fontSize: 10, border: "1px solid #334155", padding: "1px 6px", borderRadius: 5, color: "#cbd5e1" }}>
                          {item.type}
                        </span>
                        <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2, flexWrap: "wrap", justifyContent: "center" }}>
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              padding: "1px 6px",
                              borderRadius: 5,
                              background: badge.bg,
                              color: badge.text,
                              border: `1px solid ${badge.border}`,
                            }}
                          >
                            {item.coverCategory}
                          </span>
                          {item.coverName && (
                            <span style={{ fontSize: 10, color: "#94a3b8" }}>
                              {item.coverName.slice(0, 16)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 目標アベレージ スクロールピッカーモーダル */}
      {showTargetPicker && (
        <TargetScrollPicker
          value={state.targetAverage}
          onChange={(val) => setState((prev) => ({ ...prev, targetAverage: val }))}
          onClose={() => setShowTargetPicker(false)}
        />
      )}

      {/* ボトムナビゲーション */}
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
                gap: 3,
                fontSize: 11,
                fontWeight: active ? 700 : 500,
                cursor: "pointer",
              }}
            >
              <span style={{ fontSize: 18 }}>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}