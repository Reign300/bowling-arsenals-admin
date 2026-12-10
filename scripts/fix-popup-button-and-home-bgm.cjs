const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

// 1) 外側の二重 {scorePopupOpen && ( を解除し、常設の「スコア記録を追加」ボタンを配置する
const outerModalIdx = s.indexOf('data-modal="score-record-popup"');
if (outerModalIdx !== -1) {
  const wrapStart = s.lastIndexOf("{scorePopupOpen && (", outerModalIdx);
  const innerModalIdx = s.indexOf('data-modal="score-form-popup"', outerModalIdx);
  if (wrapStart !== -1 && innerModalIdx !== -1) {
    const innerWrapStart = s.lastIndexOf("{scorePopupOpen && (", innerModalIdx);
    // 外側ラッパーの閉じ括弧を探して除去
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
      const innerPopupOnly = s.slice(innerWrapStart, wrapEnd - 10).replace(/\)\s*\}\s*$/, "");
      const openButtonBar = `<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <button
          type="button"
          onClick={() => {
            setEditingSessionId(null);
            setScorePopupOpen(true);
          }}
          style={{
            padding: "10px 16px",
            borderRadius: 12,
            border: "none",
            background: "linear-gradient(135deg, #0284c7, #2563eb)",
            color: "#ffffff",
            fontSize: 13,
            fontWeight: 800,
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
          }}
        >
          ＋ スコア記録を追加
        </button>
      </div>
      `;
      // 安全のため innerWrapStart から次の対応する )} までを抽出
      let d2 = 0;
      let innerEnd = -1;
      for (let i = innerWrapStart; i < s.length; i++) {
        if (s[i] === "{") d2++;
        else if (s[i] === "}") {
          d2--;
          if (d2 === 0) {
            innerEnd = i + 1;
            break;
          }
        }
      }
      if (innerEnd !== -1) {
        const cleanInner = s.slice(innerWrapStart, innerEnd);
        s = s.slice(0, wrapStart) + openButtonBar + cleanInner + s.slice(wrapEnd);
        console.log("二重ポップアップ解除＆常設スコア記録ボタン配置完了");
      }
    }
  }
}

// 2) ホーム画面（5071行目付近）に残っている BGM カードを親コンテナごと確実に削除
const bgmTitle = "🎵BGM (src/assets/videoplayback.mp3)";
let bIdx = s.indexOf(bgmTitle);
while (bIdx !== -1) {
  const divStart = s.lastIndexOf("<div", s.lastIndexOf("<div", bIdx) - 1);
  if (divStart === -1) break;
  let depth = 0;
  let divEnd = -1;
  for (let i = divStart; i < s.length; i++) {
    if (s.slice(i, i + 4) === "<div") depth++;
    else if (s.slice(i, i + 6) === "</div>") {
      depth--;
      if (depth === 0) {
        divEnd = i + 6;
        break;
      }
    }
  }
  if (divEnd !== -1) {
    s = s.slice(0, divStart) + s.slice(divEnd);
    console.log("ホームのBGM表示ブロック削除完了");
  } else {
    break;
  }
  bIdx = s.indexOf(bgmTitle);
}

// 3) 設定画面の「アプリ内BGM音量・ミュート」に 再生/一時停止 と ループ を集約
const muteLabel = 'bgmCfg.muted ? "🔇ミュート中" : "🔊音声ON"';
const mPos = s.indexOf(muteLabel);
if (mPos !== -1 && !s.includes("onClick={toggleBgmPlay}")) {
  const btnEnd = s.indexOf("</button>", mPos);
  if (btnEnd !== -1) {
    const pos = btnEnd + "</button>".length;
    const controls = `
                    <button
                      type="button"
                      onClick={toggleBgmPlay}
                      style={styles.primaryGlowBtnSmall}
                    >
                      {bgmPlaying ? "⏸ 一時停止" : "▶ 再生"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          bgmConfig: { ...prev.bgmConfig, loop: !bgmCfg.loop },
                        }))
                      }
                      style={styles.pillBtn(Boolean(bgmCfg.loop))}
                    >
                      🔁 ループ {bgmCfg.loop ? "ON" : "OFF"}
                    </button>`;
    s = s.slice(0, pos) + controls + s.slice(pos);
    console.log("設定画面へ BGM再生/一時停止・ループ集約完了");
  }
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("全修正完了");
