const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

const targetBlock = `{dayFinances.map((f) => (
                <div key={f.id} style={{ fontSize: 12, marginTop: 4 }}>
                  {f.kind === "expense" ? "💸支出" : "💰収入"}: {f.category} ¥{Number(f.amount).toLocaleString()}
                </div>
              ))}`;

const replacementBlock = `{dayFinances.length > 0 && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", fontSize: 11, fontWeight: 700, marginTop: 4 }}>
                  <span style={{ color: "#e11d48" }}>
                    日計 支出: ¥{dayFinances.filter((x) => x.kind === "expense").reduce((sum, x) => sum + Number(x.amount || 0), 0).toLocaleString()}
                  </span>
                  <span style={{ color: "#0284c7" }}>
                    日計 収入: ¥{dayFinances.filter((x) => x.kind !== "expense").reduce((sum, x) => sum + Number(x.amount || 0), 0).toLocaleString()}
                  </span>
                </div>
              )}
              {dayFinances.map((f) => (
                <div
                  key={f.id}
                  style={{
                    fontSize: 12,
                    marginTop: 4,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                    padding: "4px 6px",
                    borderRadius: 6,
                    background: "rgba(148,163,184,0.08)",
                  }}
                >
                  <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>
                    {f.kind === "expense" ? "💸支出" : "💰収入"}: {f.category} ¥{Number(f.amount).toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        finances: (prev.finances || []).filter((item) => item.id !== f.id),
                      }))
                    }
                    style={{
                      padding: "2px 7px",
                      borderRadius: 6,
                      border: "1px solid #fda4af",
                      background: "#fff1f2",
                      color: "#9f1239",
                      fontSize: 10,
                      fontWeight: 700,
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  >
                    削除
                  </button>
                </div>
              ))}`;

if (s.includes(targetBlock)) {
  s = s.replace(targetBlock, replacementBlock);
}

const monthLine = `{calYear}年{calMonth}月の支出合計: ¥{monthExpenseTotal.toLocaleString()}`;
const monthSummaryReplacement = `{calYear}年{calMonth}月の支出合計: ¥{monthExpenseTotal.toLocaleString()} ／ 収入合計: ¥{(state.finances || []).filter((f) => f.kind !== "expense" && String(f.date || "").startsWith(\`\${calYear}-\${String(calMonth).padStart(2, "0")}\`)).reduce((sum, f) => sum + Number(f.amount || 0), 0).toLocaleString()}`;
if (s.includes(monthLine)) {
  s = s.replace(monthLine, monthSummaryReplacement);
}

fs.writeFileSync("src/App.jsx", s, "utf8");
console.log("金額カレンダー個別削除・合計表示完了");
