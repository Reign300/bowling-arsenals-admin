import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "bowling_arsenal_app_v1";
const LEGACY_KEYS = ["bowling_app_state", "bowling_arsenal_state", "arsenal_data"];

const TABS = [
  { id: "home", label: "ホーム" },
  { id: "stats", label: "成績" },
  { id: "arsenal", label: "アーセナル" },
  { id: "tools", label: "ツール" },
  { id: "catalog_ai_logs", label: "カタログ・AI・履歴" },
];

const DISTRIBUTOR_GROUPS = {
  ABS系: ["900GLOBAL", "NANODESU", "MOTIV", "COLUMBIA 300", "PRO-am"],
  ハイスポーツ系: ["STORM", "ROTO GRIP"],
  サンブリッジ系: ["BRUNSWICK", "DV8", "RADICAL", "HAMMER", "EBONITE", "TRACK"],
};

const EXTERNAL_LINKS = [
  { name: "ABS（アメリカンボウリングサービス）", url: "https://www.absbowling.co.jp/" },
  { name: "HI-SP（ハイ・スポーツ社）", url: "https://hi-sp.co.jp/" },
  { name: "サンブリッジ（SUNBRIDGE）", url: "https://www.sunbridge-group.com/" },
];

const INITIAL_BALLS = [
  {
    id: "b1",
    slot: 1,
    name: "ロイヤル・ベノム",
    maker: "MOTIV",
    distributor: "ABS系",
    weight: "15P",
    coreType: "対称HB",
    surface: "2000→3000→#3500 ABS",
    isSpare: false,
    isSub: false,
    gamesSinceMaint: 0,
    totalGames: 0,
    lastMaintType: "初期状態",
    hook: 7.5,
    length: 6.5,
    backend: 7.5,
  },
  {
    id: "b2",
    slot: 2,
    name: "イヴォーク・ヒステリア",
    maker: "MOTIV",
    distributor: "ABS系",
    weight: "15P",
    coreType: "非対称P",
    surface: "3000→4000→#5000 ABS",
    isSpare: false,
    isSub: false,
    gamesSinceMaint: 0,
    totalGames: 0,
    lastMaintType: "初期状態",
    hook: 8.5,
    length: 7.5,
    backend: 8.5,
  },
  {
    id: "b3",
    slot: 3,
    name: "ベノム・ショック",
    maker: "MOTIV",
    distributor: "ABS系",
    weight: "15P",
    coreType: "対称S",
    surface: "箱出し4000番",
    isSpare: false,
    isSub: false,
    gamesSinceMaint: 0,
    totalGames: 0,
    lastMaintType: "初期状態",
    hook: 7.0,
    length: 6.0,
    backend: 7.0,
  },
  {
    id: "b4",
    slot: 4,
    name: "ハイパー・ベノム",
    maker: "MOTIV",
    distributor: "ABS系",
    weight: "14P",
    coreType: "対称P",
    surface: "ポリッシュ4000番",
    isSpare: false,
    isSub: false,
    gamesSinceMaint: 0,
    totalGames: 0,
    lastMaintType: "初期状態",
    hook: 6.5,
    length: 8.0,
    backend: 8.0,
  },
  {
    id: "b5",
    slot: 5,
    name: "シャドウ・タンク",
    maker: "MOTIV",
    distributor: "ABS系",
    weight: "15P",
    coreType: "対称MCP",
    surface: "1000番",
    isSpare: false,
    isSub: false,
    gamesSinceMaint: 0,
    totalGames: 0,
    lastMaintType: "初期状態",
    hook: 8.0,
    length: 4.0,
    backend: 5.0,
  },
  {
    id: "b6",
    slot: 6,
    name: "アスパイア",
    maker: "MOTIV",
    distributor: "ABS系",
    weight: "15P",
    coreType: "スペア",
    surface: "ポリッシュ",
    isSpare: true,
    isSub: false,
    gamesSinceMaint: 0,
    totalGames: 0,
    lastMaintType: "拭き取りのみ",
    hook: 1.5,
    length: 9.5,
    backend: 2.0,
  },
  {
    id: "b7",
    slot: 7,
    name: "エリートパフォーマーハイブリッド",
    maker: "PRO-am",
    distributor: "ABS系",
    weight: "14P",
    coreType: "対称HB",
    surface: "ポリッシュ済み",
    isSpare: false,
    isSub: true,
    gamesSinceMaint: 0,
    totalGames: 0,
    lastMaintType: "ポリッシュ",
    hook: 5.5,
    length: 7.5,
    backend: 6.5,
  },
];

