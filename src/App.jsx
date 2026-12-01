import React, { useState, useEffect } from 'react';
import {
  Plus,
  Minus,
  RotateCcw,
  Wrench,
  History,
  Compass,
  Layers,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Trash2,
  Edit3,
  X
} from 'lucide-react';

// MOTIV ボールカタログ（選択式追加用）
const MOTIV_CATALOG = [
  {
    id: 'jackal-ghost-v2',
    name: 'ジャッカル・ゴースト V2',
    type: '非対称S',
    core: 'Predator V2 (非対称)',
    cover: 'Leverage HFS Solid',
    defaultFinish: '箱出し（3000番）',
    x: 22,
    y: 88,
    color: '#6b21a8',
    badge: 'bg-purple-900 text-purple-100 border-purple-500'
  },
  {
    id: 'jackal-onyx',
    name: 'ジャッカル・オニキス',
    type: '非対称S',
    core: 'Predator V2 (非対称)',
    cover: 'Leverage HXC Solid',
    defaultFinish: '箱出し（1000番）',
    x: 12,
    y: 95,
    color: '#dc2626',
    badge: 'bg-red-950 text-red-100 border-red-600'
  },
  {
    id: 'forge-fuel',
    name: 'フォージ・フューエル',
    type: '対称S',
    core: 'Detonator (対称)',
    cover: 'Leverage MXT Solid',
    defaultFinish: '箱出し（1000番）',
    x: 20,
    y: 84,
    color: '#ea580c',
    badge: 'bg-orange-900 text-orange-100 border-orange-500'
  },
  {
    id: 'royal-venom',
    name: 'ロイヤル・ベノム',
    type: '対称HB',
    core: 'Torx V3 (対称)',
    cover: 'Leverage MXC Hybrid',
    defaultFinish: '#3500 (ABS)',
    x: 34,
    y: 78,
    color: '#2563eb',
    badge: 'bg-blue-900 text-blue-100 border-blue-500'
  },
  {
    id: 'evoke-hysteria',
    name: 'イヴォーク・ヒステリア',
    type: '非対称P',
    core: 'Overload (非対称)',
    cover: 'Propulsion MXV Pearl',
    defaultFinish: '#5000 (ABS)',
    x: 52,
    y: 82,
    color: '#7c3aed',
    badge: 'bg-violet-900 text-violet-100 border-violet-500'
  },
  {
    id: 'primal-shock',
    name: 'プライマル・ショック',
    type: '対称S',
    core: 'Impulse V2 (対称)',
    cover: 'Turmoil MFS Solid',
    defaultFinish: '箱出し（4000番）',
    x: 42,
    y: 72,
    color: '#16a34a',
    badge: 'bg-emerald-900 text-emerald-100 border-emerald-500'
  },
  {
    id: 'venom-shock',
    name: 'ベノム・ショック',
    type: '対称S',
    core: 'Gear (対称)',
    cover: 'Turmoil MFS Solid',
    defaultFinish: '箱出し（4000番）',
    x: 48,
    y: 62,
    color: '#7e22ce',
    badge: 'bg-purple-800 text-purple-100 border-purple-400'
  },
  {
    id: 'supreme-venom',
    name: 'サプリーム・ベノム',
    type: '対称P',
    core: 'Gear (対称)',
    cover: 'Propulsion MFX Pearl',
    defaultFinish: '箱出し（5000番）',
    x: 68,
    y: 56,
    color: '#0891b2',
    badge: 'bg-cyan-900 text-cyan-100 border-cyan-500'
  },
  {
    id: 'hyper-venom',
    name: 'ハイパー・ベノム',
    type: '対称P',
    core: 'Gear (対称)',
    cover: 'Propulsion MXR Pearl',
    defaultFinish: 'ポリッシュ (4000番)',
    x: 74,
    y: 50,
    color: '#db2777',
    badge: 'bg-pink-900 text-pink-100 border-pink-500'
  },
  {
    id: 'shadow-tank',
    name: 'シャドウ・タンク',
    type: '対称MCP',
    core: 'Gear (対称)',
    cover: 'Frixion M5 MCP',
    defaultFinish: '1000番',
    x: 28,
    y: 28,
    color: '#475569',
    badge: 'bg-slate-800 text-slate-100 border-slate-500'
  },
  {
    id: 'aspire',
    name: 'アスパイア',
    type: 'スペア',
    core: 'Hollow-Point',
    cover: 'Polyester',
    defaultFinish: 'ポリッシュ',
    x: 92,
    y: 10,
    color: '#0284c7',
    badge: 'bg-sky-900 text-sky-100 border-sky-500'
  }
];

