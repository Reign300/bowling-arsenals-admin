const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

// 1. +5 / -5 ボタンを削除
code = code.replace(/<button[^>]*>\s*(?:\+5|-5|\+5\s*\/\s*-5|-5\s*\/\s*\+5)\s*<\/button>/g, "");

// 2. ボール連鎖引き継ぎと、立ち/スパット/フックそれぞれ独立の +1 / -1 関数を追加
const helpersCode = `
  const handleAdjustBallCascade = (rowIdx, selectedBallVal) => {
    updateAdjustDraft((cur) => {
      const nextEntries = { ...(cur.entries || createEmptyGameEntries()) };
      const currentKey = ADJUST_ROWS[rowIdx];
      const currentRow = nextEntries[currentKey] || createEmptyRowEntry("");
      nextEntries[currentKey] = { ...currentRow, ballNo: selectedBallVal };
      for (let i = rowIdx + 1; i < ADJUST_ROWS.length; i++) {
        const rk = ADJUST_ROWS[i];
        const targetRow = nextEntries[rk] || createEmptyRowEntry("");
        if (!targetRow.ballNo) {
          nextEntries[rk] = { ...targetRow, ballNo: selectedBallVal };
        }
      }
      return { ...cur, entries: nextEntries };
    });
  };

  const stepIndependentField = (rowKey, fieldKey, delta) => {
    updateAdjustDraft((cur) => {
      const entries = cur.entries || createEmptyGameEntries();
      const targetRow = entries[rowKey] || createEmptyRowEntry("");
      const num = Number(targetRow[fieldKey]);
      const base = targetRow[fieldKey] !== "" && !Number.isNaN(num) ? num : 20;
      const next = Math.min(39, Math.max(1, base + delta));
      return {
        ...cur,
        entries: {
          ...entries,
          [rowKey]: { ...targetRow, [fieldKey]: String(next) },
        },
      };
    });
  };
`;

if (!code.includes("handleAdjustBallCascade")) {
  const anchor = "const updateAdjustDraft = (updater) => {";
  const idx = code.indexOf(anchor);
  if (idx !== -1) {
    const endIdx = code.indexOf("\n  };", idx);
    if (endIdx !== -1) {
      code = code.slice(0, endIdx + 4) + "\n" + helpersCode + code.slice(endIdx + 4);
    }
  }
}

code = code.replace(
  /onChange=\{\(e\)\s*=>\s*updateAdjustDraft\(\(cur\)\s*=>\s*\(\{\s*\.\.\.cur,\s*entries:\s*\{\s*\.\.\.cur\.entries,\s*\[rowKey\]:\s*\{\s*\.\.\.row,\s*ballNo:\s*e\.target\.value\s*\}\s*\}\s*\}\)\)\}/g,
  "onChange={(e) => handleAdjustBallCascade(rowIdx, e.target.value)}"
);

// 3. 立ち位置(pos)・スパット(spat)・フック(hook) それぞれ独立した -1 / +1 ボタンを追加
const addIndependentButtons = (src, fieldKey) => {
  if (src.includes(`stepIndependentField(rowKey, "${fieldKey}"`)) return src;
  return src.replace(
    new RegExp(`(<input[^>]*value=\\{row\\.${fieldKey}[^}]*\\}[^>]*\\/>)`, "g"),
    `$1<div style={{display:"flex",gap:3,marginTop:2}}><button type="button" onClick={()=>stepIndependentField(rowKey,"${fieldKey}",-1)} style={{padding:"2px 6px",fontSize:10,fontWeight:700,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",color:"#0f172a",cursor:"pointer"}}>-1</button><button type="button" onClick={()=>stepIndependentField(rowKey,"${fieldKey}",1)} style={{padding:"2px 6px",fontSize:10,fontWeight:700,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",color:"#0f172a",cursor:"pointer"}}>+1</button></div>`
  );
};

code = addIndependentButtons(code, "pos");
code = addIndependentButtons(code, "spat");
code = addIndependentButtons(code, "hook");

// 4. 反応（X と 1〜9）をプルダウンメニュー（<select>）で追加
if (!code.includes('value="X">X（ストライク）</option>')) {
  const reactionSelect = `<div style={{display:"flex",alignItems:"center",gap:4,marginTop:4,marginBottom:4}}><span style={{fontSize:10,fontWeight:700,color:"#334155"}}>反応:</span><select value={row.reaction || ""} onChange={(e)=>updateAdjustDraft((cur)=>({...cur,entries:{...(cur.entries||createEmptyGameEntries()),[rowKey]:{...(cur.entries?.[rowKey]||createEmptyRowEntry("")),reaction:e.target.value}}}))} style={{padding:"3px 6px",borderRadius:6,border:"1px solid #cbd5e1",fontSize:11,background:"#ffffff",color:"#0f172a"}}><option value="">-</option><option value="X">X（ストライク）</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option><option value="7">7</option><option value="8">8</option><option value="9">9</option></select></div>`;
  code = code.replace(/(<input[^>]*value=\{row\.note\})/g, `${reactionSelect}$1`);
}

