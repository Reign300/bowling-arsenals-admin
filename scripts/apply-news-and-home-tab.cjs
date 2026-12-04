const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

// 1. 既存のニュースブロック（6350行目付近の <a ...>...</a> の外側 div）を幅・視認性調整版に差し替え
const oldNewsStart = "{proNewsItems && proNewsItems.length > 0 && (";
const newsIdx = s.indexOf(oldNewsStart);
if (newsIdx !== -1) {
  let d = 0, i = newsIdx + oldNewsStart.length - 1;
  for (; i < s.length; i++) {
    if (s[i] === "(") d++;
    else if (s[i] === ")") { d--; if (d === 0) break; }
  }
  const cleanNews = [
    "{proNewsItems && proNewsItems.length > 0 && (",
    "  <div style={{ width: \"calc(100% - 32px)\", maxWidth: 440, margin: \"10px auto 84px\", padding: \"10px 12px\", borderRadius: 12, border: \"1px solid rgba(148,163,184,0.35)\", background: \"rgba(15,23,42,0.92)\", color: \"#f8fafc\", boxShadow: \"0 6px 16px rgba(0,0,0,0.28)\", boxSizing: \"border-box\" }}>",
    "    <div style={{ display: \"flex\", justifyContent: \"space-between\", alignItems: \"center\", marginBottom: 6 }}>",
    "      <span style={{ fontSize: 12.5, fontWeight: 800, color: \"#f8fafc\" }}>ボウリングニュース（Pro Bowling Info）</span>",
    "      <a href=\"https://probowling.info/\" target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 11, fontWeight: 700, color: \"#38bdf8\", textDecoration: \"none\" }}>サイトへ</a>",
    "    </div>",
    "    <div style={{ display: \"grid\", gap: 5 }}>",
    "      {proNewsItems.slice(0, 5).map((n, idx) => (",
    "        <a key={idx} href={n.url} target=\"_blank\" rel=\"noopener noreferrer\" style={{ fontSize: 12, lineHeight: 1.35, color: \"#f1f5f9\", textDecoration: \"none\", display: \"flex\", justifyContent: \"space-between\", alignItems: \"center\", gap: 8, padding: \"4px 6px\", borderRadius: 7, background: \"rgba(255,255,255,0.06)\" }}>",
    "          <span style={{ overflow: \"hidden\", textOverflow: \"ellipsis\", whiteSpace: \"nowrap\", fontWeight: 600 }}>・{n.title}</span>",
    "          {n.date && <span style={{ fontSize: 10.5, color: \"#cbd5e1\", flexShrink: 0 }}>{n.date}</span>}",
    "        </a>",
    "      ))}",
    "    </div>",
    "  </div>",
    ")}"
  ].join("\n");
  s = s.slice(0, newsIdx) + cleanNews + s.slice(i + 1);
}

// 2. ホームタブ（t.id === "home"）に目立つ枠デザインを追加（既存の style={{ ... }} 末尾に安全追記）
const tabLine = "const active = state.activeTab === t.id;";
if (s.includes(tabLine) && !s.includes("isHomeTab")) {
  s = s.replace(
    tabLine,
    `${tabLine}\n            const isHomeTab = t.id === "home" || t.label === "ホーム";`
  );
  const btnAnchor = "onClick={() => setTab(t.id)}";
  const btnIdx = s.indexOf(btnAnchor);
  if (btnIdx !== -1) {
    const styleStart = s.indexOf("style={{", btnIdx);
    if (styleStart !== -1) {
      let depth = 0, j = styleStart + 6;
      for (; j < s.length; j++) {
        if (s[j] === "{") depth++;
        else if (s[j] === "}") {
          depth--;
          if (depth === 0) break;
        }
      }
      const homeStyleAddon = `,
                ...(isHomeTab ? {
                  transform: "translateY(-4px) scale(1.06)",
                  border: "2px solid #38bdf8",
                  borderRadius: 14,
                  background: active ? "linear-gradient(135deg, #0284c7, #2563eb)" : "rgba(56,189,248,0.2)",
                  color: "#ffffff",
                  boxShadow: "0 4px 14px rgba(56,189,248,0.45)",
                  fontWeight: 900,
                  padding: "5px 9px",
                  zIndex: 2
                } : {})`;
      s = s.slice(0, j) + homeStyleAddon + s.slice(j);
    }
  }
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("ニュース・ホームタブ更新完了");
