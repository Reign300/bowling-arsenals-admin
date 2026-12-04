const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

// 1. +5 / -5 ボタンを完全削除（様々な表記に対応）
code = code.replace(/<button[^>]*>\s*(?:\+5|-5|\+5\s*\/\s*-5|-5\s*\/\s*\+5)\s*<\/button>/g, "");

// 2. ボール選択：選んだフレーム以降で「未選択（空）」の行に自動引き継ぎ（すでに別ボール選択済みの行は維持）
const cascadeBallFn = `
  const handleAdjustBallCascade = (rowIdx, selectedBallVal) => {
    updateAdjustDraft((cur) => {
      const nextEntries = { ...(cur.entries || createEmptyGameEntries()) };
      const startRow = nextEntries[ADJUST_ROWS[rowIdx]] || createEmptyRowEntry("");
      nextEntries[ADJUST_ROWS[rowIdx]] = { ...startRow, ballNo: selectedBallVal };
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
      const parsed = Number(targetRow[fieldKey]);
      const baseVal = targetRow[fieldKey] !== "" && !Number.isNaN(parsed) ? parsed : 20;
      const nextVal = Math.min(39, Math.max(1, baseVal + delta));
      return {
        ...cur,
        entries: {
          ...entries,
          [rowKey]: { ...targetRow, [fieldKey]: String(nextVal) },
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
      code = code.slice(0, endIdx + 4) + "\n" + cascadeBallFn + code.slice(endIdx + 4);
    }
  }
}

// 既存のボール選択 onChange を連鎖引き継ぎに差し替え
code = code.replace(
  /onChange=\{\(e\)\s*=>\s*updateAdjustDraft\(\(cur\)\s*=>\s*\(\{\s*\.\.\.cur,\s*entries:\s*\{\s*\.\.\.cur\.entries,\s*\[rowKey\]:\s*\{\s*\.\.\.row,\s*ballNo:\s*e\.target\.value\s*\}\s*\}\s*\}\)\)\}/g,
  "onChange={(e) => handleAdjustBallCascade(rowIdx, e.target.value)}"
);

// 3. 立ち位置・スパット・フックそれぞれに独立した -1 / +1 ボタンを追加
const attachIndependentStep = (src, fieldKey) => {
  if (src.includes(`stepIndependentField(rowKey, "${fieldKey}"`)) return src;
  const valPattern = new RegExp(`(<input[^>]*value=\\{row\\.${fieldKey}[^}]*\\}[^>]*\\/>)`, "g");
  return src.replace(
    valPattern,
    `$1<div style={{display:"flex",gap:3,marginTop:2}}><button type="button" onClick={()=>stepIndependentField(rowKey,"${fieldKey}",-1)} style={{padding:"2px 6px",fontSize:10,fontWeight:700,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",color:"#0f172a",cursor:"pointer"}}>-1</button><button type="button" onClick={()=>stepIndependentField(rowKey,"${fieldKey}",1)} style={{padding:"2px 6px",fontSize:10,fontWeight:700,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",color:"#0f172a",cursor:"pointer"}}>+1</button></div>`
  );
};

code = attachIndependentStep(code, "pos");
code = attachIndependentStep(code, "spat");
code = attachIndependentStep(code, "hook");

// 4. 反応（X と 1〜9）をプルダウンメニュー（<select>）で追加
if (!code.includes("row.reaction || \"\"")) {
  const reactionSelect = `<div style={{display:"flex",alignItems:"center",gap:4,marginTop:4,marginBottom:4}}><span style={{fontSize:10,fontWeight:700,color:"#334155"}}>反応:</span><select value={row.reaction || ""} onChange={(e)=>updateAdjustDraft((cur)=>({...cur,entries:{...(cur.entries||createEmptyGameEntries()),[rowKey]:{...(cur.entries?.[rowKey]||createEmptyRowEntry("")),reaction:e.target.value}}}))} style={{padding:"3px 6px",borderRadius:6,border:"1px solid #cbd5e1",fontSize:11,background:"#ffffff",color:"#0f172a"}}><option value="">-</option><option value="X">X（ストライク）</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option><option value="7">7</option><option value="8">8</option><option value="9">9</option></select></div>`;
  code = code.replace(/(<input[^>]*value=\{row\.note\})/g, `${reactionSelect}$1`);
}

