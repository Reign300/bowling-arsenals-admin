const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

// 1) スコア記録フォーム本体（カメラ撮影〜閉じる/保存する）自体をポップアップ化
if (!s.includes("const [scorePopupOpen, setScorePopupOpen] = useState(false);")) {
  const anchor = "const [editingSessionId, setEditingSessionId] = useState(null);";
  if (s.includes(anchor)) {
    s = s.replace(anchor, anchor + "\n  const [scorePopupOpen, setScorePopupOpen] = useState(false);");
  }
}

const camIdx = s.indexOf("カメラ撮影して読取");
if (camIdx !== -1 && !s.includes('data-modal="score-form-popup"')) {
  const saveIdx = s.indexOf("保存する ✓", camIdx);
  const blockStart = s.lastIndexOf("<div", camIdx);
  let blockEnd = -1;
  if (saveIdx !== -1) {
    const closeAfterSave = s.indexOf("</div>", saveIdx);
    if (closeAfterSave !== -1) {
      blockEnd = closeAfterSave + 6;
    }
  }
  if (blockStart !== -1 && blockEnd !== -1) {
    const formChunk = s.slice(blockStart, blockEnd);
    const wrappedPopup = `{scorePopupOpen && (
      <div
        data-modal="score-form-popup"
        onClick={(e) => {
          if (e.target === e.currentTarget) setScorePopupOpen(false);
        }}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          background: "rgba(15, 23, 42, 0.72)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 12,
          overflowY: "auto",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 720,
            maxHeight: "90vh",
            overflowY: "auto",
            background: ui.surface || "#ffffff",
            color: ui.text || "#0f172a",
            borderRadius: 16,
            padding: 12,
            boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <strong style={{ fontSize: 14 }}>スコア記録</strong>
            <button
              type="button"
              onClick={() => setScorePopupOpen(false)}
              style={{
                padding: "4px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                background: "#f1f5f9",
                color: "#0f172a",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              閉じる ✕
            </button>
          </div>
          ${formChunk}
        </div>
      </div>
    )}`;
    s = s.slice(0, blockStart) + wrappedPopup + s.slice(blockEnd);
    console.log("スコア記録フォーム本体をポップアップ化完了");
  }
}

// スコア記録系ボタン・タブ切替からもポップアップが開くようにする
s = s.replace(
  /onClick=\{\(\) => \{\s*setEditingSessionId\(null\);/g,
  "onClick={() => { setScorePopupOpen(true); setEditingSessionId(null);"
);
s = s.replace(
  /onClick=\{\(\) => \{\s*setEditingSessionId\(([^)]+)\);/g,
  "onClick={() => { setScorePopupOpen(true); setEditingSessionId($1);"
);

// 2) ホーム画面に残っているBGM/ループ設定カードを丸ごと削除
const bgmIdx = s.indexOf("🎵BGM (src/assets/videoplayback.mp3)");
if (bgmIdx !== -1) {
  const cardStart = s.lastIndexOf("<div style={styles.card}>", bgmIdx);
  if (cardStart !== -1) {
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
      console.log("ホームのBGMカード削除完了");
    }
  }
}

// 3) ホームタブのアイコンを2枚目のように一番目立つ丸いバッジにする
const homeSpanRegex = /<span\s+style=\{\s*isHomeTab[\s\S]*?<\/span>/;
const prominentHomeBadge = `<span
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    background: active ? "#e11d48" : "#f43f5e",
                    color: "#ffffff",
                    border: "2px solid rgba(255,255,255,0.9)",
                    boxShadow: "0 4px 14px rgba(244, 63, 94, 0.55)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                    marginTop: -10,
                    transform: active ? "scale(1.06)" : "scale(1)",
                    transition: "all 0.15s ease",
                  }}
                >
                  {t.icon}
                </span>`;
if (homeSpanRegex.test(s)) {
  s = s.replace(homeSpanRegex, prominentHomeBadge);
  console.log("ホームタブ目立つ丸バッジ化完了");
}

// 4) カレンダーの各日タップ時の金額一覧に確実な個別削除ボタンを追加
const mapNeedle = "{dayFinances.map((f) => (";
const mapPos = s.indexOf(mapNeedle);
if (mapPos !== -1) {
  const closePos = s.indexOf("))}", mapPos);
  if (closePos !== -1) {
    const newDayFinances = `{dayFinances.map((f, idx) => (
                <div
                  key={f.id || \`\${f.date}-\${f.category}-\${f.amount}-\${idx}\`}
                  style={{
                    fontSize: 12,
                    marginTop: 4,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                    padding: "4px 6px",
                    borderRadius: 6,
                    background: "rgba(148,163,184,0.12)",
                  }}
                >
                  <span>{f.kind === "expense" ? "💸支出" : "💰収入"}: {f.category} ¥{Number(f.amount).toLocaleString()}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setState((prev) => {
                        const list = prev.finances || [];
                        const targetIdx = list.findIndex((item, i) =>
                          f.id ? item.id === f.id : (item.date === f.date && item.category === f.category && Number(item.amount) === Number(f.amount) && i === idx)
                        );
                        if (targetIdx === -1) return prev;
                        return { ...prev, finances: list.filter((_, i) => i !== targetIdx) };
                      });
                    }}
                    style={{
                      padding: "2px 8px",
                      borderRadius: 6,
                      border: "1px solid #fda4af",
                      background: "#fff1f2",
                      color: "#9f1239",
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  >
                    削除
                  </button>
                </div>
              ))}`;
    s = s.slice(0, mapPos) + newDayFinances + s.slice(closePos + 3);
    console.log("カレンダー金額個別削除ボタン更新完了");
  }
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("全4項目反映完了");
