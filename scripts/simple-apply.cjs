const fs = require("fs");
let lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

// 既存のニュース表示・モーダル関連行を一旦除去
lines = lines.filter((l) => !/dismissedApiModal|apiKeyDraft|ボウリングニュース（Pro Bowling Info）/.test(l));

const stateIdx = lines.findIndex((l) => l.includes("const [proNewsItems, setProNewsItems] = useState([]);"));
if (stateIdx !== -1) {
  lines.splice(
    stateIdx + 1,
    0,
    "  const [dismissedApiModal, setDismissedApiModal] = useState(false);",
    "  const [apiKeyDraft, setApiKeyDraft] = useState(\"\");"
  );
}

const navIdx = lines.findIndex((l) => l.includes("<nav style={styles.bottomNav}>"));
if (navIdx !== -1) {
  const insertLines = [
    "{proNewsItems && proNewsItems.length > 0 && (",
    "  <div style={{ width: \"calc(100% - 24px)\", maxWidth: 420, margin: \"10px auto 82px\", padding: 12, borderRadius: 12, border: `1px solid ${ui.cardBorder}`, background: ui.cardBg, color: ui.text, boxSizing: \"border-box\" }}>",
    "    <div style={{ display: \"flex\", justifyContent: \"space-between\", alignItems: \"center\", marginBottom: 6 }}>",
    "      <span style={{ fontSize: 12.5, fontWeight: 800, color: ui.text }}>ボウリングニュース（Pro Bowling Info）</span>",
    "      <a href=\"https://probowling.info/\" target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 11, fontWeight: 700, color: ui.accent, textDecoration: \"none\" }}>サイトへ</a>",
    "    </div>",
    "    <div style={{ display: \"grid\", gap: 6 }}>",
    "      {proNewsItems.slice(0, 5).map((n, i) => (",
    "        <a key={i} href={n.url} target=\"_blank\" rel=\"noopener noreferrer\" style={{ display: \"block\", padding: \"6px 8px\", borderRadius: 8, border: `1px solid ${ui.cardBorder}`, background: ui.cardBg, color: ui.text, textDecoration: \"none\" }}>",
    "          <div style={{ fontSize: 12, fontWeight: 700, color: ui.text, overflow: \"hidden\", textOverflow: \"ellipsis\", whiteSpace: \"nowrap\" }}>・{n.title}</div>",
    "          {n.date && <div style={{ fontSize: 10.5, color: ui.textMuted, marginTop: 2 }}>{n.date}</div>}",
    "        </a>",
    "      ))}",
    "    </div>",
    "  </div>",
    ")}",
    "{!dismissedApiModal && !String((state && state.aiConfig && state.aiConfig.userApiKey) || \"\").trim() && (",
    "  <div style={{ position: \"fixed\", inset: 0, zIndex: 9999, background: \"rgba(0,0,0,0.55)\", display: \"flex\", alignItems: \"center\", justifyContent: \"center\", padding: 16 }}>",
    "    <div style={{ width: \"100%\", maxWidth: 380, borderRadius: 14, padding: 16, border: `1px solid ${ui.cardBorder}`, background: ui.cardBg, color: ui.text }}>",
    "      <div style={{ fontSize: 15, fontWeight: 800, color: ui.text, marginBottom: 6 }}>APIキーの初期設定</div>",
    "      <div style={{ fontSize: 12, color: ui.textMuted, marginBottom: 10 }}>APIキーを入力すると保存され、次回から表示されません。</div>",
    "      <input type=\"password\" value={apiKeyDraft} onChange={(e) => setApiKeyDraft(e.target.value)} placeholder=\"APIキーを入力\" style={{ ...styles.input, width: \"100%\", boxSizing: \"border-box\", marginBottom: 10 }} />",
    "      <div style={{ display: \"flex\", gap: 8, justifyContent: \"flex-end\" }}>",
    "        <button type=\"button\" onClick={() => setDismissedApiModal(true)} style={styles.pillBtn(false)}>あとで</button>",
    "        <button type=\"button\" onClick={() => { const k = apiKeyDraft.trim(); if (!k) return; try { if (typeof writeSavedApiKey === \"function\") writeSavedApiKey((state?.aiConfig?.provider) || \"gemini\", k); } catch (e) {} setState((prev) => ({ ...prev, aiConfig: { ...(prev.aiConfig || {}), userApiKey: k } })); setDismissedApiModal(true); }} style={styles.primaryGlowBtnSmall}>保存</button>",
    "      </div>",
    "    </div>",
    "  </div>",
    ")}"
  ];
  lines.splice(navIdx, 0, ...insertLines);
}

fs.writeFileSync("src/App.jsx", lines.join("\n"), "utf8");
console.log("シンプル反映完了");
