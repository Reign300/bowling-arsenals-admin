const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

// 1) スコア記録入力画面をモーダル（ポップアップ）方式で開閉できるようにする
if (!s.includes("const [scorePopupOpen, setScorePopupOpen] = useState(false);")) {
  const recStateAnchor = "const [editingSessionId, setEditingSessionId] = useState(null);";
  if (s.includes(recStateAnchor)) {
    s = s.replace(
      recStateAnchor,
      recStateAnchor + "\n  const [scorePopupOpen, setScorePopupOpen] = useState(false);"
    );
  }
}

// スコア記録ボタン押下時にポップアップを開く
s = s.replace(
  /onClick=\{\(\) => \{\s*setEditingSessionId\(null\);/g,
  "onClick={() => { setScorePopupOpen(true); setEditingSessionId(null);"
);
s = s.replace(
  /onClick=\{\(\) => \{\s*setEditingSessionId\(s\.id\);/g,
  "onClick={() => { setScorePopupOpen(true); setEditingSessionId(s.id);"
);

// スコア記録フォームを scorePopupOpen が true のときポップアップオーバーレイで表示
const recMarker = "スコア記録を再編集中";
const recIdx = s.indexOf(recMarker);
if (recIdx !== -1 && !s.includes('data-modal="score-record-popup"')) {
  const formStart = s.lastIndexOf("<div", recIdx);
  if (formStart !== -1) {
    let depth = 0;
    let formEnd = -1;
    for (let i = formStart; i < s.length; i++) {
      if (s.slice(i, i + 4) === "<div") {
        depth++;
      } else if (s.slice(i, i + 6) === "</div>") {
        depth--;
        if (depth === 0) {
          formEnd = i + 6;
          break;
        }
      }
    }
    if (formEnd !== -1) {
      const innerForm = s.slice(formStart, formEnd);
      const wrappedModal = `{scorePopupOpen && (
        <div
          data-modal="score-record-popup"
          onClick={(e) => {
            if (e.target === e.currentTarget) setScorePopupOpen(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(15, 23, 42, 0.65)",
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
              boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
              position: "relative",
            }}
          >
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}>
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
            ${innerForm}
          </div>
        </div>
      )}`;
      s = s.slice(0, formStart) + wrappedModal + s.slice(formEnd);
      console.log("スコア記録ポップアップ化完了");
    }
  }
}

// 2) ツールタブのカレンダーで各日をタップした際の金額一覧に個別削除ボタンを確実に表示
const finRowNeedle = "{f.kind === \"expense\" ? \"💸支出\" : \"💰収入\"}: {f.category} ¥{Number(f.amount).toLocaleString()}";
if (s.includes(finRowNeedle) && !s.includes("setState((prev) => ({ ...prev, finances: (prev.finances || []).filter((item) => item.id !== f.id) }))")) {
  const lineStart = s.lastIndexOf("<div", s.indexOf(finRowNeedle));
  const lineEnd = s.indexOf("</div>", s.indexOf(finRowNeedle));
  if (lineStart !== -1 && lineEnd !== -1) {
    const newFinRow = `<div key={f.id} style={{ fontSize: 12, marginTop: 4, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "4px 6px", borderRadius: 6, background: "rgba(148,163,184,0.08)" }}>
      <span>{f.kind === "expense" ? "💸支出" : "💰収入"}: {f.category} ¥{Number(f.amount).toLocaleString()}</span>
      <button type="button" onClick={() => setState((prev) => ({ ...prev, finances: (prev.finances || []).filter((item) => item.id !== f.id) }))} style={{ padding: "2px 7px", borderRadius: 6, border: "1px solid #fda4af", background: "#fff1f2", color: "#9f1239", fontSize: 10, fontWeight: 700, cursor: "pointer", flexShrink: 0 }}>削除</button>
    </div>`;
    s = s.slice(0, lineStart) + newFinRow + s.slice(lineEnd + 6);
    console.log("カレンダー金額個別削除追加完了");
  }
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("スコア記録ポップアップ＆金額削除反映完了");