const INITIAL_BALLS = [
  {
    id: 'ball-1',
    slot: '1',
    name: 'ロイヤル・ベノム',
    weight: '15P',
    type: '対称HB',
    core: 'Torx V3 (対称)',
    cover: 'Leverage MXC Hybrid',
    finish: '2000→3000→#3500 (ABS)',
    totalGames: 20.58,
    sinceSand: 20.58,
    sinceGel: 20.58,
    sinceResurface: 20.58,
    isSpare: false,
    x: 34,
    y: 78,
    color: '#2563eb'
  },
  {
    id: 'ball-2',
    slot: '2',
    name: 'イヴォーク・ヒステリア',
    weight: '15P',
    type: '非対称P',
    core: 'Overload (非対称)',
    cover: 'Propulsion MXV Pearl',
    finish: '3000→4000→#5000 (ABS)',
    totalGames: 169.0,
    sinceSand: 19.0,
    sinceGel: 19.0,
    sinceResurface: 79.0,
    isSpare: false,
    x: 52,
    y: 82,
    color: '#7c3aed'
  },
  {
    id: 'ball-3',
    slot: '3',
    name: 'ベノム・ショック',
    weight: '15P',
    type: '対称S',
    core: 'Gear (対称)',
    cover: 'Turmoil MFS Solid',
    finish: '箱出し（4000番）',
    totalGames: 0.0,
    sinceSand: 0.0,
    sinceGel: 0.0,
    sinceResurface: 0.0,
    isSpare: false,
    x: 48,
    y: 62,
    color: '#7e22ce'
  },
  {
    id: 'ball-4',
    slot: '4',
    name: 'ハイパー・ベノム',
    weight: '14P',
    type: '対称P',
    core: 'Gear (対称)',
    cover: 'Propulsion MXR Pearl',
    finish: 'ポリッシュ (4000番)',
    totalGames: 161.0,
    sinceSand: 11.0,
    sinceGel: 11.0,
    sinceResurface: 71.0,
    isSpare: false,
    x: 74,
    y: 50,
    color: '#db2777'
  },
  {
    id: 'ball-5',
    slot: '5',
    name: 'シャドウ・タンク',
    weight: '15P',
    type: '対称MCP',
    core: 'Gear (対称)',
    cover: 'Frixion M5 MCP',
    finish: '1000番',
    totalGames: 109.28,
    sinceSand: 9.28,
    sinceGel: 9.28,
    sinceResurface: 19.28,
    isSpare: false,
    x: 28,
    y: 28,
    color: '#475569'
  },
  {
    id: 'ball-6',
    slot: '6',
    name: 'アスパイア',
    weight: '15P',
    type: 'スペア',
    core: 'Hollow-Point',
    cover: 'Polyester',
    finish: 'ポリッシュ',
    totalGames: 0.0,
    sinceSand: 0.0,
    sinceGel: 0.0,
    sinceResurface: 0.0,
    isSpare: true,
    x: 92,
    y: 10,
    color: '#0284c7'
  }
];

const STORAGE_KEY_BALLS = 'motiv_arsenal_balls_v2';
const STORAGE_KEY_LOGS = 'motiv_arsenal_logs_v2';

const round2 = (num) => Math.max(0, Math.round(num * 100) / 100);

