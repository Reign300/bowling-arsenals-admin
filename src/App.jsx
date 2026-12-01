import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  RotateCcw,
  Wrench,
  Activity,
  History,
  Layers,
  ChevronUp,
  ChevronDown,
  Edit3,
  Trash2,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Undo2,
  X,
  Save,
  Info
} from 'lucide-react';

// 初期データ（ユーザー現在の6球アーセナル最新状態）
const INITIAL_BALLS = [
  {
    id: 'royal-venom',
    name: 'ロイヤル・ベノム',
    enName: 'Royal Venom',
    weight: '15P',
    type: '対称ハイブリッド',
    surface: '#3500 (ABSコンパウンド)',
    totalGames: 20.58,
    sinceMaint: 20.58,
    skids: 5.5,
    hook: 8.5,
    color: '#7c3aed',
    isSpare: false,
    notes: '引き立て・中を使う時の強い基準。30Gジェルパックまであと少し。'
  },
  {
    id: 'evoke-hysteria',
    name: 'イヴォーク・ヒステリア',
    enName: 'Evoke Hysteria',
    weight: '15P',
    type: '非対称パール',
    surface: '#5000 (ABSコンパウンド)',
    totalGames: 169.00,
    sinceMaint: 19.00,
    skids: 6.5,
    hook: 8.0,
    color: '#a855f7',
    isSpare: false,
    notes: 'エース球。キャリーダウン突破・走りとキレの主軸。'
  },
  {
    id: 'venom-shock',
    name: 'ベノム・ショック',
    enName: 'Venom Shock',
    weight: '15P',
    type: '対称ソリッド',
    surface: '箱出し (4000番)',
    totalGames: 0.00,
    sinceMaint: 0.00,
    skids: 6.0,
    hook: 7.0,
    color: '#10b981',
    isSpare: false,
    notes: 'コロナに到着済み。まずは箱出し(4000番)でベンチマーク基準を測定。'
  },
  {
    id: 'hyper-venom',
    name: 'ハイパー・ベノム',
    enName: 'Hyper Venom',
    weight: '14P',
    type: '対称パール',
    surface: 'ポリッシュ (4000番)',
    totalGames: 161.00,
    sinceMaint: 11.00,
    skids: 8.0,
    hook: 6.0,
    color: '#ec4899',
    isSpare: false,
    notes: '遅いレーン・夜フェス終盤用。15G手磨きまであと4G。'
  },
  {
    id: 'shadow-tank',
    name: 'シャドウ・タンク',
    enName: 'Shadow Tank',
    weight: '15P',
    type: '対称MCP',
    surface: '1000番',
    totalGames: 109.28,
    sinceMaint: 9.28,
    skids: 4.5,
    hook: 4.5,
    color: '#64748b',
    isSpare: false,
    notes: 'ドライ跳ね返り抑制・ショート対策。0番投入時のスペア兼用可。'
  },
  {
    id: 'aspire',
    name: 'アスパイア',
    enName: 'Aspire',
    weight: '15P',
    type: 'スペア',
    surface: 'ポリッシュ',
    totalGames: 0.00,
    sinceMaint: 0.00,
    skids: 9.5,
    hook: 1.0,
    color: '#38bdf8',
    isSpare: true,
    notes: '10番ピン・カバー専用。投球後の拭き取りのみ。'
  }
];

const INITIAL_LOGS = [
  {
    id: 'init-log-1',
    timestamp: '2026/11/29 23:30',
    ballId: 'evoke-hysteria',
    ballName: 'イヴォーク・ヒステリア',
    actionType: 'game',
    detail: 'R1夜フェス投球 (+3.00G)',
    deltaGames: 3.0
  },
  {
    id: 'init-log-2',
    timestamp: '2026/11/29 23:30',
    ballId: 'hyper-venom',
    ballName: 'ハイパー・ベノム',
    actionType: 'game',
    detail: 'R1夜フェス投球 (+1.00G)',
    deltaGames: 1.0
  },
  {
    id: 'init-log-3',
    timestamp: '2026/11/29 23:30',
    ballId: 'shadow-tank',
    ballName: 'シャドウ・タンク',
    actionType: 'game',
    detail: 'R1夜フェス投球 (+4投 / +0.33G)',
    deltaGames: 0.33
  },
  {
    id: 'init-log-4',
    timestamp: '2026/11/29 23:30',
    ballId: 'royal-venom',
    ballName: 'ロイヤル・ベノム',
    actionType: 'game',
    detail: 'R1夜フェス投球 (+1投 / +0.08G)',
    deltaGames: 0.08
  }
];

