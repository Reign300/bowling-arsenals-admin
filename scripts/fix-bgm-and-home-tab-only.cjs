const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

// 1) ホーム画面の BGM カード（🎵BGM (src/assets/videoplayback.mp3)）を丸ごと削除
const bgmTitle = "🎵BGM (src/assets/videoplayback.mp3)";
let idx = s.indexOf(bgmTitle);
while (idx !== -1) {
  const cardStart = s.lastIndexOf("<div style={styles.card}>", idx);
  if (cardStart === -1) break;
  let depth = 0;
  let cardEnd = -1;
  for (let i = cardStart; i < s.length; i++) {
    if (s.slice(i, i + 4) === "<div") depth++;
    else if (s.slice(i, i + 6) === "</div>") {
      depth--;
      if (depth === 0) {
        cardEnd = i + 6;
        break;
      }
    }
  }
  if (cardEnd !== -1) {
    s = s.slice(0, cardStart) + s.slice(cardEnd);
    console.log("ホームのBGMカードを削除しました");
  }
  idx = s.indexOf(bgmTitle);
}

// 2) 設定画面の「アプリ内BGM音量・ミュート」内に 再生/一時停止 と ループ ボタンを追加
const muteRowMarker = "style={(styles.pillBtn(Boolean(bgmCfg.muted)))}\n                  >";
const altMuteMarker = "bgmCfg.muted ? \"🔇ミュート中\" : \"🔊音声ON\"";
const mutePos = s.indexOf(altMuteMarker);
if (mutePos !== -1 && !s.includes("onClick={toggleBgPlay}")) {
  const btnClose = s.indexOf("</button>", mutePos);
  if (btnClose !== -1) {
    const insertPoint = btnClose + "</button>".length;
    const extraControls = `
                    <button
                      type="button"
                      onClick={toggleBgPlay}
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
    s = s.slice(0, insertPoint) + extraControls + s.slice(insertPoint);
    console.log("設定画面へ 再生/一時停止 と ループ を追加しました");
  }
}

// 3) ボトムナビの isHomeTab 以外のタブは通常アイコンに戻す
const navStart = s.indexOf("<nav style={styles.bottomNav}>");
if (navStart !== -1) {
  const navEnd = s.indexOf("</nav>", navStart);
  if (navEnd !== -1) {
    let navChunk = s.slice(navStart, navEnd + 6);
    navChunk = navChunk.replace(
      /<span\s+style=\{\{\s*width:\s*40[\s\S]*?\{t\.icon\}\s*<\/span>/g,
      `<span
                    style={
                      isHomeTab
                        ? {
                            width: 40,
                            height: 40,
                            borderRadius: "50%",
                            background: active ? "#e11d48" : "#f43f5e",
                            color: "#ffffff",
                            border: "2px solid rgba(255,255,255,0.92)",
                            boxShadow: "0 4px 14px rgba(244, 63, 94, 0.55)",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 20,
                            marginTop: -10,
                          }
                        : { fontSize: 18 }
                    }
                  >
                    {t.icon}
                  </span>`
    );
    s = s.slice(0, navStart) + navChunk + s.slice(navEnd + 6);
    console.log("ホームタブ限定バッジ化を適用しました");
  }
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("更新完了");
