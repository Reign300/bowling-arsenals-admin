const fs = require("fs");
const path = require("path");

const handoffPath = path.join("引継ぎ用メモ.md");
const topGuideBlock = [
  "# Bowling App 引継ぎ用メモ",
  "",
  "## 【1ページ目：迷わないための置き場所案内】",
  "- **ボール画像メモ:** `public\\balls\\README.txt`（ボール画像と同じ `public\\balls\\` フォルダ内）",
  "- **ボール追加用メモ:** `src\\data\\ボール追加用メモ.md`（`src\\data\\ballCatalog.js` と同じフォルダ内）",
  "- **ボールカタログ本体:** `src\\data\\ballCatalog.js`",
  "- **ボール画像フォルダ／一覧:** `public\\balls\\`（画像追加後は `node scripts\\sync-ball-images.cjs` で `manifest.json` を更新）",
  "",
  "---",
  ""
].join("\r\n");

let existing = "";
if (fs.existsSync(handoffPath)) {
  existing = fs.readFileSync(handoffPath, "utf8");
  existing = existing.replace(/^# Bowling App 引継ぎ用メモ[\s\S]*?## 作業環境/, "## 作業環境");
}

const bodyFallback = [
  "## 作業環境",
  "- フォルダ: C:\\Users\\tdwmu\\Desktop\\個人用\\bowling-app",
  "- 実行環境: Windows PowerShell / Node.js / Vite (`npm.cmd run build`) / Git (`main`)",
  "- 画面確認方法: 必要に応じて PowerShell 出力やアプリ画面のスクリーンショットを共有",
  "",
  "## 現在の主な実装状況",
  "1. 入力欄タップ時の拡大防止: viewport と CSS（16px）で自動ズームを抑制",
  "2. ボール番号の連鎖引き継ぎ: 選択したフレーム以降の空欄フレームへ自動入力（既入力は無視）",
  "3. 残ピン選択: ストライク（X）と 1〜9 をプルダウンで選択",
  "4. 2Dマップ座標照合: ボール全体で RG / Diff を正規化して配置（RG 0 / Diff 0 は定位置 6%, 6%）",
  "5. ボール画像自動表示: `public/balls/` 内の同名画像と照合して表示（`node scripts\\sync-ball-images.cjs` で `manifest.json` を更新）",
  "6. ボール追加手順: `src\\data\\ボール追加用メモ.md` に PDF 貼り付け用・手入力用テンプレートを格納",
  "",
  "## 更新時の進め方ルール",
  "- 既存コードを壊さないよう、まず該当箇所を表示するか、変更前の状態へすぐ戻せる安全な手順で進める",
  "- 変更後は `npm.cmd run build` を通し、エラーがなければ `git add` / `commit` / `push` まで完了させる",
  "",
  "## 新しいチャットでそのまま使えるコピペ指示文",
  "```text",
  "bowling-app（C:\\Users\\tdwmu\\Desktop\\個人用\\bowling-app）の続きをお願いします。",
  "PowerShellで実行できる修正コマンドと、ビルド（npm.cmd run build）〜git pushまでの手順を出してください。",
  "構文エラーを防ぐため、必要な箇所を確認したうえで安全に更新し、ビルドエラー時は直前の正常状態へ戻せるようにしてください。",
  "",
  "今回の要望：",
  "（ここにやりたいことを書く／画面スクショを添付する）",
  "```"
].join("\r\n");

const finalText = topGuideBlock + (existing.trim() ? existing.trim() : bodyFallback) + "\r\n";
fs.writeFileSync(handoffPath, finalText, "utf8");
console.log("引継ぎ用メモ.md 冒頭案内更新完了");
