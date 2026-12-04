const fs = require("fs");
let lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

if (!lines.join("\n").includes("showApiSetupModal")) {
  const newsStateIdx = lines.findIndex((l) => l.includes("const [proNewsItems, setProNewsItems] = useState([]);"));
  if (newsStateIdx !== -1) {
    lines.splice(
      newsStateIdx + 1,
      0,
      "  const [showApiSetupModal, setShowApiSetupModal] = useState(false);",
      "  const [apiKeyDraft, setApiKeyDraft] = useState(\"\");",
      "  useEffect(() => {",
      "    try {",
      "      const k = (aiConfig && typeof aiConfig.userApiKey === \"string\") ? aiConfig.userApiKey.trim() : \"\";",
      "      if (!k) setShowApiSetupModal(true);",
      "    } catch (e) {}",
      "  }, []);"
    );
  }

  const navIdx = lines.findIndex((l) => l.includes("<nav style={styles.bottomNav}>"));
  if (navIdx !== -1) {
    const modalLines = [
      "{showApiSetupModal && !(aiConfig && aiConfig.userApiKey && aiConfig.userApiKey.trim()) && (",
      "  <div style={{ position: \"fixed\", inset: 0, zIndex: 9999, background: \"rgba(0,0,0,0.68)\", display: \"flex\", alignItems: \"center\", justifyContent: \"center\", padding: 16 }}>",
      "    <div style={{ width: \"100%\", maxWidth: 400, borderRadius: 16, padding: 18, background: \"#0f172a\", color: \"#f8fafc\", border: \"1px solid rgba(148,163,184,0.35)\", boxShadow: \"0 16px 40px rgba(0,0,0,0.45)\" }}>",
      "      <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>🔑 APIキーの初期設定</div>",
      "      <div style={{ fontSize: 12, color: \"#cbd5e1\", lineHeight: 1.5, marginBottom: 12 }}>",
      "        AI読取・レーン分析を使う場合はAPIキーを入力してください。保存すると次回からこの画面は表示されません。",
      "      </div>",
      "      <div style={{ display: \"grid\", gridTemplateColumns: \"1fr 1fr\", gap: 6, marginBottom: 10 }}>",
      "        <button type=\"button\" onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...aiConfig, provider: \"gemini\" } }))} style={styles.pillBtn(aiConfig.provider !== \"chatgpt\")}>Gemini API</button>",
      "        <button type=\"button\" onClick={() => setState((prev) => ({ ...prev, aiConfig: { ...aiConfig, provider: \"chatgpt\" } }))} style={styles.pillBtn(aiConfig.provider === \"chatgpt\")}>OpenAI API</button>",
      "      </div>",
      "      <input",
      "        type=\"password\"",
      "        value={apiKeyDraft}",
      "        onChange={(e) => setApiKeyDraft(e.target.value)}",
      "        placeholder={aiConfig.provider === \"chatgpt\" ? \"sk-... (OpenAI APIキー)\" : \"AIza... (Gemini APIキー)\"}",
      "        style={{ ...styles.input, width: \"100%\", boxSizing: \"border-box\", marginBottom: 12 }}",
      "      />",
      "      <div style={{ display: \"flex\", gap: 8, justifyContent: \"flex-end\" }}>",
      "        <button type=\"button\" onClick={() => setShowApiSetupModal(false)} style={styles.pillBtn(false)}>あとで設定</button>",
      "        <button",
      "          type=\"button\"",
      "          onClick={() => {",
      "            const trimmed = apiKeyDraft.trim();",
      "            if (!trimmed) return;",
      "            try {",
      "              if (typeof writeSavedApiKey === \"function\") writeSavedApiKey(aiConfig.provider || \"gemini\", trimmed);",
      "            } catch (e) {}",
      "            setState((prev) => ({ ...prev, aiConfig: { ...aiConfig, userApiKey: trimmed } }));",
      "            setShowApiSetupModal(false);",
      "          }}",
      "          style={styles.primaryGlowBtnSmall}",
      "        >保存して始める</button>",
      "      </div>",
      "    </div>",
      "  </div>",
      ")}"
    ];
    lines.splice(navIdx, 0, ...modalLines);
  }
}

fs.writeFileSync("src/App.jsx", lines.join("\n"), "utf8");
console.log("APIキーポップアップ追加完了");
