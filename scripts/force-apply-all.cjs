const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

// 既存のニュースブロックとAPIモーダルブロックを一旦きれいに削除
s = s.replace(/\{proNewsItems && proNewsItems\.length > 0 && \([\s\S]*?\n\)\}\r?\n?/g, "");
s = s.replace(/\{!dismissedApiModal &&[\s\S]*?\n\)\}\r?\n?/g, "");

// ニュース枠（幅・テーマ色ui連動・日付は左寄せ下段で右端飛び防止）
const newsBlock = [
  "{proNewsItems && proNewsItems.length > 0 && (",
  "  <div style={{ width: \"calc(100% - 24px)\", maxWidth: 420, margin: \"10px auto 82px\", padding: \"10px 12px\", borderRadius: 12, border: `1px solid ${ui.cardBorder}`, background: ui.cardBg, color: ui.text, boxShadow: \"0 4px 12px rgba(0,0,0,0.12)\", boxSizing: \"border-box\" }}>",
  "    <div style={{ display: \"flex\", justifyContent: \"space-between\", alignItems: \"center\", marginBottom: 6 }}>",
  "      <span style={{ fontSize: 12.5, fontWeight: 800, color: ui.text }}>ボウリングニュース（Pro Bowling Info）</span>",
  "      <a href=\"https://probowling.info/\" target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 11, fontWeight: 700, color: ui.accent, textDecoration: \"none\" }}>サイトへ →</a>",
  "    </div>",
  "    <div style={{ display: \"grid\", gap: 5 }}>",
  "      {proNewsItems.slice(0, 5).map((n, idx) => (",
  "        <a key={idx} href={n.url} target=\"_blank\" rel=\"noopener noreferrer\" style={{ display: \"block\", padding: \"5px 8px\", borderRadius: 8, border: `1px solid ${ui.cardBorder}`, background: \"rgba(128,128,128,0.08)\", color: ui.text, textDecoration: \"none\" }}>",
  "          <div style={{ fontSize: 12, fontWeight: 700, color: ui.text, overflow: \"hidden\", textOverflow: \"ellipsis\", whiteSpace: \"nowrap\" }}>・{n.title}</div>",
  "          {n.date && <div style={{ fontSize: 10, color: ui.textMuted, marginTop: 2 }}>{n.date}</div>}",
  "        </a>",
  "      ))}",
  "    </div>",
  "  </div>",
  ")}",
  ""
].join("\n");

// 起動時APIキー入力ポップアップ（未入力時のみ表示・入力済みなら非表示）
const apiModalBlock = [
  "{!dismissedApiModal && !String((state && state.aiConfig && state.aiConfig.userApiKey) || \"\").trim() && (",
  "  <div style={{ position: \"fixed\", inset: 0, zIndex: 9999, background: \"rgba(0,0,0,0.6)\", display: \"flex\", alignItems: \"center\", justifyContent: \"center\", padding: 16 }}>",
  "    <div style={{ width: \"100%\", maxWidth: 380, borderRadius: 16, padding: 18, background: ui.cardBg, color: ui.text, border: `1px solid ${ui.cardBorder}`, boxShadow: \"0 14px 36px rgba(0,0,0,0.32)\" }}>",
  "      <div style={{ fontSize: 15, fontWeight: 800, color: ui.text, marginBottom: 6 }}>🔑 AI連携（APIキー）の設定</div>",
  "      <div style={{ fontSize: 12, color: ui.textMuted, lineHeight: 1.5, marginBottom: 12 }}>AI読取・レーン分析を使う場合はAPIキーを入力してください。保存後は次回から表示されません。</div>",
  "      <input type=\"password\" value={apiKeyDraft} onChange={(e) => setApiKeyDraft(e.target.value)} placeholder=\"APIキーを入力\" style={{ ...styles.input, width: \"100%\", boxSizing: \"border-box\", marginBottom: 12 }} />",
  "      <div style={{ display: \"flex\", gap: 8, justifyContent: \"flex-end\" }}>",
  "        <button type=\"button\" onClick={() => setDismissedApiModal(true)} style={styles.pillBtn(false)}>あとで</button>",
  "        <button type=\"button\" onClick={() => { const k = apiKeyDraft.trim(); if (!k) return; try { if (typeof writeSavedApiKey === \"function\") writeSavedApiKey((state?.aiConfig?.provider) || \"gemini\", k); } catch (e) {} setState((prev) => ({ ...prev, aiConfig: { ...(prev.aiConfig || {}), userApiKey: k } })); setDismissedApiModal(true); }} style={styles.primaryGlowBtnSmall}>保存</button>",
  "      </div>",
  "    </div>",
  "  </div>",
  ")}",
  ""
].join("\n");

const navIdx = s.indexOf("<nav style={styles.bottomNav}>");
if (navIdx !== -1) {
  s = s.slice(0, navIdx) + newsBlock + apiModalBlock + s.slice(navIdx);
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("直接反映完了");