export default function App() {
  const [activeTab, setActiveTab] = useState('arsenal');
  const [balls, setBalls] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BALLS);
      if (saved) return JSON.parse(saved);
      const legacy = localStorage.getItem('bowling_arsenal_balls_v1');
      if (legacy) return JSON.parse(legacy);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_BALLS;
  });

  const [logs, setLogs] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LOGS);
      if (saved) return JSON.parse(saved);
      const legacy = localStorage.getItem('bowling_arsenal_logs_v1');
      if (legacy) return JSON.parse(legacy);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [toast, setToast] = useState(null);
  const [maintModalBall, setMaintModalBall] = useState(null);
  const [maintType, setMaintType] = useState('sand');
  const [maintFinish, setMaintFinish] = useState('');
  const [maintNote, setMaintNote] = useState('');

  // MOTIVボール選択追加モーダル用
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCatalogId, setSelectedCatalogId] = useState(MOTIV_CATALOG[0].id);
  const [newWeight, setNewWeight] = useState('15P');
  const [newSlot, setNewSlot] = useState('0');
  const [newFinish, setNewFinish] = useState(MOTIV_CATALOG[0].defaultFinish);
  const [newTotalGames, setNewTotalGames] = useState('0');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_BALLS, JSON.stringify(balls));
  }, [balls]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
  }, [logs]);

  const showToast = (message, canUndo = false) => {
    setToast({ message, canUndo, id: Date.now() });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // ゲーム数加算・減算（誤入力修正対応）
  const handleAdjustGames = (ballId, delta) => {
    const target = balls.find((b) => b.id === ballId);
    if (!target) return;

    if (delta < 0 && target.totalGames <= 0 && target.sinceSand <= 0) {
      showToast(`${target.name} はすでに0Gです`);
      return;
    }

    setBalls((prev) =>
      prev.map((b) => {
        if (b.id !== ballId) return b;
        return {
          ...b,
          totalGames: round2(b.totalGames + delta),
          sinceSand: round2(b.sinceSand + delta),
          sinceGel: round2(b.sinceGel + delta),
          sinceResurface: round2(b.sinceResurface + delta)
        };
      })
    );

    const label =
      delta === 1
        ? '+1G'
        : delta === 0.5
        ? '+0.5G'
        : delta === 0.08
        ? '+1投 (0.08G)'
        : delta === -1
        ? '-1G (修正)'
        : delta === -0.5
        ? '-0.5G (修正)'
        : '-1投 (修正)';

    const newLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString('ja-JP', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }),
      ballId,
      ballName: target.name,
      actionType: delta > 0 ? 'add' : 'sub',
      delta,
      detail: `${label}`
    };

    setLogs((prev) => [newLog, ...prev].slice(0, 100));
    showToast(`${target.name}: ${label}`, true);
  };

  // 直前の操作を1つ取り消す
  const handleUndoLast = () => {
    if (logs.length === 0) return;
    const last = logs[0];
    if (last.actionType === 'add' || last.actionType === 'sub') {
      setBalls((prev) =>
        prev.map((b) => {
          if (b.id !== last.ballId) return b;
          return {
            ...b,
            totalGames: round2(b.totalGames - last.delta),
            sinceSand: round2(b.sinceSand - last.delta),
            sinceGel: round2(b.sinceGel - last.delta),
            sinceResurface: round2(b.sinceResurface - last.delta)
          };
        })
      );
      setLogs((prev) => prev.slice(1));
      setToast(null);
      showToast(`「${last.ballName} ${last.detail}」を取り消しました`);
    }
  };

  // メンテナンスモーダルを開く
  const openMaintModal = (ball) => {
    setMaintModalBall(ball);
    setMaintType('sand');
    setMaintFinish(ball.finish);
    setMaintNote('');
  };

  // メンテナンス完了登録
  const handleSaveMaintenance = () => {
    if (!maintModalBall) return;
    const typeLabels = {
      sand: '15G手磨き（サンディング）',
      gel: '30Gジェルパック＋表面調整',
      resurface: '90Gリサーフェス',
      finishOnly: '表面番手・仕上げ変更'
    };

    setBalls((prev) =>
      prev.map((b) => {
        if (b.id !== maintModalBall.id) return b;
        return {
          ...b,
          finish: maintFinish || b.finish,
          sinceSand:
            maintType === 'sand' || maintType === 'gel' || maintType === 'resurface'
              ? 0
              : b.sinceSand,
          sinceGel:
            maintType === 'gel' || maintType === 'resurface' ? 0 : b.sinceGel,
          sinceResurface: maintType === 'resurface' ? 0 : b.sinceResurface
        };
      })
    );

    const newLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString('ja-JP', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }),
      ballId: maintModalBall.id,
      ballName: maintModalBall.name,
      actionType: 'maint',
      delta: 0,
      detail: `${typeLabels[maintType]}（仕上げ: ${maintFinish}）${
        maintNote ? ` - ${maintNote}` : ''
      }`
    };

    setLogs((prev) => [newLog, ...prev].slice(0, 100));
    showToast(`${maintModalBall.name} のメンテナンスを記録しました`);
    setMaintModalBall(null);
  };

  // MOTIVカタログ選択変更時
  const handleCatalogSelect = (catalogId) => {
    setSelectedCatalogId(catalogId);
    const found = MOTIV_CATALOG.find((item) => item.id === catalogId);
    if (found) {
      setNewFinish(found.defaultFinish);
    }
  };

  // MOTIVボール新規追加実行
  const handleAddMotivBall = () => {
    const spec = MOTIV_CATALOG.find((item) => item.id === selectedCatalogId);
    if (!spec) return;
    const initG = Math.max(0, parseFloat(newTotalGames) || 0);

    const newBall = {
      id: `ball-${Date.now()}`,
      slot: newSlot || String(balls.length + 1),
      name: spec.name,
      weight: newWeight,
      type: spec.type,
      core: spec.core,
      cover: spec.cover,
      finish: newFinish || spec.defaultFinish,
      totalGames: round2(initG),
      sinceSand: 0,
      sinceGel: 0,
      sinceResurface: 0,
      isSpare: spec.type === 'スペア',
      x: spec.x,
      y: spec.y,
      color: spec.color
    };

    setBalls((prev) => {
      const updated = [...prev, newBall];
      return updated.sort((a, b) => Number(a.slot) - Number(b.slot));
    });

    setLogs((prev) => [
      {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleString('ja-JP', {
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        }),
        ballId: newBall.id,
        ballName: newBall.name,
        actionType: 'add_ball',
        delta: 0,
        detail: `MOTIVアーセナルに追加（${newWeight} / ${newBall.finish}）`
      },
      ...prev
    ]);

    setShowAddModal(false);
    showToast(`${spec.name}（${newWeight}）をアーセナルに追加しました`);
  };

  const handleDeleteBall = (ball) => {
    if (window.confirm(`「${ball.name}（${ball.weight}）」を一覧から削除しますか？`)) {
      setBalls((prev) => prev.filter((b) => b.id !== ball.id));
      showToast(`${ball.name} を削除しました`);
    }
  };

  // JSONバックアップ出力
  const handleExportJSON = () => {
    const data = JSON.stringify({ balls, logs, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `motiv-arsenal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('バックアップファイルを保存しました');
  };

  // JSONバックアップ復元
  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (Array.isArray(parsed.balls)) {
          setBalls(parsed.balls);
          if (Array.isArray(parsed.logs)) setLogs(parsed.logs);
          showToast('バックアップデータを復元しました');
        } else {
          alert('無効なバックアップファイルです');
        }
      } catch {
        alert('ファイルの読み込みに失敗しました');
      }
    };
    reader.readAsText(file);
  };

  const getGaugeColor = (current, limit) => {
    const ratio = current / limit;
    if (ratio >= 1) return 'bg-red-500';
    if (ratio >= 0.75) return 'bg-amber-400';
    return 'bg-emerald-500';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 font-sans select-none">
      {/* ヘッダー */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-purple-600/30 text-purple-300 border border-purple-500/40 rounded">
              MOTIV ARSENAL
            </span>
            <h1 className="text-base font-bold tracking-tight text-white">
              マイアーセナル＆メンテ管理
            </h1>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            15G手磨き / 30Gジェル / 90Gリサーフェス自動追跡
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedCatalogId(MOTIV_CATALOG[0].id);
            setNewFinish(MOTIV_CATALOG[0].defaultFinish);
            setNewSlot('0');
            setNewWeight('15P');
            setNewTotalGames('0');
            setShowAddModal(true);
          }}
          className="flex items-center gap-1 bg-purple-600 hover:bg-purple-500 active:scale-95 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-lg shadow-purple-900/40 transition"
        >
          <Plus className="w-4 h-4" />
          MOTIV追加
        </button>
      </header>

      {/* メインコンテンツ */}
      <main className="max-w-xl mx-auto px-3 pt-3 space-y-3">
        {activeTab === 'arsenal' && (
          <>
            {balls.map((ball) => {
              const sandRem = round2(15 - ball.sinceSand);
              const gelRem = round2(30 - ball.sinceGel);
              const resurfRem = round2(90 - ball.sinceResurface);
              const needsAttention = !ball.isSpare && (sandRem <= 5 || gelRem <= 6);

              return (
                <div
                  key={ball.id}
                  className={`bg-slate-900/90 border rounded-2xl p-3.5 shadow-md transition ${
                    needsAttention ? 'border-amber-500/60' : 'border-slate-800'
                  }`}
                >
                  {/* 上段：ボール情報＆メンテボタン */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center font-extrabold text-sm text-white shrink-0 shadow-inner mt-0.5"
                        style={{ backgroundColor: ball.color || '#7e22ce' }}
                      >
                        {ball.slot}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h2 className="font-bold text-base text-white leading-tight">
                            {ball.name}
                          </h2>
                          <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {ball.weight} / {ball.type}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          仕上げ: <span className="text-purple-300 font-medium">{ball.finish}</span>
                        </p>
                        {ball.core && (
                          <p className="text-[11px] text-slate-500">
                            {ball.core} × {ball.cover}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => openMaintModal(ball)}
                        className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-700"
                      >
                        <Wrench className="w-3.5 h-3.5 text-purple-400" />
                        メンテ
                      </button>
                      <button
                        onClick={() => handleDeleteBall(ball)}
                        className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg"
                        title="削除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* 中段：通算G＆メンテゲージ */}
                  <div className="mt-3 pt-2.5 border-t border-slate-800/80">
                    <div className="flex items-baseline justify-between mb-2">
                      <span className="text-xs text-slate-400">
                        通算投球: <strong className="text-white text-sm">{ball.totalGames.toFixed(2)} G</strong>
                      </span>
                      {!ball.isSpare ? (
                        <span
                          className={`text-xs font-bold ${
                            sandRem <= 0
                              ? 'text-red-400'
                              : sandRem <= 5
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {sandRem <= 0
                            ? `15G手磨き 超過 (+${Math.abs(sandRem).toFixed(2)}G)`
                            : `手磨きまであと ${sandRem.toFixed(2)}G`}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">スペア専用（拭き取りのみ）</span>
                      )}
                    </div>

                    {!ball.isSpare && (
                      <div className="grid grid-cols-3 gap-2 text-[10px]">
                        {/* 15G手磨き */}
                        <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800/80">
                          <div className="flex justify-between text-slate-400 mb-1">
                            <span>15G手磨き</span>
                            <span className="text-slate-200 font-semibold">
                              {ball.sinceSand.toFixed(1)}/15
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all ${getGaugeColor(ball.sinceSand, 15)}`}
                              style={{ width: `${Math.min(100, (ball.sinceSand / 15) * 100)}%` }}
                            />
                          </div>
                        </div>

                        {/* 30Gジェル */}
                        <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800/80">
                          <div className="flex justify-between text-slate-400 mb-1">
                            <span>30Gジェル</span>
                            <span className="text-slate-200 font-semibold">
                              {ball.sinceGel.toFixed(1)}/30
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all ${getGaugeColor(ball.sinceGel, 30)}`}
                              style={{ width: `${Math.min(100, (ball.sinceGel / 30) * 100)}%` }}
                            />
                          </div>
                        </div>

                        {/* 90Gリサーフェス */}
                        <div className="bg-slate-950/80 p-2 rounded-lg border border-slate-800/80">
                          <div className="flex justify-between text-slate-400 mb-1">
                            <span>90G再生</span>
                            <span className="text-slate-200 font-semibold">
                              {ball.sinceResurface.toFixed(0)}/90
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all ${getGaugeColor(
                                ball.sinceResurface,
                                90
                              )}`}
                              style={{
                                width: `${Math.min(100, (ball.sinceResurface / 90) * 100)}%`
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 下段：クイック加算＆マイナス修正ボタン */}
                  <div className="mt-3 pt-2.5 border-t border-slate-800/80 space-y-1.5">
                    {/* 加算行 */}
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => handleAdjustGames(ball.id, 1)}
                        className="flex items-center justify-center gap-1 bg-purple-600/20 hover:bg-purple-600/35 active:scale-95 text-purple-200 border border-purple-500/40 font-bold text-xs py-2 rounded-xl transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        1G
                      </button>
                      <button
                        onClick={() => handleAdjustGames(ball.id, 0.5)}
                        className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 border border-slate-700 font-semibold text-xs py-2 rounded-xl transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        0.5G
                      </button>
                      <button
                        onClick={() => handleAdjustGames(ball.id, 0.08)}
                        className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 border border-slate-700 font-semibold text-xs py-2 rounded-xl transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        1投(0.08)
                      </button>
                    </div>

                    {/* 誤タップ戻し用マイナス行 */}
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => handleAdjustGames(ball.id, -1)}
                        className="flex items-center justify-center gap-1 bg-slate-950 hover:bg-red-950/40 active:scale-95 text-slate-400 hover:text-red-300 border border-slate-800/90 text-[11px] py-1.5 rounded-lg transition"
                      >
                        <Minus className="w-3 h-3" />
                        1G戻す
                      </button>
                      <button
                        onClick={() => handleAdjustGames(ball.id, -0.5)}
                        className="flex items-center justify-center gap-1 bg-slate-950 hover:bg-red-950/40 active:scale-95 text-slate-400 hover:text-red-300 border border-slate-800/90 text-[11px] py-1.5 rounded-lg transition"
                      >
                        <Minus className="w-3 h-3" />
                        0.5G戻す
                      </button>
                      <button
                        onClick={() => handleAdjustGames(ball.id, -0.08)}
                        className="flex items-center justify-center gap-1 bg-slate-950 hover:bg-red-950/40 active:scale-95 text-slate-400 hover:text-red-300 border border-slate-800/90 text-[11px] py-1.5 rounded-lg transition"
                      >
                        <Minus className="w-3 h-3" />
                        1投戻す
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* 2Dマトリクスタブ */}
        {activeTab === 'matrix' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <h2 className="font-bold text-sm text-white mb-1">MOTIV 2Dパフォーマンスマトリクス</h2>
            <p className="text-xs text-slate-400 mb-3">
              縦軸：オイルの強さ・トラクション ／ 横軸：手前のスキッド（走り）
            </p>

            <div className="relative w-full aspect-square bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              {/* グリッド線 */}
              <div className="absolute inset-0 grid grid-cols-4 grid-rows-4">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} className="border border-slate-800/40" />
                ))}
              </div>
              <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-slate-700" />
              <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-slate-700" />

              {/* 軸ラベル */}
              <span className="absolute top-2 left-2 text-[10px] font-bold text-purple-400 bg-slate-900/80 px-1.5 py-0.5 rounded">
                ▲ ヘビーオイル・強い噛み
              </span>
              <span className="absolute bottom-2 left-2 text-[10px] text-slate-400 bg-slate-900/80 px-1.5 py-0.5 rounded">
                ▼ ドライ・ショート・スペア
              </span>
              <span className="absolute bottom-2 right-2 text-[10px] text-cyan-400 bg-slate-900/80 px-1.5 py-0.5 rounded">
                走り・キレ ▶
              </span>

              {/* ボールプロット */}
              {balls.map((b) => (
                <div
                  key={b.id}
                  style={{
                    left: `${Math.min(88, Math.max(8, b.x))}%`,
                    bottom: `${Math.min(88, Math.max(8, b.y))}%`
                  }}
                  className="absolute -translate-x-1/2 translate-y-1/2 flex flex-col items-center group"
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold text-white shadow-lg border-2 border-white/80"
                    style={{ backgroundColor: b.color || '#7e22ce' }}
                  >
                    {b.slot}
                  </div>
                  <span className="mt-1 px-1.5 py-0.5 text-[10px] font-bold bg-slate-900/90 text-white rounded border border-slate-700 whitespace-nowrap">
                    {b.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 履歴・バックアップタブ */}
        {activeTab === 'history' && (
          <div className="space-y-3">
            {/* データバックアップカード */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <h2 className="font-bold text-sm text-white mb-1">データバックアップ・復元</h2>
              <p className="text-xs text-slate-400 mb-3">
                機種変更やブラウザ履歴消去に備えてJSONファイルで保存・復元できます。
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleExportJSON}
                  className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold py-2.5 rounded-xl border border-slate-700"
                >
                  <Download className="w-4 h-4 text-purple-400" />
                  バックアップ保存
                </button>
                <label className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold py-2.5 rounded-xl border border-slate-700 cursor-pointer">
                  <Upload className="w-4 h-4 text-emerald-400" />
                  ファイルから復元
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportJSON}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* 操作ログ */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-bold text-sm text-white">最近の記録ログ</h2>
                {logs.length > 0 && (
                  <button
                    onClick={handleUndoLast}
                    className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    直前1件を取消
                  </button>
                )}
              </div>

              {logs.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">まだ記録がありません</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between bg-slate-950/80 border border-slate-800/80 px-3 py-2 rounded-xl text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-200">{log.ballName}</span>
                        <span className="ml-2 text-slate-400">{log.detail}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 shrink-0 ml-2">
                        {log.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* トースト通知（誤操作即取消ボタン付き） */}
      {toast && (
        <div className="fixed bottom-20 inset-x-3 max-w-md mx-auto z-40 bg-slate-800 border border-purple-500/50 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between gap-3">
          <span className="text-xs font-semibold">{toast.message}</span>
          {toast.canUndo && (
            <button
              onClick={handleUndoLast}
              className="flex items-center gap-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-lg text-xs font-bold shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              取消
            </button>
          )}
        </div>
      )}

      {/* 下部ナビゲーションバー */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-slate-900/95 backdrop-blur border-t border-slate-800">
        <div className="max-w-xl mx-auto grid grid-cols-3">
          <button
            onClick={() => setActiveTab('arsenal')}
            className={`flex flex-col items-center justify-center py-2.5 text-[11px] font-bold transition ${
              activeTab === 'arsenal' ? 'text-purple-400' : 'text-slate-400'
            }`}
          >
            <Layers className="w-5 h-5 mb-0.5" />
            マイアーセナル
          </button>
          <button
            onClick={() => setActiveTab('matrix')}
            className={`flex flex-col items-center justify-center py-2.5 text-[11px] font-bold transition ${
              activeTab === 'matrix' ? 'text-purple-400' : 'text-slate-400'
            }`}
          >
            <Compass className="w-5 h-5 mb-0.5" />
            2Dマトリクス
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center justify-center py-2.5 text-[11px] font-bold transition ${
              activeTab === 'history' ? 'text-purple-400' : 'text-slate-400'
            }`}
          >
            <History className="w-5 h-5 mb-0.5" />
            履歴・保存
          </button>
        </div>
      </nav>

      {/* メンテナンス記録モーダル */}
      {maintModalBall && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white">
                {maintModalBall.name} メンテナンス記録
              </h3>
              <button
                onClick={() => setMaintModalBall(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">実施内容（起算G自動リセット）</label>
              <select
                value={maintType}
                onChange={(e) => setMaintType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white"
              >
                <option value="sand">15G手磨き（15G起算を0にリセット）</option>
                <option value="gel">30Gジェルパック（15G・30G起算を0にリセット）</option>
                <option value="resurface">90Gリサーフェス（全メンテ起算を0にリセット）</option>
                <option value="finishOnly">表面番手変更のみ（起算Gは維持）</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">変更後の表面仕上げ</label>
              <input
                type="text"
                value={maintFinish}
                onChange={(e) => setMaintFinish(e.target.value)}
                placeholder="例: 2000→3000→#3500 (ABS)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">メモ（任意）</label>
              <input
                type="text"
                value={maintNote}
                onChange={(e) => setMaintNote(e.target.value)}
                placeholder="例: アブラロン3000番手磨き"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => setMaintModalBall(null)}
                className="bg-slate-800 text-slate-300 font-bold text-xs py-2.5 rounded-xl"
              >
                キャンセル
              </button>
              <button
                onClick={handleSaveMaintenance}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-2.5 rounded-xl"
              >
                記録して完了
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOTIV限定 選択式ボール追加モーダル */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-600/30 text-purple-300 border border-purple-500/40 rounded">
                  MOTIV ONLY
                </span>
                <h3 className="font-bold text-base text-white">MOTIVボールを選択して追加</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* MOTIVモデル選択プルダウン */}
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                モデル選択（コア・カバー自動入力）
              </label>
              <select
                value={selectedCatalogId}
                onChange={(e) => handleCatalogSelect(e.target.value)}
                className="w-full bg-slate-950 border border-purple-500/50 rounded-xl px-3 py-2.5 text-sm font-bold text-white"
              >
                {MOTIV_CATALOG.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}（{item.type} / {item.core}）
                  </option>
                ))}
              </select>
            </div>

            {/* 選択中ボールのスペックプレビュー */}
            {(() => {
              const currentSpec = MOTIV_CATALOG.find((m) => m.id === selectedCatalogId);
              if (!currentSpec) return null;
              return (
                <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">コア:</span>
                    <span className="text-slate-200 font-semibold">{currentSpec.core}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">カバー:</span>
                    <span className="text-slate-200 font-semibold">{currentSpec.cover}</span>
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">ラインナップ番号</label>
                <select
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                >
                  <option value="0">0番（超ヘビー枠）</option>
                  <option value="1">1番</option>
                  <option value="2">2番</option>
                  <option value="3">3番</option>
                  <option value="4">4番</option>
                  <option value="5">5番</option>
                  <option value="6">6番（スペア）</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">重さ（ポンド）</label>
                <select
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                >
                  <option value="15P">15P</option>
                  <option value="14P">14P</option>
                  <option value="16P">16P</option>
                  <option value="13P">13P</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">初期仕上げ番手</label>
                <input
                  type="text"
                  value={newFinish}
                  onChange={(e) => setNewFinish(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">開始時の通算G</label>
                <input
                  type="number"
                  step="0.01"
                  value={newTotalGames}
                  onChange={(e) => setNewTotalGames(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="bg-slate-800 text-slate-300 font-bold text-xs py-2.5 rounded-xl"
              >
                キャンセル
              </button>
              <button
                onClick={handleAddMotivBall}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-2.5 rounded-xl"
              >
                このボールを追加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}