const INITIAL_NEWS = [
  {
    id: "n1",
    date: "2026-12-02",
    title: "ボウリングニュース＆アップデート情報枠",
    source: "ホーム",
    summary: "ホームタブではボウリングニュースを表示します。必要に応じてRSS/API連携や手動メモ追加に拡張できます。",
  },
  {
    id: "n2",
    date: "2026-12-01",
    title: "メンテ周期目安：15G手磨き / 30Gジェル＋表面調整 / 90Gリサーフェス",
    source: "運用メモ",
    summary: "スペアボールは拭き取りのみ対象。試合後は0.5G刻みで配分し、累積ゲーム数を管理します。",
  },
];

const DEFAULT_STATE = {
  activeTab: "home",
  targetAverage: 205,
  balls: INITIAL_BALLS,
  shoes: [
    { id: "s1", name: "メインシューズ", slide: "S8", heel: "H2", games: 0, memo: "" },
  ],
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
  catalog: INITIAL_BALLS.map((b) => ({
    id: `cat_${b.id}`,
    name: b.name,
    maker: b.maker,
    distributor: b.distributor,
    type: b.coreType,
    cover: b.surface,
    surface: b.surface,
    hook: b.hook,
    length: b.length,
    backend: b.backend,
  })),
  venues: [],
  tournaments: [],
  vouchers: [],
  finances: [],
  news: INITIAL_NEWS,
};

function normalizeTabId(tabId) {
  const valid = new Set(TABS.map((t) => t.id));
  if (valid.has(tabId)) return tabId;
  if (tabId === "catalog" || tabId === "ai" || tabId === "logs" || tabId === "history") {
    return "catalog_ai_logs";
  }
  return "home";
}

