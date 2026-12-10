const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

// 1) 起動時は必ずホームタブを開く（保存済み state.activeTab があっても起動時は "home"）
s = s.replace(/activeTab:\s*parsed\.activeTab\s*\|\|\s*"[^"]+"/g, 'activeTab: "home"');
s = s.replace(/activeTab:\s*idbState\.activeTab\s*\|\|\s*"[^"]+"/g, 'activeTab: "home"');
s = s.replace(/activeTab:\s*"(?!home)[^"]+"/g, 'activeTab: "home"');

// 2) スマホでバックグラウンド移行時にBGMが絶対に流れないように強化（visibilitychange / blur / freeze / pagehide）
const bgHookAnchor = 'document.addEventListener("visibilitychange", handleVisibilityChange);';
if (s.includes(bgHookAnchor) && !s.includes('window.addEventListener("blur", stopMusicOnBackgroundOrClose);')) {
  const enhancedListeners = `document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("freeze", stopMusicOnBackgroundOrClose);
    window.addEventListener("blur", stopMusicOnBackgroundOrClose);`;
  s = s.replace(bgHookAnchor, enhancedListeners);
  s = s.replace(
    'document.removeEventListener("visibilitychange", handleVisibilityChange);',
    `document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("freeze", stopMusicOnBackgroundOrClose);
      window.removeEventListener("blur", stopMusicOnBackgroundOrClose);`
  );
}

// 3) ホーム画面のBGMカードを丸ごと削除（設定項目と重複するため）
const homeBgmMarker = '🎵BGM (src/assets/videoplayback.mp3)';
const bgmTextIdx = s.indexOf(homeBgmMarker);
if (bgmTextIdx !== -1) {
  const cardStart = s.lastIndexOf('<div style={styles.card}>', bgmTextIdx);
  if (cardStart !== -1) {
    let depth = 0;
    let cardEnd = -1;
    for (let i = cardStart; i < s.length; i++) {
      if (s.slice(i, i + 4) === "<div") {
        depth++;
      } else if (s.slice(i, i + 6) === "</div>") {
        depth--;
        if (depth === 0) {
          cardEnd = i + 6;
          break;
        }
      }
    }
    if (cardEnd !== -1) {
      s = s.slice(0, cardStart) + s.slice(cardEnd);
      console.log("ホームのBGMカード削除完了");
    }
  }
}

// 4) ホームタブのアイコンを○枠で囲んで目立つようにする
const oldIconSpan = '<span style={{ fontSize: 18 }}>{t.icon}</span>';
const newIconSpan = `<span
                  style={
                    isHomeTab
                      ? {
                          width: 34,
                          height: 34,
                          borderRadius: "50%",
                          border: \`2px solid \${active ? ui.accent : "#38bdf8"}\`,
                          background: active ? "rgba(56,189,248,0.18)" : "rgba(56,189,248,0.08)",
                          boxShadow: active ? "0 0 10px rgba(56,189,248,0.35)" : "none",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 18,
                          marginTop: -4,
                        }
                      : { fontSize: 18 }
                  }
                >
                  {t.icon}
                </span>`;
if (s.includes(oldIconSpan)) {
  s = s.replace(oldIconSpan, newIconSpan);
  console.log("ホームタブ○枠強調完了");
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("1〜4項目反映完了");