// 5. APIキー：ガイド＆公式リンクの追加 ＋ 入力キーの localStorage 保存・維持
const apiKeyStorageKey = "bowling_app_saved_api_keys_v1";
if (!code.includes(apiKeyStorageKey)) {
  const saveHelper = `
  const persistApiKeyValue = (providerKey, rawVal) => {
    try {
      const existing = JSON.parse(localStorage.getItem("${apiKeyStorageKey}") || "{}");
      const nextMap = { ...existing, [providerKey || "gemini"]: rawVal };
      localStorage.setItem("${apiKeyStorageKey}", JSON.stringify(nextMap));
    } catch (_) {}
    setState((prev) => ({
      ...prev,
      aiConfig: {
        ...(prev.aiConfig || {}),
        userApiKey: rawVal,
        [providerKey === "chatgpt" ? "openaiApiKey" : "geminiApiKey"]: rawVal,
      },
    }));
  };
`;
  const stateAnchor = "const [state, setState] = useState(";
  const sIdx = code.indexOf(stateAnchor);
  if (sIdx !== -1) {
    const lineStart = code.lastIndexOf("\n", sIdx);
    if (lineStart !== -1) {
      code = code.slice(0, lineStart) + "\n" + saveHelper + code.slice(lineStart);
    }
  }
}

if (!code.includes("aistudio.google.com/apikey")) {
  const guideAndLinks = `
    <div style={{marginTop:6,marginBottom:8,padding:8,borderRadius:8,background:"rgba(15,23,42,0.04)",border:"1px solid rgba(148,163,184,0.35)",fontSize:11,lineHeight:1.55}}>
      <div style={{fontWeight:700,marginBottom:4}}>🔑 APIキー取得リンク＆ガイド（入力したキーは端末内に自動保存・維持されます）</div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:6}}>
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style={{padding:"4px 8px",borderRadius:6,border:"1px solid #0284c7",background:"#e0f2fe",color:"#0369a1",fontWeight:700,textDecoration:"none",fontSize:11}}>Gemini APIキー取得ページ ↗</a>
        <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" style={{padding:"4px 8px",borderRadius:6,border:"1px solid #64748b",background:"#f8fafc",color:"#0f172a",fontWeight:700,textDecoration:"none",fontSize:11}}>OpenAI APIキー取得ページ ↗</a>
      </div>
      <div>1. 上の公式リンクを開き、GoogleまたはOpenAIアカウントでログインします。</div>
      <div>2. 「Create API key」または「Create new secret key」から新しいキーを発行してコピーします。</div>
      <div>3. 下の入力欄に貼り付けると端末に保存され、画面を閉じたり再読み込みしたりしても保持されます。</div>
    </div>
  `;

  // 既存の aiConfig 入力欄の近くにガイドと保存維持ハンドラを差し込む
  if (code.includes("aiConfig")) {
    code = code.replace(
      /(value=\{aiCfg\.userApiKey\s*\|\|\s*""\})/g,
      `value={(() => { try { const m = JSON.parse(localStorage.getItem("${apiKeyStorageKey}") || "{}"); return aiCfg.userApiKey || m[aiCfg.provider || "gemini"] || ""; } catch (_) { return aiCfg.userApiKey || ""; } })()}`
    );
    code = code.replace(
      /onChange=\{\(e\)\s*=>\s*setState\(\(prev\)\s*=>\s*\(\{\s*\.\.\.prev,\s*aiConfig:\s*\{\s*\.\.\.\(prev\.aiConfig\s*\|\|\s*\{\}\),\s*userApiKey:\s*e\.target\.value\s*\}\s*\}\)\)\}/g,
      `onChange={(e) => persistApiKeyValue(aiCfg.provider || "gemini", e.target.value)}`
    );
    code = code.replace(
      /(placeholder=\{[^}]*APIキー[^}]*\})/,
      `$1`
    );
    code = code.replace(
      /(<ClearableInput[^>]*aiCfg\.userApiKey[^>]*\/>)/,
      `${guideAndLinks}$1`
    );
    if (!code.includes("aistudio.google.com/apikey")) {
      code = code.replace(/(aiConfig)/, `${guideAndLinks}$1`);
    }
  }
}

fs.writeFileSync(path, code, "utf8");
console.log("更新完了: ボール連鎖 / 独立+-1 / 反応プルダウン / APIキー保存＆ガイド");
