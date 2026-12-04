const fs = require("fs");
const path = require("path");

const targetDir = path.join("src", "data");
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const targetPath = path.join(targetDir, "ADD_BALL_GUIDE.md");
const content = [
  "# ボール情報追加ガイド（src/data/ballCatalog.js 同フォルダ）",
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

fs.writeFileSync(targetPath, content, "utf8");
console.log("ADD_BALL_GUIDE.md 更新完了:", targetPath);
