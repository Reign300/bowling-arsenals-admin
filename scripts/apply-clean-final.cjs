const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

s = s.replace(/\r?\n\s*const \[dismissedApiModal, setDismissedApiModal\] = useState\(false\);/g, "");
s = s.replace(/\r?\n\s*const \[apiKeyDraft, setApiKeyDraft\] = useState\(""\);/g, "");

const stateAnchor = "const [proNewsItems, setProNewsItems] = useState([]);";
if (s.includes(stateAnchor)) {
  s = s.replace(
    stateAnchor,
    stateAnchor + "\n  const [dismissedApiModal, setDismissedApiModal] = useState(false);\n  const [apiKeyDraft, setApiKeyDraft] = useState(\"\");"
  );
}

const newsStart = s.indexOf("{proNewsItems && proNewsItems.length > 0 && (");
if (newsStart !== -1) {
  let depth = 0;
  let endPos = newsStart;
  for (let i = newsStart; i < s.length; i++) {
    if (s[i] === "{") depth++;
    else if (s[i] === "}") {
      depth--;
      if (depth === 0) {
        endPos = i + 1;
        break;
      }
    }
  }
  const newCard = [
    "{proNewsItems && proNewsItems.length > 0 && (",
    "  <div style={{ width: \"calc(100% - 24px)\", maxWidth: 420, margin: \"10px auto 82px\", padding: 12, borderRadius: 12, border: \"1px solid \" + ui.cardBorder, background: ui.cardBg, color: ui.text, boxSizing: \"border-box\" }}>",
    "    <div style={{ display: \"flex\", justifyContent: \"space-between\", alignItems: \"center\", marginBottom: 6 }}>",
    "      <span style={{ fontSize: 12.5, fontWeight: 800, color: ui.text }}>ボウリングニュース（Pro Bowling Info）</span>",
    "      <a href=\"https://probowling.info/\" target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 11, fontWeight: 700, color: ui.accent, textDecoration: \"none\" }}>サイトへ</a>",
    "    </div>",
    "    <div style={{ display: \"grid\", gap: 6 }}>",
    "      {proNewsItems.slice(0, 5).map((n, idx) => (",
    "        <a key={idx} href={n.url} target=\"_blank\" rel=\"noopener noreferrer\" style={{ display: \"block\", padding: \"6px 8px\", borderRadius: 8, border: \"1px solid \" + ui.cardBorder, background: ui.cardBg, color: ui.text, textDecoration: \"none\" }}>",
    "          <div style={{ fontSize: 12, fontWeight: 700, color: ui.text, overflow: \"hidden\", textOverflow: \"ellipsis\", whiteSpace: \"nowrap\" }}>・{n.title}</div>",
    "          {n.date && <div style={{ fontSize: 10.5, color: ui.textMuted, marginTop: 2 }}>{n.date}</div>}",
    "        </a>",
    "      ))}",
    "    </div>",
    "  </div>",
    ")}"
  ].join("\n");
  s = s.slice(0, newsStart) + newCard + s.slice(endPos);
}

const navMarker = "<nav style={styles.bottomNav}>";
const navPos = s.indexOf(navMarker);
if (navPos !== -1 && !s.includes("dismissedApiModal")) {
  const modalBlock = [
    "{!dismissedApiModal && !String((state && state.aiConfig && state.aiConfig.userApiKey) || \"\").trim() && (",
    "  <div style={{ position: \"fixed\", inset: 0, zIndex: 9999, background: \"rgba(0,0,0,0.55)\", display: \"flex\", alignItems: \"center\", justifyContent: \"center\", padding: 16 }}>",
    "    <div style={{ width: \"100%\", maxWidth: 380, borderRadius: 14, padding: 16, border: \"1px solid \" + ui.cardBorder, background: ui.cardBg, color: ui.text }}>",
    "      <div style={{ fontSize: 15, fontWeight: 800, color: ui.text, marginBottom: 6 }}>APIキーの初期設定</div>",
    "      <div style={{ fontSize: 12, color: ui.textMuted, marginBottom: 10 }}>APIキーを入力すると保存され、次回から表示されません。</div>",
    "      <input type=\"password\" value={apiKeyDraft} onChange={(e) => setApiKeyDraft(e.target.value)} placeholder=\"APIキーを入力\" style={{ ...styles.input, width: \"100%\", boxSizing: \"border-box\", marginBottom: 10 }} />",
    "      <div style={{ display: \"flex\", gap: 8, justifyContent: \"flex-end\" }}>",
    "        <button type=\"button\" onClick={() => setDismissedApiModal(true)} style={styles.pillBtn(false)}>あとで</button>",
    "        <button type=\"button\" onClick={() => { const k = apiKeyDraft.trim(); if (!k) return; try { if (typeof writeSavedApiKey === \"function\") writeSavedApiKey((state && state.aiConfig && state.aiConfig.provider) || \"gemini\", k); } catch (e) {} setState((prev) => ({ ...prev, aiConfig: { ...(prev.aiConfig || {}), userApiKey: k } })); setDismissedApiModal(true); }} style={styles.primaryGlowBtnSmall}>保存</button>",
    "      </div>",
    "    </div>",
    "  </div>",
    ")}",
    ""
  ].join("\n");
  s = s.slice(0, navPos) + modalBlock + s.slice(navPos);
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("反映完了");
