const fs = require("fs");
const path = require("path");

const memoPath = path.join("public", "balls", "README.txt");
const content = [
  "【ボール画像（同名自動照合）メモ】",
  "",
  "1. 置き場所",
  "   このフォルダ（public/balls/）にボール画像（.png / .jpg / .jpeg / .webp / .gif）を入れる",
  "",
  "2. 照合ルール",
  "   - スペース・中黒（・）・全角半角・拡張子を除いた名前でボール名と自動照合",
  "   - 例: 「ロイヤルベノム.png」「シャドウ・タンク.jpg」「イヴォークヒステリア.webp」",
  "   - すでに手動設定された画像がある場合はそちらを優先",
  "",
  "3. 画像を追加したあとの反映",
  "   - 一覧（manifest.json）を更新: node scripts\\sync-ball-images.cjs",
  "   - ローカル確認（npm run dev）: push 不要（ブラウザ再読み込みで反映）",
  "   - 公開URLへ反映: npm.cmd run build 後に git add / commit / push",
  "",
  "4. 関連ファイル・スクリプト",
  "   - public/balls/manifest.json（画像一覧インデックス）",
  "   - scripts/sync-ball-images.cjs（manifest.json 生成）",
  "   - scripts/wire-ball-images.cjs（src/App.jsx への同名照合組み込み）"
].join("\r\n");

fs.writeFileSync(memoPath, content, "utf8");
console.log("メモ作成完了:", memoPath);