// 5. APIキー：ガイド＆公式リンクの追加 ＋ localStorage 保存・維持
const apiStorageKey = "bowling_app_api_keys_persisted_v1";
const keyGuideHtml = `<div style={{marginTop:6,marginBottom:8,padding:8,borderRadius:8,background:"rgba(15,23,42,0.04)",border:"1px solid rgba(148,163,184,0.35)",fontSize:11,lineHeight:1.55}}><div style={{fontWeight:700,marginBottom:4}}>🔑 APIキー取得ガイド＆公式リンク（端末内に保存・維持されます）</div><div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:6}}><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style={{padding:"4px 8px",borderRadius:6,border:"1px solid #0284c7",background:"#e0f2fe",color:"#0369a1",fontWeight:700,textDecoration:"none",fontSize:11}}>Gemini APIキー取得ページ ↗</a><a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" style={{padding:"4px 8px",borderRadius:6,border:"1px solid #64748b",background:"#f8fafc",color:"#0f172a",fontWeight:700,textDecoration:"none",fontSize:11}}>OpenAI APIキー取得ページ ↗</a></div><div>1. 上の公式リンクを開き、アカウントでログインします。</div><div>2. 「Create API key」または「Create new secret key」を押してキーを発行・コピーします。</div><div>3. 入力欄に貼り付けると端末に保存され、再読み込みや画面移動後も維持されます。</div></div>`;

if (!code.includes("aistudio.google.com/apikey")) {
  code = code.replace(/(<ClearableInput[^>]*userApiKey[^>]*\/>)/g, `${keyGuideHtml}$1`);
  if (!code.includes("aistudio.google.com/apikey")) {
    code = code.replace(/(value=\{aiCfg\.userApiKey\s*\|\|\s*""\})/g, `${keyGuideHtml}$1`);
  }
}

code = code.replace(
  /value=\{aiCfg\.userApiKey\s*\|\|\s*""\}/g,
  `value={(() => { try { const saved = JSON.parse(localStorage.getItem("${apiStorageKey}") || "{}"); return aiCfg.userApiKey || saved[aiCfg.provider || "gemini"] || ""; } catch (_) { return aiCfg.userApiKey || ""; } })()}`
);

code = code.replace(
  /onChange=\{\(e\)\s*=>\s*setState\(\(prev\)\s*=>\s*\(\{\s*\.\.\.prev,\s*aiConfig:\s*\{\s*\.\.\.\(prev\.aiConfig\s*\|\|\s*\{\}\),\s*userApiKey:\s*e\.target\.value\s*\}\s*\}\)\)\}/g,
  `onChange={(e) => { const v = e.target.value; try { const p = aiCfg.provider || "gemini"; const curMap = JSON.parse(localStorage.getItem("${apiStorageKey}") || "{}"); curMap[p] = v; localStorage.setItem("${apiStorageKey}", JSON.stringify(curMap)); } catch (_) {} setState((prev) => ({ ...prev, aiConfig: { ...(prev.aiConfig || {}), userApiKey: v } })); }}`
);

// 6. 削除したボウリング場が更新で復活しないよう localStorage に削除済みリストを保持・除外
const deletedCentersStorageKey = "bowling_app_deleted_centers_v1";
if (!code.includes(deletedCentersStorageKey)) {
  const persistDeleteFn = `
  const recordDeletedCenter = (val) => {
    if (!val) return;
    try {
      const prev = JSON.parse(localStorage.getItem("${deletedCentersStorageKey}") || "[]");
      const next = Array.from(new Set([...prev, String(val)]));
      localStorage.setItem("${deletedCentersStorageKey}", JSON.stringify(next));
    } catch (_) {}
  };
`;
  const stateAnchor = "const [state, setState] = useState(";
  const sIdx = code.indexOf(stateAnchor);
  if (sIdx !== -1) {
    const lineStart = code.lastIndexOf("\n", sIdx);
    if (lineStart !== -1) {
      code = code.slice(0, lineStart) + "\n" + persistDeleteFn + code.slice(lineStart);
    }
  }

  code = code.replace(
    /(centers\s*\|\|\s*\[\])/g,
    `(() => { let delSet = new Set(); try { delSet = new Set(JSON.parse(localStorage.getItem("${deletedCentersStorageKey}") || "[]")); } catch (_) {} return (centers || []).filter((c) => !delSet.has(String(c?.id ?? "")) && !delSet.has(String(c?.name ?? c ?? ""))); })()`
  );
}

fs.writeFileSync(path, code, "utf8");
console.log("安全更新完了");
