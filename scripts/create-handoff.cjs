const fs = require("fs");
const path = require("path");

const content = [
  "# Bowling App 引継ぎメモ",
  "",
  "## 作業環境",
  "- フォルダ: C:\\Users\\tdwmu\\Desktop\\個人用\\bowling-app",
  "- 実行環境: Windows PowerShell / Node.js / Vite (`npm.cmd run build`) / Git (`main`)",
  "- 画面確認方法: 必要に応じて PowerShell 出力やアプリ画面のスクリーンショットを共有",
  "",
  "## 現在の主な実装状況",
  "1. 入力欄タップ時の拡大防止: viewport と CSS（16px）で自動ズームを抑制",
  "2. ボール番号の連鎖引き継ぎ: 選択したフレーム以降の空欄フレームへ自動入力（既入力は無視）",
  "3. 残ピン選択: ストライク（X）と 1〜9 をプルダウンで選択",
  "4. 2Dマップ座標照合: ボール全体で RG / Diff を正規化して配置",
  "5. ボール画像自動表示: `public/balls/` 内の同名画像と照合して表示（`public/balls/manifest.json` を更新）",
  "",
  "## 更新時の進め方ルール",
  "- 既存コードを壊さないよう、まず該当箇所を表示するか、変更前の状態へすぐ戻せる安全な手順で進める",
  "- 変更後は `npm.cmd run build` を通し、エラーがなければ `git add` / `commit` / `push` まで完了させる",
  "",
  "## 新しいチャットでそのまま使えるコピペ指示文",
  "```text",
  "bowling-app（C:\\Users\\tdwmu\\Desktop\\個人用\\bowling-app）の続きをお願いします。",
  "PowerShellで実行できる修正コマンドと、ビルド（npm.cmd run build）〜git pushまでの手順を出してください。",
  "構文エラーを防ぐため、該当箇所の確認や安全な置換・自動復元（失敗時は直前の状態へ戻す）を組み込んでください。",
  "今回の要望：",
  "```"
].join("\r\n");

fs.writeFileSync(path.join("HANDOFF.md"), content, "utf8");
console.log("引継ぎファイル作成完了: HANDOFF.md");