const SURFACE_PRESETS = [
  '1000番',
  '1500番',
  '2000番',
  '3000番',
  '箱出し (4000番)',
  '4000番',
  '#3500 (ABSコンパウンド)',
  '#5000 (ABSコンパウンド)',
  'ポリッシュ (4000番)',
  'ポリッシュ'
];

const STORAGE_KEYS = {
  BALLS: 'motiv_arsenal_balls_v1',
  LOGS: 'motiv_arsenal_logs_v1'
};

// 小数点第2位まで綺麗に丸めるヘルパー
const round2 = (num) => Math.round((num + Number.EPSILON) * 100) / 100;

// 現在時刻フォーマット
const getNowString = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function App() {
  // ステート初期化（localStorage優先）
  const [balls, setBalls] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BALLS);
      return saved ? JSON.parse(saved) : INITIAL_BALLS;
    } catch {
      return INITIAL_BALLS;
    }
  });

  const [logs, setLogs] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
      return saved ? JSON.parse(saved) : INITIAL_LOGS;
    } catch {
      return INITIAL_LOGS;
    }
  });

  const [activeTab, setActiveTab] = useState('arsenal'); // 'arsenal' | 'matrix' | 'history'
  const [toast, setToast] = useState(null); // { message, undoData }
  const [maintModalBall, setMaintModalBall] = useState(null);
  const [editModalBall, setEditModalBall] = useState(null); // null or ball object or 'NEW'
  const [confirmReset, setConfirmReset] = useState(false);
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState(null);

  // localStorage自動保存
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BALLS, JSON.stringify(balls));
    } catch (e) {
      console.error('Failed to save balls:', e);
    }
  }, [balls]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
    } catch (e) {
      console.error('Failed to save logs:', e);
    }
  }, [logs]);

  // トースト自動消去
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  // クイック投球加算処理
  const handleAddGames = (ballId, delta, label) => {
    const prevBalls = [...balls];
    const prevLogs = [...logs];
    const target = balls.find((b) => b.id === ballId);
    if (!target) return;

    const updatedBalls = balls.map((b) => {
      if (b.id !== ballId) return b;
      return {
        ...b,
        totalGames: Math.max(0, round2(b.totalGames + delta)),
        sinceMaint: Math.max(0, round2(b.sinceMaint + delta))
      };
    });

    const newLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: getNowString(),
      ballId: target.id,
      ballName: target.name,
      actionType: 'game',
      detail: `${label} (${delta >= 0 ? '+' : ''}${delta.toFixed(2)}G)`,
      deltaGames: delta
    };

    setBalls(updatedBalls);
    setLogs([newLog, ...logs]);
    setToast({
      message: `${target.name}：${label} を記録しました`,
      undo: () => {
        setBalls(prevBalls);
        setLogs(prevLogs);
        setToast(null);
      }
    });
  };

  // 並び順変更（強さ順）
  const moveBall = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= balls.length) return;
    const updated = [...balls];
    const [removed] = updated.splice(index, 1);
    updated.splice(newIndex, 0, removed);
    setBalls(updated);
  };

  // メンテナンス実行保存
  const handleSaveMaintenance = ({ ballId, maintType, newSurface, resetSinceMaint, customNote }) => {
    const target = balls.find((b) => b.id === ballId);
    if (!target) return;

    const updatedBalls = balls.map((b) => {
      if (b.id !== ballId) return b;
      return {
        ...b,
        surface: newSurface,
        sinceMaint: resetSinceMaint ? 0 : b.sinceMaint
      };
    });

    const detailParts = [maintType];
    if (newSurface !== target.surface) {
      detailParts.push(`表面: ${target.surface} → ${newSurface}`);
    } else {
      detailParts.push(`表面: ${newSurface}`);
    }
    if (resetSinceMaint) {
      detailParts.push('起算Gリセット');
    }
    if (customNote.trim()) {
      detailParts.push(`メモ: ${customNote.trim()}`);
    }

    const newLog = {
      id: `maint-${Date.now()}`,
      timestamp: getNowString(),
      ballId: target.id,
      ballName: target.name,
      actionType: 'maintenance',
      detail: detailParts.join(' / '),
      deltaGames: 0
    };

    setBalls(updatedBalls);
    setLogs([newLog, ...logs]);
    setMaintModalBall(null);
    setToast({
      message: `${target.name} のメンテ記録を保存しました`
    });
  };

  // ボール新規追加・編集保存
  const handleSaveBall = (ballData) => {
    if (ballData.id) {
      setBalls(balls.map((b) => (b.id === ballData.id ? ballData : b)));
      setToast({ message: `${ballData.name} の情報を更新しました` });
    } else {
      const newBall = {
        ...ballData,
        id: `ball-${Date.now()}`
      };
      setBalls([...balls, newBall]);
      setToast({ message: `${newBall.name} をアーセナルに追加しました` });
    }
    setEditModalBall(null);
  };

  // ボール削除
  const handleDeleteBall = (ballId) => {
    const target = balls.find((b) => b.id === ballId);
    setBalls(balls.filter((b) => b.id !== ballId));
    setEditModalBall(null);
    if (target) {
      setToast({ message: `${target.name} を削除しました` });
    }
  };

  // 初期状態リセット
  const handleResetAll = () => {
    setBalls(INITIAL_BALLS);
    setLogs(INITIAL_LOGS);
    setConfirmReset(false);
    setToast({ message: '初期データ（最新6球状態）にリセットしました' });
  };

  // JSONエクスポート（ダウンロード）
  const handleExportJson = () => {
    const payload = {
      version: 1,
      exportedAt: getNowString(),
      balls,
      logs
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bowling-arsenal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToast({ message: 'JSONバックアップファイルをダウンロードしました' });
  };

  // JSONインポート
  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(importText);
      if (!parsed.balls || !Array.isArray(parsed.balls)) {
        throw new Error('無効なデータ形式です');
      }
      setBalls(parsed.balls);
      if (Array.isArray(parsed.logs)) {
        setLogs(parsed.logs);
      }
      setImportText('');
      setImportStatus({ ok: true, msg: 'バックアップデータを復元しました！' });
      setToast({ message: 'データを正常に復元しました' });
    } catch (err) {
      setImportStatus({ ok: false, msg: `読み込みエラー: ${err.message}` });
    }
  };

  // ファイルからJSON読込
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setImportText(ev.target.result);
      }
    };
    reader.readAsText(file);
  };

  // メンテ残量計算ヘルパー
  const getMaintStats = (ball) => {
    // 15G手磨き: 起算Gからの残り (15G周期)
    const mod15 = round2(ball.sinceMaint % 15);
    const rem15 = ball.sinceMaint > 0 && mod15 === 0 ? 0 : round2(15 - mod15);
    const pct15 = Math.min(100, Math.round(((15 - rem15) / 15) * 100));

    // 30Gジェルパック: 起算Gからの残り (30G周期)
    const mod30 = round2(ball.sinceMaint % 30);
    const rem30 = ball.sinceMaint > 0 && mod30 === 0 ? 0 : round2(30 - mod30);
    const pct30 = Math.min(100, Math.round(((30 - rem30) / 30) * 100));

    // 90Gリサーフェス: 通算Gからの残り (90G周期)
    const mod90 = round2(ball.totalGames % 90);
    const rem90 = ball.totalGames > 0 && mod90 === 0 ? 0 : round2(90 - mod90);
    const pct90 = Math.min(100, Math.round(((90 - rem90) / 90) * 100));

    return { rem15, pct15, rem30, pct30, rem90, pct90 };
  };

  // メンテ要注意ボール数カウント
  const alertCount = balls.filter((b) => {
    if (b.isSpare) return false;
    const { rem15, rem30 } = getMaintStats(b);
    return rem15 <= 4 || rem30 <= 10;
  }).length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-24 font-sans selection:bg-violet-600 selection:text-white">
      {/* ヘッダー */}
      <header className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-purple-900 flex items-center justify-center shadow-lg shadow-violet-950/60 border border-violet-500/30">
              <Sparkles className="w-5 h-5 text-violet-200" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                マイアーセナル＆メンテ管理
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
                  PRO SPEC
                </span>
              </h1>
              <p className="text-[11px] text-zinc-400">
                全{balls.length}球運用 • 要メンテ確認: {alertCount}球
              </p>
            </div>
          </div>

          {activeTab === 'arsenal' && (
            <button
              onClick={() =>
                setEditModalBall({
                  id: '',
                  name: '',
                  enName: '',
                  weight: '15P',
                  type: '対称ソリッド',
                  surface: '3000番',
                  totalGames: 0,
                  sinceMaint: 0,
                  skids: 5.0,
                  hook: 7.5,
                  color: '#8b5cf6',
                  isSpare: false,
                  notes: ''
                })
              }
              className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-500 active:scale-95 transition text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-md shadow-violet-950/50"
            >
              <Plus className="w-4 h-4" />
              <span>球を追加</span>
            </button>
          )}
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="max-w-2xl mx-auto px-3.5 pt-4 space-y-4">
        {/* ==================== TAB 1: アーセナル＆メンテ ==================== */}
        {activeTab === 'arsenal' && (
          <>
            {/* サマリーバナー */}
            <div className="grid grid-cols-3 gap-2 bg-zinc-900/80 border border-zinc-800/80 rounded-2xl p-3">
              <div className="text-center border-r border-zinc-800">
                <div className="text-[10px] text-zinc-400">登録ボール</div>
                <div className="text-lg font-bold text-white">{balls.length}球</div>
              </div>
              <div className="text-center border-r border-zinc-800">
                <div className="text-[10px] text-zinc-400">累計総ゲーム</div>
                <div className="text-lg font-bold text-violet-400">
                  {round2(balls.reduce((acc, b) => acc + b.totalGames, 0)).toFixed(1)}G
                </div>
              </div>
              <div className="text-center">
                <div className="text-[10px] text-zinc-400">直近メンテ目安</div>
                <div className={`text-lg font-bold ${alertCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {alertCount > 0 ? `${alertCount}球接近` : '良好'}
                </div>
              </div>
            </div>

            {/* ボールカード一覧 */}
            <div className="space-y-3.5">
              {balls.map((ball, idx) => {
                const stats = getMaintStats(ball);
                const rankLabel = ball.isSpare ? 'SP' : `#${idx + 1}`;

                return (
                  <div
                    key={ball.id}
                    className="bg-zinc-900/95 border border-zinc-800/90 rounded-2xl p-3.5 shadow-xl shadow-black/40 transition-all"
                  >
                    {/* カード上部：順位・ボール名・スペック・操作 */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        {/* 強さ順位バッジ */}
                        <div
                          className="w-9 h-9 rounded-xl flex flex-col items-center justify-center shrink-0 font-extrabold text-xs text-white shadow-inner border border-white/15"
                          style={{ backgroundColor: ball.color }}
                        >
                          <span>{rankLabel}</span>
                          <span className="text-[9px] font-medium opacity-90">{ball.weight}</span>
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h2 className="text-base font-bold text-white truncate">{ball.name}</h2>
                            <span className="text-[11px] px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 border border-zinc-700/70">
                              {ball.type}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-zinc-400 flex-wrap">
                            <span className="inline-flex items-center gap-1 text-violet-300 font-medium bg-violet-950/60 border border-violet-800/50 px-2 py-0.5 rounded-md">
                              表面: {ball.surface}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 並び替え＆編集ボタン */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => moveBall(idx, -1)}
                          disabled={idx === 0}
                          aria-label="上へ移動"
                          className="p-1.5 rounded-lg bg-zinc-800/80 text-zinc-400 hover:text-white disabled:opacity-25 active:scale-90 transition"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => moveBall(idx, 1)}
                          disabled={idx === balls.length - 1}
                          aria-label="下へ移動"
                          className="p-1.5 rounded-lg bg-zinc-800/80 text-zinc-400 hover:text-white disabled:opacity-25 active:scale-90 transition"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditModalBall(ball)}
                          aria-label="編集"
                          className="p-1.5 rounded-lg bg-zinc-800/80 text-zinc-400 hover:text-violet-300 active:scale-90 transition"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* ゲーム数カウンター表示 */}
                    <div className="mt-3 grid grid-cols-2 gap-2 bg-zinc-950/80 border border-zinc-800/70 rounded-xl px-3 py-2">
                      <div>
                        <span className="text-[10px] text-zinc-400 block">通算ゲーム数（目安）</span>
                        <span className="text-base font-extrabold text-white tracking-tight">
                          {ball.totalGames.toFixed(2)}
                          <span className="text-xs font-normal text-zinc-400 ml-0.5">G</span>
                        </span>
                      </div>
                      <div className="border-l border-zinc-800 pl-3">
                        <span className="text-[10px] text-zinc-400 block">メンテ起算G</span>
                        <span className="text-base font-extrabold text-violet-300 tracking-tight">
                          {ball.sinceMaint.toFixed(2)}
                          <span className="text-xs font-normal text-zinc-400 ml-0.5">G</span>
                        </span>
                      </div>
                    </div>

                    {/* メンテナンス進捗ゲージ（スペア球以外） */}
                    {!ball.isSpare ? (
                      <div className="mt-3 space-y-2">
                        {/* 15G 手磨き */}
                        <div>
                          <div className="flex justify-between text-[11px] mb-1">
                            <span className="text-zinc-300 font-medium">15G 手磨きリフレッシュ</span>
                            <span
                              className={`font-bold ${
                                stats.rem15 <= 2
                                  ? 'text-rose-400'
                                  : stats.rem15 <= 4.5
                                  ? 'text-amber-400'
                                  : 'text-zinc-400'
                              }`}
                            >
                              あと {stats.rem15.toFixed(2)}G
                            </span>
                          </div>
                          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                stats.rem15 <= 2
                                  ? 'bg-rose-500'
                                  : stats.rem15 <= 4.5
                                  ? 'bg-amber-400'
                                  : 'bg-violet-500'
                              }`}
                              style={{ width: `${stats.pct15}%` }}
                            />
                          </div>
                        </div>

                        {/* 30G ジェルパック */}
                        <div>
                          <div className="flex justify-between text-[11px] mb-1">
                            <span className="text-zinc-300 font-medium">30G ジェルパック（オイル抜き）</span>
                            <span
                              className={`font-bold ${
                                stats.rem30 <= 5
                                  ? 'text-rose-400'
                                  : stats.rem30 <= 11
                                  ? 'text-amber-400'
                                  : 'text-zinc-400'
                              }`}
                            >
                              あと {stats.rem30.toFixed(2)}G
                            </span>
                          </div>
                          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                stats.rem30 <= 5
                                  ? 'bg-rose-500'
                                  : stats.rem30 <= 11
                                  ? 'bg-amber-400'
                                  : 'bg-purple-500'
                              }`}
                              style={{ width: `${stats.pct30}%` }}
                            />
                          </div>
                        </div>

                        {/* 90G リサーフェス */}
                        <div>
                          <div className="flex justify-between text-[11px] mb-1">
                            <span className="text-zinc-400">90G リサーフェス周期</span>
                            <span className="text-zinc-400">あと {stats.rem90.toFixed(2)}G</span>
                          </div>
                          <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-zinc-500 rounded-full transition-all duration-300"
                              style={{ width: `${stats.pct90}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2.5 text-xs text-zinc-400 bg-zinc-950/60 border border-zinc-800/60 rounded-xl px-3 py-2">
                        スペア専用球：投球後のマイクロファイバー／シャミー拭き取りのみ
                      </div>
                    )}

                    {/* メモ表示 */}
                    {ball.notes && (
                      <p className="mt-2.5 text-[11px] text-zinc-400 leading-relaxed">{ball.notes}</p>
                    )}

                    {/* レーン横クイック操作ボタン群 */}
                    <div className="mt-3 pt-2.5 border-t border-zinc-800/80 grid grid-cols-4 gap-1.5">
                      <button
                        onClick={() => handleAddGames(ball.id, 1.0, '+1G')}
                        className="py-2.5 px-2 rounded-xl bg-violet-600 hover:bg-violet-500 active:scale-95 transition text-white font-bold text-xs shadow-sm shadow-violet-950"
                      >
                        +1G
                      </button>
                      <button
                        onClick={() => handleAddGames(ball.id, 0.5, '+0.5G')}
                        className="py-2.5 px-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 transition text-zinc-100 font-semibold text-xs border border-zinc-700/70"
                      >
                        +0.5G
                      </button>
                      <button
                        onClick={() => handleAddGames(ball.id, 0.08, '+1投')}
                        className="py-2.5 px-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 transition text-zinc-100 font-semibold text-xs border border-zinc-700/70"
                      >
                        +1投
                        <span className="block text-[9px] font-normal text-zinc-400">+0.08G</span>
                      </button>
                      <button
                        onClick={() => setMaintModalBall(ball)}
                        className="py-2.5 px-2 rounded-xl bg-emerald-950/80 hover:bg-emerald-900/80 active:scale-95 transition text-emerald-300 font-semibold text-xs border border-emerald-700/50 flex flex-col items-center justify-center"
                      >
                        <span className="flex items-center gap-1">
                          <Wrench className="w-3 h-3" />
                          メンテ
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ==================== TAB 2: 2D性能マトリクス ==================== */}
        {activeTab === 'matrix' && (
          <div className="space-y-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h2 className="text-base font-bold text-white">2D パフォーマンスマトリクス</h2>
                  <p className="text-xs text-zinc-400">
                    横軸：手前の走り（スキッド） ／ 縦軸：曲がりの強さ（フック力）
                  </p>
                </div>
              </div>

              {/* SVG散布図 */}
              <div className="relative w-full aspect-square max-h-[380px] mx-auto mt-3 bg-zinc-950 rounded-xl border border-zinc-800 p-2">
                <svg viewBox="0 0 320 320" className="w-full h-full overflow-visible">
                  {/* グリッド線 */}
                  {[2, 4, 6, 8, 10].map((val) => {
                    const pos = 35 + ((val - 1) / 9) * 255;
                    const yPos = 285 - ((val - 1) / 9) * 255;
                    return (
                      <g key={val}>
                        <line
                          x1={pos}
                          y1={30}
                          x2={pos}
                          y2={285}
                          stroke="#27272a"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                        <line
                          x1={35}
                          y1={yPos}
                          x2={290}
                          y2={yPos}
                          stroke="#27272a"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                        <text x={pos} y={300} fill="#71717a" fontSize="9" textAnchor="middle">
                          {val}
                        </text>
                        <text x={24} y={yPos + 3} fill="#71717a" fontSize="9" textAnchor="end">
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* 軸線 */}
                  <line x1={35} y1={285} x2={295} y2={285} stroke="#52525b" strokeWidth="1.5" />
                  <line x1={35} y1={285} x2={35} y2={25} stroke="#52525b" strokeWidth="1.5" />

                  {/* 軸ラベル */}
                  <text x={165} y={315} fill="#a1a1aa" fontSize="10" fontWeight="bold" textAnchor="middle">
                    手前の走り（スキッド長） →
                  </text>
                  <text
                    x={11}
                    y={155}
                    fill="#a1a1aa"
                    fontSize="10"
                    fontWeight="bold"
                    textAnchor="middle"
                    transform="rotate(-90 11 155)"
                  >
                    曲がり・全体の強さ →
                  </text>

                  {/* 0番枠（強いソリッド）目安ゾーン */}
                  <rect
                    x={55}
                    y={35}
                    width={65}
                    height={55}
                    rx={8}
                    fill="rgba(139, 92, 246, 0.08)"
                    stroke="#6d28d9"
                    strokeDasharray="4 3"
                  />
                  <text x={87} y={58} fill="#8b5cf6" fontSize="8.5" textAnchor="middle">
                    0番検討枠
                  </text>
                  <text x={87} y={70} fill="#71717a" fontSize="7.5" textAnchor="middle">
                    (強ソリッド)
                  </text>

                  {/* ボールプロット */}
                  {balls.map((ball, idx) => {
                    const cx = 35 + ((Math.min(10, Math.max(1, ball.skids)) - 1) / 9) * 255;
                    const cy = 285 - ((Math.min(10, Math.max(1, ball.hook)) - 1) / 9) * 255;
                    return (
                      <g key={ball.id}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={13}
                          fill={ball.color}
                          fillOpacity="0.9"
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                        <text
                          x={cx}
                          y={cy + 3.5}
                          fill="#ffffff"
                          fontSize="9.5"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          {ball.isSpare ? 'SP' : idx + 1}
                        </text>
                        <text
                          x={cx}
                          y={cy - 17}
                          fill="#e4e4e7"
                          fontSize="9"
                          fontWeight="600"
                          textAnchor="middle"
                        >
                          {ball.name.split('・')[0]}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* 座標微調整スライダーリスト */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Info className="w-4 h-4 text-violet-400" />
                体感ポジション微調整（表面変更時などに調整）
              </h3>
              <div className="space-y-3">
                {balls.map((ball, idx) => (
                  <div key={ball.id} className="bg-zinc-950/80 border border-zinc-800/80 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-white flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full inline-block"
                          style={{ backgroundColor: ball.color }}
                        />
                        {ball.isSpare ? 'SP' : `#${idx + 1}`} {ball.name}
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        走り {ball.skids} / 曲がり {ball.hook}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-[11px]">
                      <div>
                        <label className="text-zinc-400 block mb-1">手前の走り: {ball.skids}</label>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          step="0.5"
                          value={ball.skids}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setBalls(balls.map((b) => (b.id === ball.id ? { ...b, skids: val } : b)));
                          }}
                          className="w-full accent-violet-500"
                        />
                      </div>
                      <div>
                        <label className="text-zinc-400 block mb-1">曲がりの強さ: {ball.hook}</label>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          step="0.5"
                          value={ball.hook}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setBalls(balls.map((b) => (b.id === ball.id ? { ...b, hook: val } : b)));
                          }}
                          className="w-full accent-violet-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: 履歴・バックアップ ==================== */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {/* データバックアップ・復元 */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Save className="w-4 h-4 text-violet-400" />
                データバックアップ＆引き継ぎ（JSON）
              </h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                記録データはスマホのブラウザ内に自動保存されます。機種変更やキャッシュ消去に備えてJSONで保存・復元できます。
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleExportJson}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition"
                >
                  <Download className="w-4 h-4" />
                  JSON保存 (出力)
                </button>
                <label className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold border border-zinc-700 cursor-pointer transition">
                  <Upload className="w-4 h-4" />
                  ファイル読込
                  <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>

              {importText && (
                <div className="space-y-2 pt-1">
                  <textarea
                    rows={3}
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    placeholder="バックアップJSONを貼り付け..."
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-2 text-xs text-zinc-200 font-mono"
                  />
                  <button
                    onClick={handleImportJson}
                    className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    この内容で復元を実行
                  </button>
                </div>
              )}

              {importStatus && (
                <p className={`text-xs ${importStatus.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {importStatus.msg}
                </p>
              )}

              <div className="pt-2 border-t border-zinc-800">
                {!confirmReset ? (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-rose-400 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    初期データ（最新6球状態）にリセットする
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-rose-950/40 border border-rose-800/60 rounded-xl p-2.5">
                    <span className="text-xs text-rose-200">本当に初期状態に戻しますか？</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setConfirmReset(false)}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800 text-xs text-zinc-300"
                      >
                        キャンセル
                      </button>
                      <button
                        onClick={handleResetAll}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 text-xs text-white font-bold"
                      >
                        リセット実行
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 投球・メンテナンス履歴タイムライン */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <History className="w-4 h-4 text-violet-400" />
                  投球・メンテナンス履歴（最新{logs.length}件）
                </h2>
              </div>

              {logs.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-6">履歴はまだありません</p>
              ) : (
                <div className="space-y-2">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start justify-between gap-2 bg-zinc-950/80 border border-zinc-800/80 rounded-xl p-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              log.actionType === 'maintenance'
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
                                : 'bg-violet-950 text-violet-300 border border-violet-700/50'
                            }`}
                          >
                            {log.actionType === 'maintenance' ? 'メンテ' : '投球'}
                          </span>
                          <span className="text-xs font-bold text-white truncate">{log.ballName}</span>
                        </div>
                        <p className="text-xs text-zinc-300 mt-1">{log.detail}</p>
                        <span className="text-[10px] text-zinc-500 mt-0.5 block">{log.timestamp}</span>
                      </div>
                      <button
                        onClick={() => setLogs(logs.filter((l) => l.id !== log.id))}
                        aria-label="履歴削除"
                        className="p-1 text-zinc-500 hover:text-rose-400 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* クイック操作取り消し（Undo）トースト */}
      {toast && (
        <div className="fixed bottom-20 left-3 right-3 z-40 max-w-md mx-auto">
          <div className="bg-zinc-800 border border-violet-500/50 text-white px-3.5 py-2.5 rounded-2xl shadow-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{toast.message}</span>
            </div>
            {toast.undo && (
              <button
                onClick={toast.undo}
                className="flex items-center gap-1 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg shrink-0"
              >
                <Undo2 className="w-3.5 h-3.5" />
                取消
              </button>
            )}
          </div>
        </div>
      )}

      {/* ボトムナビゲーションバー */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-zinc-950/95 backdrop-blur-md border-t border-zinc-800 px-2 py-1.5">
        <div className="max-w-2xl mx-auto grid grid-cols-3 gap-1">
          <button
            onClick={() => setActiveTab('arsenal')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
              activeTab === 'arsenal'
                ? 'bg-violet-600/20 text-violet-300 font-bold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Layers className="w-5 h-5 mb-0.5" />
            <span className="text-[11px]">マイアーセナル</span>
          </button>

          <button
            onClick={() => setActiveTab('matrix')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
              activeTab === 'matrix'
                ? 'bg-violet-600/20 text-violet-300 font-bold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Activity className="w-5 h-5 mb-0.5" />
            <span className="text-[11px]">2Dマトリクス</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
              activeTab === 'history'
                ? 'bg-violet-600/20 text-violet-300 font-bold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <History className="w-5 h-5 mb-0.5" />
            <span className="text-[11px]">履歴・保存</span>
          </button>
        </div>
      </nav>

      {/* ==================== メンテナンス記録モーダル ==================== */}
      {maintModalBall && (
        <MaintenanceModal
          ball={maintModalBall}
          onClose={() => setMaintModalBall(null)}
          onSave={handleSaveMaintenance}
        />
      )}

      {/* ==================== ボール追加・編集モーダル ==================== */}
      {editModalBall && (
        <BallEditModal
          ball={editModalBall}
          onClose={() => setEditModalBall(null)}
          onSave={handleSaveBall}
          onDelete={handleDeleteBall}
        />
      )}
    </div>
  );
}

// メンテナンス記録モーダルコンポーネント
function MaintenanceModal({ ball, onClose, onSave }) {
  const [maintType, setMaintType] = useState('15G手磨き');
  const [newSurface, setNewSurface] = useState(ball.surface);
  const [resetSinceMaint, setResetSinceMaint] = useState(true);
  const [customNote, setCustomNote] = useState('');

  const maintTypes = ['15G手磨き', '30Gジェルパック', '90Gリサーフェス', '表面番手変更'];

  const handleTypeSelect = (type) => {
    setMaintType(type);
    if (type === '表面番手変更') {
      setResetSinceMaint(false);
    } else {
      setResetSinceMaint(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
      <div className="bg-zinc-900 border border-zinc-700 w-full max-w-md rounded-2xl p-4 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
          <div>
            <h3 className="text-base font-bold text-white">メンテナンス記録</h3>
            <p className="text-xs text-violet-300">
              {ball.name}（現在起算: {ball.sinceMaint.toFixed(2)}G）
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* メンテ種別選択 */}
        <div>
          <label className="text-xs font-bold text-zinc-300 block mb-1.5">メンテナンス内容</label>
          <div className="grid grid-cols-2 gap-1.5">
            {maintTypes.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleTypeSelect(t)}
                className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition ${
                  maintType === t
                    ? 'bg-violet-600 border-violet-400 text-white'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-600'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* 表面仕上げ変更 */}
        <div>
          <label className="text-xs font-bold text-zinc-300 block mb-1.5">施工後の表面仕上げ</label>
          <input
            type="text"
            value={newSurface}
            onChange={(e) => setNewSurface(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white mb-2"
          />
          <div className="flex flex-wrap gap-1">
            {SURFACE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setNewSurface(preset)}
                className={`text-[10px] px-2 py-1 rounded-md border ${
                  newSurface === preset
                    ? 'bg-violet-950 border-violet-500 text-violet-200'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* 起算リセットチェック */}
        <label className="flex items-center gap-2.5 bg-zinc-950 border border-zinc-800 rounded-xl p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={resetSinceMaint}
            onChange={(e) => setResetSinceMaint(e.target.checked)}
            className="w-4 h-4 accent-violet-500"
          />
          <div>
            <span className="text-xs font-bold text-white block">メンテ起算ゲーム数を 0G にリセット</span>
            <span className="text-[10px] text-zinc-400">
              ※通算ゲーム数（{ball.totalGames.toFixed(2)}G）はそのまま維持されます
            </span>
          </div>
        </label>

        {/* メモ */}
        <div>
          <label className="text-xs font-bold text-zinc-300 block mb-1">メモ（任意）</label>
          <input
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="例：ABSコンパウンド仕上げ直し、1000番当て直し等"
            className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
          />
        </div>

        <button
          onClick={() =>
            onSave({
              ballId: ball.id,
              maintType,
              newSurface,
              resetSinceMaint,
              customNote
            })
          }
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg"
        >
          メンテナンスを記録する
        </button>
      </div>
    </div>
  );
}

// ボール追加・編集モーダルコンポーネント
function BallEditModal({ ball, onClose, onSave, onDelete }) {
  const [form, setForm] = useState({ ...ball });
  const isNew = !ball.id;

  const colorSwatches = [
    '#7c3aed',
    '#a855f7',
    '#10b981',
    '#ec4899',
    '#64748b',
    '#38bdf8',
    '#f59e0b',
    '#ef4444'
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({
      ...form,
      totalGames: round2(Number(form.totalGames) || 0),
      sinceMaint: round2(Number(form.sinceMaint) || 0)
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-zinc-900 border border-zinc-700 w-full max-w-md rounded-2xl p-4 space-y-3.5 shadow-2xl my-auto"
      >
        <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
          <h3 className="text-base font-bold text-white">{isNew ? '新しいボールを追加' : 'ボール情報の編集'}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label className="text-xs text-zinc-400 block mb-1">ボール名 *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="例：ジャッカル・ゴースト V2"
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">重さ</label>
            <select
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-2.5 py-2 text-xs text-white"
            >
              <option value="16P">16P</option>
              <option value="15P">15P</option>
              <option value="14P">14P</option>
              <option value="13P">13P</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-zinc-400 block mb-1">カバー / コアタイプ</label>
            <input
              type="text"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              placeholder="例：非対称ソリッド"
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">現在の表面仕上げ</label>
            <input
              type="text"
              value={form.surface}
              onChange={(e) => setForm({ ...form, surface: e.target.value })}
              placeholder="例：3000番"
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-zinc-400 block mb-1">通算ゲーム数 (G)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.totalGames}
              onChange={(e) => setForm({ ...form, totalGames: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">メンテ起算G</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.sinceMaint}
              onChange={(e) => setForm({ ...form, sinceMaint: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <label className="text-xs text-zinc-400 block mb-1">テーマカラー</label>
            <div className="flex gap-1.5">
              {colorSwatches.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  className={`w-6 h-6 rounded-full border-2 ${
                    form.color === c ? 'border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer pt-4">
            <input
              type="checkbox"
              checked={form.isSpare}
              onChange={(e) => setForm({ ...form, isSpare: e.target.checked })}
              className="w-4 h-4 accent-violet-500"
            />
            スペア専用球
          </label>
        </div>

        <div>
          <label className="text-xs text-zinc-400 block mb-1">用途メモ</label>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="例：引き立てヘビー用、夜フェス後半用など"
            className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
          />
        </div>

        <div className="flex gap-2 pt-2">
          {!isNew && (
            <button
              type="button"
              onClick={() => onDelete(ball.id)}
              className="px-3.5 py-2.5 rounded-xl bg-rose-950/70 hover:bg-rose-900 text-rose-300 border border-rose-800/60 text-xs font-bold"
            >
              削除
            </button>
          )}
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm"
          >
            保存する
          </button>
        </div>
      </form>
    </div>
  );
}
