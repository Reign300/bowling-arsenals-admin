const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

// 1. ニュース欄の幅と配色・文字コントラストをテーマ連動に調整
const oldNewsStart = "{proNewsItems && proNewsItems.length > 0 && (";
const newsIdx = s.indexOf(oldNewsStart);
if (newsIdx !== -1) {
  let d = 0, i = newsIdx + oldNewsStart.length - 1;
  for (; i < s.length; i++) {
    if (s[i] === "(") d++;
    else if (s[i] === ")") { d--; if (d === 0) break; }
  }
  const newNewsBlock = `{proNewsItems && proNewsItems.length > 0 && (
  <div style={{ width: "calc(100% - 32px)", maxWidth: 460, margin: "12px auto 84px", padding: "12px 14px", borderRadius: 14, border: \`1px solid \${ui.cardBorder}\`, background: ui.cardBg, color: ui.text, boxShadow: "0 6px 18px rgba(0,0,0,0.22)", boxSizing: "border-box" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
      <span style={{ fontSize: 13, fontWeight: 800, color: ui.text }}>📰 ボウリングニュース（Pro Bowling Info）</span>
      <a href="https://probowling.info/" target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, fontWeight: 700, color: ui.accent, textDecoration: "none" }}>一覧へ →</a>
    </div>
    <div style={{ display: "grid", gap: 7 }}>
      {proNewsItems.slice(0, 5).map((n, i) => (
        <a key={i} href={n.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12.5, lineHeight: 1.4, color: ui.text, textDecoration: "none", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "4px 6px", borderRadius: 8, background: "rgba(127,127,127,0.08)" }}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 600 }}>・{n.title}</span>
          {n.date && <span style={{ fontSize: 11, color: ui.textMuted, flexShrink: 0 }}>{n.date}</span>}
        </a>
      ))}
    </div>
  </div>
)}`;
  s = s.slice(0, newsIdx) + newNewsBlock + s.slice(i + 1);
}

// 2. 起動時にAPIキー未入力ならポップアップを表示（入力済みなら出さない）
if (!s.includes("showApiSetupModal")) {
  const stateAnchor = "const [proNewsItems, setProNewsItems] = useState([]);";
  const modalState = `${stateAnchor}
  const [showApiSetupModal, setShowApiSetupModal] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState("");
  useEffect(() => {
    try {
      const k = (aiConfig && typeof aiConfig.userApiKey === "string") ? aiConfig.userApiKey.trim() : "";
      if (!k) setShowApiSetupModal(true);
    } catch (e) {}
  }, []);`;
  if (s.includes(stateAnchor)) {
    s = s.replace(stateAnchor, modalState);
  }

  const navAnchor = "<nav style={styles.bottomNav}>";
  const modalJsx = `{showApiSetupModal && !(aiConfig && aiConfig.userApiKey && aiConfig.userApiKey.trim()) && (
  <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
    <div style={{ width: "100%", maxWidth: 400, borderRadius: 16, padding: 18, background: ui.cardBg, color: ui.text, border: \`1px solid \${ui.cardBorder}\`, boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
      <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>🔑 APIキーの初期設定</div>
      <div style={{ fontSize: 12, color: ui.textMuted, lineHeight: 1.5, marginBottom: 12 }}>
        AI読取・レーン分析を使う場合はAPIキーを入力してください。一度保存すると次回からこの画面は表示されません。
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 10 }}>
        <button type="button" onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...aiConfig, provider: "gemini" } }))} style={styles.pillBtn(aiConfig.provider !== "chatgpt")}>Gemini API</button>
        <button type="button" onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...aiConfig, provider: "chatgpt" } }))} style={styles.pillBtn(aiConfig.provider === "chatgpt")}>OpenAI API</button>
      </div>
      <input
        type="password"
        value={apiKeyDraft}
        onChange={(e) => setApiKeyDraft(e.target.value)}
        placeholder={aiConfig.provider === "chatgpt" ? "sk-... (OpenAI APIキー)" : "AIza... (Gemini APIキー)"}
        style={{ ...styles.input, width: "100%", boxSizing: "border-box", marginBottom: 12 }}
      />
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button type="button" onClick={() => setShowApiSetupModal(false)} style={styles.pillBtn(false)}>あとで設定</button>
        <button
          type="button"
          onClick={() => {
            const trimmed = apiKeyDraft.trim();
            if (!trimmed) return;
            try {
              if (typeof writeSavedApiKey === "function") {
                writeSavedApiKey(aiConfig.provider || "gemini", trimmed);
              }
            } catch (e) {}
            setState((prev) => ({ ...prev, aiConfig: { ...aiConfig, userApiKey: trimmed } }));
            setShowApiSetupModal(false);
          }}
          style={styles.primaryGlowBtnSmall}
        >保存して始める</button>
      </div>
    </div>
  </div>
)}
`;
  const navPos = s.indexOf(navAnchor);
  if (navPos !== -1) {
    s = s.slice(0, navPos) + modalJsx + s.slice(navPos);
  }
}

// 3. ホームタブ（t.id === "home"）が一番目立つ枠デザインに強調
const navSectionStart = s.indexOf("<nav style={styles.bottomNav}>");
if (navSectionStart !== -1 && !s.includes("isHomeTab")) {
  const navEnd = s.indexOf("</nav>", navSectionStart);
  if (navEnd !== -1) {
    let navCode = s.slice(navSectionStart, navEnd + 6);
    navCode = navCode.replace(
      "const active = state.activeTab === t.id;",
      `const active = state.activeTab === t.id;
            const isHomeTab = t.id === "home" || t.label === "ホーム";`
    );
    navCode = navCode.replace(
      /style=\{\{([\s\S]*?)\}\}/,
      `style={{$1,
                ...(isHomeTab ? {
                  transform: "translateY(-4px) scale(1.06)",
                  border: \`2px solid \${ui.accent}\`,
                  borderRadius: 14,
                  background: active
                    ? \`linear-gradient(135deg, \${ui.accent}, #2563eb)\`
                    : \`linear-gradient(135deg, rgba(56,189,248,0.22), rgba(37,99,235,0.22))\`,
                  color: active ? "#ffffff" : ui.text,
                  boxShadow: \`0 4px 16px rgba(56,189,248,0.45), inset 0 0 0 1px rgba(255,255,255,0.28)\`,
                  fontWeight: 900,
                  padding: "6px 10px",
                  zIndex: 2
                } : {})
              }}`
    );
    s = s.slice(0, navSectionStart) + navCode + s.slice(navEnd + 6);
  }
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("UI改修3件の適用完了");
