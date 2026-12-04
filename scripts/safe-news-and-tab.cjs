const fs = require("fs");
let lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

// ニュースブロックの開始行と終了行（)})）を特定して丸ごと差し替え
const startIdx = lines.findIndex((l) => l.includes("{proNewsItems && proNewsItems.length > 0 && ("));
if (startIdx !== -1) {
  let endIdx = startIdx;
  for (let i = startIdx; i < lines.length; i++) {
    if (lines[i].trim() === ")}") {
      endIdx = i;
      break;
    }
  }
  const newNewsLines = [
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
  ];
  lines.splice(startIdx, endIdx - startIdx + 1, ...newNewsLines);
}

// ホームタブ強調（TABS.map 内の return (<button ... > ... </button>) 末尾に安全追加）
const navStart = lines.findIndex((l) => l.includes("<nav style={styles.bottomNav}>"));
if (navStart !== -1 && !lines.join("\n").includes("isHomeTab")) {
  for (let i = navStart; i < Math.min(lines.length, navStart + 45); i++) {
    if (lines[i].includes("const active = state.activeTab === t.id;")) {
      lines[i] = lines[i] + "\n            const isHomeTab = t.id === \"home\" || t.label === \"ホーム\";";
    }
    if (lines[i].trim() === "</button>") {
      lines[i] = [
        "              {isHomeTab && (",
        "                <span style={{ position: \"absolute\", inset: -3, borderRadius: 14, border: \"2px solid #38bdf8\", boxShadow: \"0 0 12px rgba(56,189,248,0.55)\", pointerEvents: \"none\" }} />",
        "              )}",
        "            </button>"
      ].join("\n");
      break;
    }
  }
}

fs.writeFileSync("src/App.jsx", lines.join("\n"), "utf8");
console.log("安全反映完了");