function loadInitialState() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (const k of LEGACY_KEYS) {
        const candidate = localStorage.getItem(k);
        if (candidate) {
          raw = candidate;
          break;
        }
      }
    }
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      activeTab: normalizeTabId(parsed.activeTab),
      balls: Array.isArray(parsed.balls) && parsed.balls.length ? parsed.balls : DEFAULT_STATE.balls,
      shoes: Array.isArray(parsed.shoes) && parsed.shoes.length ? parsed.shoes : DEFAULT_STATE.shoes,
      drillSheet: { ...DEFAULT_STATE.drillSheet, ...(parsed.drillSheet || {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function getMaintStatus(ball) {
  if (ball.isSpare) {
    return { level: "spare", label: "拭き取りのみ（対象外）" };
  }
  const g = Number(ball.gamesSinceMaint || 0);
  if (g >= 90) return { level: "danger", label: `90G到達：リサーフェス推奨（${g}G）` };
  if (g >= 30) return { level: "warn", label: `30G到達：ジェルパック＋表面調整推奨（${g}G）` };
  if (g >= 15) return { level: "info", label: `15G目安：手磨き・反応確認（${g}G）` };
  return { level: "ok", label: `良好（${g}G / 次15G）` };
}

function calcAverage(sessions, filterType = "all") {
  const target =
    filterType === "all"
      ? sessions
      : sessions.filter((s) => s.type === filterType);
  const allScores = target.flatMap((s) =>
    (s.scores || []).map((n) => Number(n)).filter((n) => !Number.isNaN(n) && n > 0)
  );
  if (!allScores.length) return null;
  const sum = allScores.reduce((a, b) => a + b, 0);
  return (sum / allScores.length).toFixed(1);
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

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [statsSubTab, setStatsSubTab] = useState("input");

  const [sessionType, setSessionType] = useState("practice");
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().slice(0, 10));
  const [scoresText, setScoresText] = useState("");
  const [totalGamesInput, setTotalGamesInput] = useState(3);
  const [allocations, setAllocations] = useState({});
  const [sessionMemo, setSessionMemo] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiMessage, setAiMessage] = useState("");

  const [makerFilter, setMakerFilter] = useState("ALL");
  const [searchText, setSearchText] = useState("");
  const [syncDistributor, setSyncDistributor] = useState("ABS系");
  const [lookupQuery, setLookupQuery] = useState("");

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
      // ignore storage quota errors
    }
  }, [state]);

  const setTab = (tabId) => setState((prev) => ({ ...prev, activeTab: normalizeTabId(tabId) }));

  const totalAllocated = useMemo(
    () => Object.values(allocations).reduce((acc, v) => acc + Number(v || 0), 0),
    [allocations]
  );

  const avgAll = useMemo(() => calcAverage(state.sessions, "all"), [state.sessions]);
  const avgTournament = useMemo(() => calcAverage(state.sessions, "tournament"), [state.sessions]);
  const avgPractice = useMemo(() => calcAverage(state.sessions, "practice"), [state.sessions]);

  const adjustAlloc = (ballId, delta) => {
    setAllocations((prev) => {
      const nextVal = Math.max(0, Number(prev[ballId] || 0) + delta);
      const copy = { ...prev };
      if (nextVal === 0) delete copy[ballId];
      else copy[ballId] = nextVal;
      return copy;
    });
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
        setScoresText(d.scores.join(", "));
        setTotalGamesInput(d.gamesCount || d.scores.length);
      } else if (d.gamesCount) {
        setTotalGamesInput(Number(d.gamesCount));
      }
      if (d.venueHint) {
        setSessionMemo((prev) => (prev ? `${prev} / ${d.venueHint}` : d.venueHint));
      }
      setAiMessage(`読取完了（モデル: ${json.model}）。0.5G配分を確認して保存してください。`);
    } catch (err) {
      setAiMessage(`スコア写真読取エラー: ${err.message}`);
    } finally {
      setAiBusy(false);
      e.target.value = "";
    }
  };

  const handleSaveSession = (e) => {
    e.preventDefault();
    const parsedScores = scoresText
      .split(/[,\s、/]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n > 0 && n <= 300);

    const gamesCount = Number(totalGamesInput) || parsedScores.length || 0;
    const newSession = {
      id: `ses_${Date.now()}`,
      date: sessionDate,
      type: sessionType,
      scores: parsedScores,
      totalGames: gamesCount,
      allocations,
      memo: sessionMemo.trim(),
    };

    setState((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions],
      balls: prev.balls.map((b) => {
        const addG = Number(allocations[b.id] || 0);
        if (!addG) return b;
        return {
          ...b,
          gamesSinceMaint: Number((Number(b.gamesSinceMaint || 0) + addG).toFixed(1)),
          totalGames: Number((Number(b.totalGames || 0) + addG).toFixed(1)),
        };
      }),
    }));

    setScoresText("");
    setAllocations({});
    setSessionMemo("");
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

  const handleCatalogSync = async () => {
    setAiBusy(true);
    setAiMessage("カタログ同期中...");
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
          maker: b.maker || "不明",
          distributor: b.distributor || syncDistributor,
          type: b.type || "対称",
          cover: b.cover || "",
          surface: b.surface || "",
          hook: Number(b.hook ?? 6),
          length: Number(b.length ?? 6),
          backend: Number(b.backend ?? 6),
        }));

      setState((prev) => ({
        ...prev,
        catalog: [...added, ...prev.catalog],
      }));
      setAiMessage(`${added.length}件を追加しました（モデル: ${json.model}）。`);
    } catch (err) {
      setAiMessage(`同期エラー: ${err.message}`);
    } finally {
      setAiBusy(false);
    }
  };

  const handleBallLookup = async () => {
    if (!lookupQuery.trim()) return;
    setAiBusy(true);
    setAiMessage("ボールスペック検索中...");
    try {
      const res = await fetch("/api/parse-ball", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "ball_lookup", query: lookupQuery.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "検索失敗");

      const items = (json.balls || []).map((b, idx) => ({
        id: `cat_${Date.now()}_${idx}`,
        name: b.name || lookupQuery.trim(),
        maker: b.maker || "不明",
        distributor: b.distributor || "",
        type: b.type || "対称",
        cover: b.cover || "",
        surface: b.surface || "",
        hook: Number(b.hook ?? 6),
        length: Number(b.length ?? 6),
        backend: Number(b.backend ?? 6),
      }));

      setState((prev) => ({
        ...prev,
        catalog: [...items, ...prev.catalog],
      }));
      setLookupQuery("");
      setAiMessage(`${items.length}件をカタログに追加しました（モデル: ${json.model}）。`);
    } catch (err) {
      setAiMessage(`検索エラー: ${err.message}`);
    } finally {
      setAiBusy(false);
    }
  };

  const addCatalogToArsenal = (catItem) => {
    const exists = state.balls.some((b) => b.name === catItem.name);
    if (exists) return;
    setState((prev) => ({
      ...prev,
      balls: [
        ...prev.balls,
        {
          id: `b_${Date.now()}`,
          slot: prev.balls.length + 1,
          name: catItem.name,
          maker: catItem.maker,
          distributor: catItem.distributor || "ABS系",
          weight: "15P",
          coreType: catItem.type || "対称",
          surface: catItem.surface || catItem.cover || "箱出し",
          isSpare: catItem.type === "スペア",
          isSub: false,
          gamesSinceMaint: 0,
          totalGames: 0,
          lastMaintType: "カタログ追加",
          hook: catItem.hook ?? 6,
          length: catItem.length ?? 6,
          backend: catItem.backend ?? 6,
        },
      ],
    }));
  };

  const exportBackupJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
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
      setAiMessage("バックアップからデータを復元しました。");
    } catch {
      setAiMessage("JSONファイルの読み込みに失敗しました。");
    } finally {
      e.target.value = "";
    }
  };

  const filteredCatalog = useMemo(() => {
    return state.catalog.filter((item) => {
      const matchMaker =
        makerFilter === "ALL" ||
        item.maker === makerFilter ||
        item.distributor === makerFilter;
      const q = searchText.trim().toLowerCase();
      const matchText =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.maker || "").toLowerCase().includes(q);
      return matchMaker && matchText;
    });
  }, [state.catalog, makerFilter, searchText]);

  const balanceSummary = useMemo(() => {
    const income = state.finances
      .filter((f) => f.kind === "income")
      .reduce((a, b) => a + Number(b.amount || 0), 0);
    const expense = state.finances
      .filter((f) => f.kind === "expense")
      .reduce((a, b) => a + Number(b.amount || 0), 0);
    return { income, expense, net: income - expense };
  }, [state.finances]);

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: 16, fontFamily: "sans-serif" }}>
      <header style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, margin: "0 0 10px" }}>ボウリング・アーセナル＆メンテ管理</h1>
        <nav style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                padding: "8px 14px",
                borderRadius: 8,
                border: "1px solid #ccc",
                fontWeight: state.activeTab === t.id ? "bold" : "normal",
                background: state.activeTab === t.id ? "#1e293b" : "#fff",
                color: state.activeTab === t.id ? "#fff" : "#111",
                cursor: "pointer",
              }}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      {/* 1. ホームタブ */}
      {state.activeTab === "home" && (
        <section>
          <h2>ボウリングニュース</h2>
          <div style={{ display: "grid", gap: 12 }}>
            {state.news.map((n) => (
              <article
                key={n.id}
                style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12, background: "#fafafa" }}
              >
                <div style={{ fontSize: 12, color: "#666" }}>
                  {n.date} / {n.source}
                </div>
                <h3 style={{ margin: "4px 0" }}>{n.title}</h3>
                <p style={{ margin: 0 }}>{n.summary}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 2. 成績タブ */}
      {state.activeTab === "stats" && (
        <section>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 12, color: "#666" }}>全体アベレージ</div>
              <div style={{ fontSize: 26, fontWeight: "bold" }}>{avgAll ?? "-"}</div>
            </div>
            <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 12, color: "#666" }}>競技会アベレージ</div>
              <div style={{ fontSize: 26, fontWeight: "bold" }}>{avgTournament ?? "-"}</div>
            </div>
            <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 12, color: "#666" }}>練習アベレージ</div>
              <div style={{ fontSize: 26, fontWeight: "bold" }}>{avgPractice ?? "-"}</div>
            </div>
            <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
              <label style={{ fontSize: 12, color: "#666", display: "block" }}>目標アベレージ</label>
              <input
                type="number"
                value={state.targetAverage}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, targetAverage: Number(e.target.value) || 0 }))
                }
                style={{ width: 90, fontSize: 20, fontWeight: "bold", marginTop: 4 }}
              />
              {avgAll && (
                <div style={{ fontSize: 12, marginTop: 4 }}>
                  目標差: {(Number(avgAll) - Number(state.targetAverage)).toFixed(1)}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <button
              type="button"
              onClick={() => setStatsSubTab("input")}
              style={{
                padding: "6px 12px",
                borderRadius: 6,
                border: "1px solid #ccc",
                fontWeight: statsSubTab === "input" ? "bold" : "normal",
              }}
            >
              記録・入力（0.5G配分）
            </button>
            <button
              type="button"
              onClick={() => setStatsSubTab("matrix")}
              style={{
                padding: "6px 12px",
                borderRadius: 6,
                border: "1px solid #ccc",
                fontWeight: statsSubTab === "matrix" ? "bold" : "normal",
              }}
            >
              2D分析（パフォーマンスマトリクス）
            </button>
          </div>

          {statsSubTab === "input" && (
            <form
              onSubmit={handleSaveSession}
              style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14, display: "grid", gap: 12 }}
            >
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                <label>
                  区分：
                  <select
                    value={sessionType}
                    onChange={(e) => setSessionType(e.target.value)}
                    style={{ marginLeft: 6 }}
                  >
                    <option value="practice">練習</option>
                    <option value="tournament">競技会</option>
                  </select>
                </label>
                <label>
                  日付：
                  <input
                    type="date"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    style={{ marginLeft: 6 }}
                  />
                </label>
                <label>
                  総ゲーム数：
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={totalGamesInput}
                    onChange={(e) => setTotalGamesInput(e.target.value)}
                    style={{ width: 70, marginLeft: 6 }}
                  />
                </label>
                <label style={{ fontSize: 13 }}>
                  写真からスコア読取：
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    disabled={aiBusy}
                    onChange={handleScoreImageUpload}
                    style={{ marginLeft: 6 }}
                  />
                </label>
              </div>

              {aiMessage && <div style={{ fontSize: 13, color: "#0f766e" }}>{aiMessage}</div>}

              <label style={{ display: "block" }}>
                スコア（カンマ or スペース区切り・任意）：
                <input
                  type="text"
                  placeholder="例: 212, 189, 225"
                  value={scoresText}
                  onChange={(e) => setScoresText(e.target.value)}
                  style={{ width: "100%", marginTop: 4, padding: 6 }}
                />
              </label>

              <div>
                <div style={{ fontWeight: "bold", marginBottom: 6 }}>
                  試合後 0.5G刻みボール配分（配分合計: {totalAllocated.toFixed(1)}G / 総G: {Number(totalGamesInput || 0).toFixed(1)}G）
                </div>
                <div style={{ display: "grid", gap: 6 }}>
                  {state.balls.map((ball) => {
                    const val = Number(allocations[ball.id] || 0);
                    return (
                      <div
                        key={ball.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          border: "1px solid #eee",
                          borderRadius: 6,
                          padding: "6px 10px",
                        }}
                      >
                        <span>
                          <strong>{ball.name}</strong> ({ball.weight} / {ball.surface})
                        </span>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <button type="button" onClick={() => adjustAlloc(ball.id, -0.5)}>
                            -0.5
                          </button>
                          <span style={{ minWidth: 42, textAlign: "center", fontWeight: "bold" }}>
                            {val.toFixed(1)}G
                          </span>
                          <button type="button" onClick={() => adjustAlloc(ball.id, 0.5)}>
                            +0.5
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <input
                type="text"
                placeholder="メモ（オイルパターン・レーン感触など）"
                value={sessionMemo}
                onChange={(e) => setSessionMemo(e.target.value)}
                style={{ padding: 6 }}
              />

              <button
                type="submit"
                style={{
                  padding: "10px 16px",
                  borderRadius: 8,
                  background: "#1e293b",
                  color: "#fff",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                スコア＆0.5G配分を保存
              </button>
            </form>
          )}

          {statsSubTab === "matrix" && (
            <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 14 }}>
              <h3 style={{ marginTop: 0 }}>2Dパフォーマンスマトリクス（横軸: 走り/Length 1-10、縦軸: 曲がり/Hook 1-10）</h3>
              <div
                style={{
                  position: "relative",
                  height: 320,
                  border: "1px solid #94a3b8",
                  borderRadius: 8,
                  background: "#f8fafc",
                }}
              >
                {state.balls.map((b) => {
                  const leftPct = Math.min(90, Math.max(8, Number(b.length ?? 6) * 9));
                  const bottomPct = Math.min(86, Math.max(8, Number(b.hook ?? 6) * 8));
                  return (
                    <div
                      key={b.id}
                      style={{
                        position: "absolute",
                        left: `${leftPct}%`,
                        bottom: `${bottomPct}%`,
                        transform: "translate(-50%, 50%)",
                        background: b.isSub ? "#e2e8f0" : "#1e293b",
                        color: b.isSub ? "#111" : "#fff",
                        padding: "4px 8px",
                        borderRadius: 6,
                        fontSize: 11,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {b.name} ({b.weight})
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 3. アーセナルタブ */}
      {state.activeTab === "arsenal" && (
        <section style={{ display: "grid", gap: 16 }}>
          <div>
            <h2 style={{ marginTop: 0 }}>マイボール＆メンテナンス状況</h2>
            <div style={{ display: "grid", gap: 8 }}>
              {state.balls.map((b) => {
                const st = getMaintStatus(b);
                return (
                  <div
                    key={b.id}
                    style={{
                      border: "1px solid #ddd",
                      borderRadius: 8,
                      padding: 12,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 8,
                    }}
                  >
                    <div>
                      <strong>
                        {b.name}（{b.weight} / {b.coreType}）
                      </strong>
                      {b.isSub && <span style={{ marginLeft: 6, fontSize: 12 }}>[サブ保管]</span>}
                      <div style={{ fontSize: 13, color: "#444" }}>
                        表面: {b.surface} / 累積: {Number(b.totalGames || 0).toFixed(1)}G / 前回: {b.lastMaintType}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: "bold", marginTop: 2 }}>{st.label}</div>
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {b.isSpare ? (
                        <button
                          type="button"
                          onClick={() => handleMaintenanceAction(b.id, "拭き取り", false)}
                        >
                          拭き取り記録
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleMaintenanceAction(b.id, "15G手磨き", true)}
                          >
                            手磨き(15G)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMaintenanceAction(b.id, "30Gジェル＋表面調整", true)}
                          >
                            ジェル+調整(30G)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMaintenanceAction(b.id, "90Gリサーフェス", true)}
                          >
                            リサーフェス(90G)
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            <h3 style={{ marginTop: 0 }}>シューズ管理</h3>
            {state.shoes.map((s) => (
              <div key={s.id} style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <input
                  type="text"
                  value={s.name}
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
                  style={{ width: 70 }}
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
                  style={{ width: 70 }}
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

          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            <h3 style={{ marginTop: 0 }}>ドリルメジャーシート</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8 }}>
              <input
                type="text"
                placeholder="スパン"
                value={state.drillSheet.span}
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
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    drillSheet: { ...prev.drillSheet, pitch: e.target.value },
                  }))
                }
              />
            </div>
          </div>
        </section>
      )}

      {/* 4. ツールタブ */}
      {state.activeTab === "tools" && (
        <section style={{ display: "grid", gap: 16 }}>
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            <h3 style={{ marginTop: 0 }}>ボウリング場登録</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              <input
                type="text"
                placeholder="センター名"
                value={venueForm.name}
                onChange={(e) => setVenueForm({ ...venueForm, name: e.target.value })}
              />
              <input
                type="number"
                placeholder="レーン数"
                style={{ width: 90 }}
                value={venueForm.lanes}
                onChange={(e) => setVenueForm({ ...venueForm, lanes: e.target.value })}
              />
              <input
                type="text"
                placeholder="オイル傾向メモ"
                value={venueForm.oilMemo}
                onChange={(e) => setVenueForm({ ...venueForm, oilMemo: e.target.value })}
              />
              <button
                type="button"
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
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {state.venues.map((v) => (
                <li key={v.id}>
                  <strong>{v.name}</strong>（{v.lanes || "-"}L）- {v.oilMemo}
                </li>
              ))}
            </ul>
          </div>

          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            <h3 style={{ marginTop: 0 }}>大会スケジュール登録</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              <input
                type="date"
                value={tourneyForm.date}
                onChange={(e) => setTourneyForm({ ...tourneyForm, date: e.target.value })}
              />
              <input
                type="text"
                placeholder="大会名"
                value={tourneyForm.name}
                onChange={(e) => setTourneyForm({ ...tourneyForm, name: e.target.value })}
              />
              <input
                type="text"
                placeholder="会場"
                value={tourneyForm.venue}
                onChange={(e) => setTourneyForm({ ...tourneyForm, venue: e.target.value })}
              />
              <button
                type="button"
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
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {state.tournaments.map((t) => (
                <li key={t.id}>
                  {t.date} <strong>{t.name}</strong> @ {t.venue}
                </li>
              ))}
            </ul>
          </div>

          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            <h3 style={{ marginTop: 0 }}>金券管理（お店ごと）</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              <input
                type="text"
                placeholder="お店・センター名"
                value={voucherForm.shop}
                onChange={(e) => setVoucherForm({ ...voucherForm, shop: e.target.value })}
              />
              <input
                type="number"
                min="1"
                style={{ width: 70 }}
                value={voucherForm.count}
                onChange={(e) => setVoucherForm({ ...voucherForm, count: Number(e.target.value) })}
              />
              <input
                type="date"
                value={voucherForm.expiry}
                onChange={(e) => setVoucherForm({ ...voucherForm, expiry: e.target.value })}
              />
              <button
                type="button"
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
                <div key={vc.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <strong>{vc.shop}</strong>：残り <strong>{vc.count}枚</strong>（期限: {vc.expiry || "なし"}）
                  <button
                    type="button"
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

          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            <h3 style={{ marginTop: 0 }}>お金の管理</h3>
            <div style={{ marginBottom: 8, fontSize: 14 }}>
              収入: ¥{balanceSummary.income.toLocaleString()} / 支出: ¥
              {balanceSummary.expense.toLocaleString()} / 収支: ¥
              {balanceSummary.net.toLocaleString()}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              <input
                type="date"
                value={financeForm.date}
                onChange={(e) => setFinanceForm({ ...financeForm, date: e.target.value })}
              />
              <select
                value={financeForm.kind}
                onChange={(e) => setFinanceForm({ ...financeForm, kind: e.target.value })}
              >
                <option value="expense">支出</option>
                <option value="income">収入</option>
              </select>
              <input
                type="text"
                placeholder="項目（ゲーム代・大会費・メンテ代等）"
                value={financeForm.category}
                onChange={(e) => setFinanceForm({ ...financeForm, category: e.target.value })}
              />
              <input
                type="number"
                placeholder="金額"
                style={{ width: 100 }}
                value={financeForm.amount}
                onChange={(e) => setFinanceForm({ ...financeForm, amount: e.target.value })}
              />
              <button
                type="button"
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
        </section>
      )}

      {/* 5. カタログ・AI・履歴タブ */}
      {state.activeTab === "catalog_ai_logs" && (
        <section style={{ display: "grid", gap: 16 }}>
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            <h3 style={{ marginTop: 0 }}>外部サイトリンク（3大代理店）</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {EXTERNAL_LINKS.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: "8px 12px",
                    border: "1px solid #94a3b8",
                    borderRadius: 6,
                    textDecoration: "none",
                    color: "#111",
                    background: "#f8fafc",
                  }}
                >
                  {link.name} ↗
                </a>
              ))}
            </div>
          </div>

          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            <h3 style={{ marginTop: 0 }}>AI機能（カタログ一括同期・ボール検索）</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              <select
                value={syncDistributor}
                onChange={(e) => setSyncDistributor(e.target.value)}
              >
                {Object.keys(DISTRIBUTOR_GROUPS).map((g) => (
                  <option key={g} value={g}>
                    {g}（{DISTRIBUTOR_GROUPS[g].join(" / ")}）
                  </option>
                ))}
              </select>
              <button type="button" disabled={aiBusy} onClick={handleCatalogSync}>
                一括同期（最大4件）
              </button>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                type="text"
                placeholder="ボール名でAIスペック補完"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
              />
              <button type="button" disabled={aiBusy} onClick={handleBallLookup}>
                AI登録
              </button>
            </div>
            {aiMessage && <div style={{ marginTop: 8, fontSize: 13, color: "#0f766e" }}>{aiMessage}</div>}
          </div>

          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            <h3 style={{ marginTop: 0 }}>メーカーカタログ</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
              {["ALL", "ABS系", "ハイスポーツ系", "サンブリッジ系"].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setMakerFilter(chip)}
                  style={{ fontWeight: makerFilter === chip ? "bold" : "normal" }}
                >
                  {chip}
                </button>
              ))}
              <input
                type="text"
                placeholder="ボール名・メーカー検索"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <div style={{ display: "grid", gap: 6 }}>
              {filteredCatalog.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: "1px solid #eee",
                    paddingBottom: 6,
                  }}
                >
                  <div>
                    <strong>{item.name}</strong> ({item.maker} / {item.type}) - {item.surface}
                  </div>
                  <button type="button" onClick={() => addCatalogToArsenal(item)}>
                    アーセナルに追加
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            <h3 style={{ marginTop: 0 }}>バックアップ（JSON保存・復元）</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <button type="button" onClick={exportBackupJson}>
                JSONバックアップ保存
              </button>
              <label style={{ fontSize: 13 }}>
                JSON復元：
                <input type="file" accept="application/json" onChange={importBackupJson} />
              </label>
            </div>
          </div>

          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            <h3 style={{ marginTop: 0 }}>履歴・ログ</h3>
            <div style={{ marginBottom: 10 }}>
              <strong>スコア履歴</strong>
              <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>
                {state.sessions.map((s) => (
                  <li key={s.id}>
                    {s.date} [{s.type === "tournament" ? "競技会" : "練習"}] {s.totalGames}G
                    {s.scores?.length ? ` (${s.scores.join(", ")})` : ""} {s.memo && `- ${s.memo}`}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <strong>メンテナンス履歴</strong>
              <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>
                {state.maintLogs.map((m) => (
                  <li key={m.id}>
                    {m.date} {m.ballName}: {m.action}（実施時 {m.gamesAtAction}G）
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}