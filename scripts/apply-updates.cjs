const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

// 5. アジャスト画面のボール選択を「次投球へ引き継ぎ」に変更（元の複数行/単一行どちらにも対応）
code = code.replace(
  /onChange=\{\(e\)\s*=>\s*updateAdjustDraft\(\(cur\)\s*=>\s*\(\{\s*\.\.\.cur,\s*entries:\s*\{\s*\.\.\.cur\.entries,\s*\[rowKey\]:\s*\{\s*\.\.\.row,\s*ballNo:\s*e\.target\.value\s*\}\s*\}\s*\}\)\)\}/g,
  "onChange={(e) => handleAdjustBallSelect(rowIdx, e.target.value)}"
);

// 6. 既存の +5/-5 を消し、立ち・スパット・フックの入力欄の直後に -1/+1 ボタンを挿入
code = code.replace(/<button[^>]*>\s*[+-]5\s*<\/button>/g, "");

const addStepButtons = (src, placeholderText, fieldKey) => {
  const regex = new RegExp(`(<input[^>]*placeholder="${placeholderText}"[^>]*\\/>)`, "g");
  return src.replace(regex, `$1<div style={{display:"flex",gap:2,marginTop:2}}><button type="button" onClick={()=>adjustSingleFieldByOne(rowIdx,"${fieldKey}",-1)} style={{padding:"2px 5px",fontSize:10,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",cursor:"pointer"}}>-1</button><button type="button" onClick={()=>adjustSingleFieldByOne(rowIdx,"${fieldKey}",1)} style={{padding:"2px 5px",fontSize:10,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",cursor:"pointer"}}>+1</button></div>`);
};

if (!code.includes('adjustSingleFieldByOne(rowIdx,"pos"')) {
  code = addStepButtons(code, "立ち", "pos");
  code = addStepButtons(code, "スパ", "spat");
  code = addStepButtons(code, "フック", "hook");
}

// 7. フレームメモ欄（value={row.note}）の直前に反応ボタン（⚡X と 1〜9）を挿入
if (!code.includes("handleAdjustReactionSelect(rowKey,opt)")) {
  const reactionBar = `<div style={{display:"flex",gap:3,flexWrap:"wrap",marginTop:4,marginBottom:4}}>{REACTION_OPTIONS.map((opt)=>{const sel=row.reaction===opt;const isX=opt==="X";return(<button key={opt} type="button" onClick={()=>handleAdjustReactionSelect(rowKey,opt)} style={{padding:"2px 6px",borderRadius:5,border:sel?"1.5px solid #0284c7":"1px solid #cbd5e1",background:sel?(isX?"#fee2e2":"#e0f2fe"):"#f8fafc",color:sel?(isX?"#b91c1c":"#0369a1"):"#0f172a",fontSize:10,fontWeight:800,cursor:"pointer"}}>{isX?"⚡X":opt}</button>);})}</div>`;
  code = code.replace(/(<input[^>]*value=\{row\.note\})/g, `${reactionBar}$1`);
}

// 8. 設定モーダルのAPIキー欄に公式取得ページへのリンク＆取得ガイドを追加
if (!code.includes("aistudio.google.com/apikey")) {
  const keyTarget = "🔑 AI解析用APIキー設定（各自取得したキーを端末内に保存）";
  const keyReplace = `🔑 AI解析用APIキー設定＆取得ガイド</div><div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:6}}><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style={{padding:"3px 8px",borderRadius:999,border:"1px solid #38bdf8",fontSize:10,fontWeight:700,textDecoration:"none",color:"#38bdf8"}}>Gemini APIキー取得 ↗</a><a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" style={{padding:"3px 8px",borderRadius:999,border:"1px solid #94a3b8",fontSize:10,fontWeight:700,textDecoration:"none",color:"#cbd5e1"}}>OpenAI APIキー取得 ↗</a></div><div style={{fontSize:11,lineHeight:1.5,marginBottom:6,padding:8,borderRadius:8,border:"1px solid rgba(148,163,184,0.3)"}}><strong>📘 APIキー取得ガイド:</strong><br/>1. 上の「Gemini APIキー取得 ↗」または「OpenAI APIキー取得 ↗」を開く<br/>2. ログインして「Create API key」を押し、発行されたキーをコピー<br/>3. 下の欄に貼り付けると端末内に自動保存されます`;
  if (code.includes(keyTarget)) {
    code = code.replace(keyTarget, keyReplace);
  }
}

fs.writeFileSync(path, code, "utf8");
console.log("Nodeパッチ完了");
