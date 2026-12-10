const fs = require("fs");
let lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

// 1) 5390行目付近の「🎵BGM (src/assets/videoplayback.mp3)」を含むカードを削除
const bgmLineIdx = lines.findIndex((l) => l.includes("🎵BGM (src/assets/videoplayback.mp3)"));
if (bgmLineIdx !== -1) {
  let startIdx = bgmLineIdx;
  while (startIdx > 0 && !lines[startIdx].includes("<div style={styles.card}>") && !lines[startIdx].includes("<div")) {
    startIdx--;
  }
  // ループボタン行（ループ {bgmCfg.loop...）の少し下までを探す
  let endIdx = bgmLineIdx;
  for (let i = bgmLineIdx; i < Math.min(lines.length, bgmLineIdx + 35); i++) {
    if (lines[i].includes("ループ") || lines[i].includes("bgmCfg.loop")) {
      endIdx = i + 2;
    }
  }
  // 閉じる </div> の行まで進める
  while (endIdx < lines.length && lines[endIdx].trim() !== "</div>") {
    endIdx++;
  }
  lines.splice(startIdx, Math.max(1, endIdx - startIdx + 1));
  console.log("ホームのBGMブロックを削除しました");
}

let s = lines.join("\n");

// 2) 二重になっている scorePopupOpen モーダルを整理し、1つのクリーンなモーダルに統一
const popupMarker = 'data-modal="score-form-popup"';
let pIdx = s.indexOf(popupMarker);
if (pIdx !== -1) {
  const wrapStart = s.lastIndexOf("{scorePopupOpen && (", pIdx);
  if (wrapStart !== -1) {
    // 最初の {scorePopupOpen && ( から対応する閉じ )} を探す
    let depth = 0;
    let wrapEnd = -1;
    for (let i = wrapStart; i < s.length; i++) {
      if (s[i] === "{") depth++;
      else if (s[i] === "}") {
        depth--;
        if (depth === 0) {
          wrapEnd = i + 1;
          break;
        }
      }
    }
    if (wrapEnd !== -1) {
      let chunk = s.slice(wrapStart, wrapEnd);
      // 内側に重複している {scorePopupOpen && ( ... )} ラッパーがあれば中身を取り出す
      const innerMarker = 'data-modal="score-record-popup"';
      const innerPos = chunk.indexOf(innerMarker);
      if (innerPos !== -1) {
        const innerStart = chunk.lastIndexOf("{scorePopupOpen && (", innerPos);
        if (innerStart !== -1) {
          let d2 = 0;
          let innerEnd = -1;
          for (let j = innerStart; j < chunk.length; j++) {
            if (chunk[j] === "{") d2++;
            else if (chunk[j] === "}") {
              d2--;
              if (d2 === 0) {
                innerEnd = j + 1;
                break;
              }
            }
          }
          if (innerEnd !== -1) {
            chunk = chunk.slice(0, innerStart) + chunk.slice(innerEnd);
          }
        }
      }
      // 重複している「閉じる ✕」ボタンを1つにまとめる
      const closeXMatches = [...chunk.matchAll(/<button[^>]*>\s*閉じる ✕\s*<\/button>/g)];
      if (closeXMatches.length > 1) {
        for (let m = closeXMatches.length - 1; m >= 1; m--) {
          const match = closeXMatches[m];
          chunk = chunk.slice(0, match.index) + chunk.slice(match.index + match[0].length);
        }
      }
      // フォーム下部の「閉じる」ボタンが押されたときも setScorePopupOpen(false) を呼ぶようにする
      chunk = chunk.replace(
        /(<button[^>]*onClick=\{)([^}]*)(\}[^>]*>\s*閉じる\s*<\/button>)/g,
        (full, pre, fnBody, post) => {
          if (fnBody.includes("setScorePopupOpen(false)")) return full;
          return `${pre}() => { (${fnBody.replace(/^\(\)\s*=>\s*/, "")})(); setScorePopupOpen(false); }${post}`;
        }
      );
      s = s.slice(0, wrapStart) + chunk + s.slice(wrapEnd);
      console.log("スコア記録ポップアップを1つに整理＆閉じるボタン連動完了");
    }
  }
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("保存完了");
