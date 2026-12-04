const fs = require("fs");
const path = require("path");

// 1. 旧英語名の .md ファイルを削除
const oldFiles = [
  path.join("HANDOFF.md"),
  path.join("ADD_BALL_GUIDE.md"),
  path.join("src", "ADD_BALL_GUIDE.md"),
  path.join("src", "data", "ADD_BALL_GUIDE.md"),
];
for (const f of oldFiles) {
  if (fs.existsSync(f)) {
    fs.unlinkSync(f);
  }
}

// 2. ルート直下に「引継ぎ用メモ.md」を作成
const handoffPath = path.join("引継ぎ用メモ.md");
const handoffContent = [
  "# Bowling App 引継ぎ用メモ",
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

fs.writeFileSync(handoffPath, handoffContent, "utf8");

// 3. カタログと同じ src\data\ フォルダに「ボール追加用メモ.md」を作成
const dataDir = path.join("src", "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
const addBallPath = path.join(dataDir, "ボール追加用メモ.md");
const addBallContent = [
  "# ボール追加用メモ（src/data/ballCatalog.js 同フォルダ）",
  "",
  "## 1. PDFを貼ったときにそのまま使えるコピペ指示文",
  "```text",
  "bowling-app（C:\\Users\\tdwmu\\Desktop\\個人用\\bowling-app）の src\\data\\ballCatalog.js に追加するためのボールコードを出力してください。",
  "添付・貼り付けしたPDFのスペックを読み取り、src\\data\\ballCatalog.js の既存形式に合わせたオブジェクトコードを作成してください。",
  "あわせて、PowerShellで安全に追記して npm.cmd run build 〜 git push まで完了するコマンド（ビルド失敗時は直前の正常状態へ自動復元）も出してください。",
  "",
  "【補足（わかっている場合のみ記入）】",
  "- 対象重量（例: 15P / 14P）：",
  "- 画像ファイル名（public/balls/ に入れる同名画像があれば）：",
  "```",
  "",
  "## 2. テキスト情報だけで追加するときのコピペ指示文",
  "```text",
  "bowling-app（C:\\Users\\tdwmu\\Desktop\\個人用\\bowling-app）の src\\data\\ballCatalog.js と関連処理に新しいボール情報を追加してください。",
  "PowerShellで実行できる修正コマンドと、npm.cmd run build 〜 git push までの手順を出してください。",
  "構文エラーを防ぐため安全な更新とし、ビルド失敗時は直前の正常状態へ戻せるようにしてください。",
  "",
  "【追加するボール情報】",
  "- ボール名：",
  "- メーカー：",
  "- 重量（例: 15P / 14P）：",
  "- RG：",
  "- Diff：",
  "- カバー／コア（わかる範囲で）：",
  "- 画像ファイル名（public/balls/ に入れる同名画像があれば）：",
  "```",
  "",
  "## 3. 追加時にあわせて確認するポイント",
  "- **カタログ定義:** `src/data/ballCatalog.js` の既存フォーマットに合わせて重複なく登録する",
  "- **2Dマップ位置:** RG と Diff が数値として正しく入り、全ボール共通の座標計算で配置されること",
  "- **同名ボール画像:** `public/balls/` に同名画像を入れた場合は `node scripts\\sync-ball-images.cjs` で `manifest.json` を更新すること",
  "- **ビルド＆プッシュ:** `npm.cmd run build` が通ったあとに `git add` / `commit` / `push` を完了させること"
].join("\r\n");

fs.writeFileSync(addBallPath, addBallContent, "utf8");
console.log("日本語メモ作成完了:", handoffPath, "および", addBallPath);
