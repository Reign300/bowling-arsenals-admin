git checkout c7552e8 -- src/App.jsx
$path = (Resolve-Path "src/App.jsx").Path
$code = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

$oldBall = 'onChange={(e) => updateAdjustDraft((cur) => ({ ...cur, entries: { ...cur.entries, [rowKey]: { ...row, ballNo: e.target.value } } }))}'
$newBall = 'onChange={(e) => handleAdjustBallSelect(rowIdx, e.target.value)}'
if ($code.Contains($oldBall)) { $code = $code.Replace($oldBall, $newBall) }

$code = $code -replace '<button[^>]*>\s*[+-]5\s*</button>', ''

if ($code -notmatch 'adjustSingleFieldByOne\(rowIdx, "pos"') {
  $code = $code.Replace('placeholder="立ち"', 'placeholder="立ち" /><div style={{display:"flex",gap:2,marginTop:2}}><button type="button" onClick={()=>adjustSingleFieldByOne(rowIdx,"pos",-1)} style={{padding:"2px 5px",fontSize:10,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",cursor:"pointer"}}>-1</button><button type="button" onClick={()=>adjustSingleFieldByOne(rowIdx,"pos",1)} style={{padding:"2px 5px",fontSize:10,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",cursor:"pointer"}}>+1</button></div')
  $code = $code.Replace('placeholder="スパ"', 'placeholder="スパ" /><div style={{display:"flex",gap:2,marginTop:2}}><button type="button" onClick={()=>adjustSingleFieldByOne(rowIdx,"spat",-1)} style={{padding:"2px 5px",fontSize:10,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",cursor:"pointer"}}>-1</button><button type="button" onClick={()=>adjustSingleFieldByOne(rowIdx,"spat",1)} style={{padding:"2px 5px",fontSize:10,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",cursor:"pointer"}}>+1</button></div')
  $code = $code.Replace('placeholder="フック"', 'placeholder="フック" /><div style={{display:"flex",gap:2,marginTop:2}}><button type="button" onClick={()=>adjustSingleFieldByOne(rowIdx,"hook",-1)} style={{padding:"2px 5px",fontSize:10,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",cursor:"pointer"}}>-1</button><button type="button" onClick={()=>adjustSingleFieldByOne(rowIdx,"hook",1)} style={{padding:"2px 5px",fontSize:10,borderRadius:4,border:"1px solid #94a3b8",background:"#f1f5f9",cursor:"pointer"}}>+1</button></div')
}

if ($code -notmatch 'handleAdjustReactionSelect') {
  $rx = 'value={row.note} /><div style={{display:"flex",gap:3,flexWrap:"wrap",marginTop:4}}>{REACTION_OPTIONS.map((opt)=>{const sel=row.reaction===opt;const isX=opt==="X";return(<button key={opt} type="button" onClick={()=>handleAdjustReactionSelect(rowKey,opt)} style={{padding:"2px 6px",borderRadius:5,border:sel?"1.5px solid #0284c7":"1px solid #cbd5e1",background:sel?(isX?"#fee2e2":"#e0f2fe"):"#f8fafc",color:sel?(isX?"#b91c1c":"#0369a1"):"#0f172a",fontSize:10,fontWeight:800,cursor:"pointer"}}>{isX?"⚡X":opt}</button>);})}</div'
  $code = $code.Replace('value={row.note}', $rx)
}

if ($code -notmatch 'aistudio\.google\.com/apikey') {
  $keyTarget = '🔑 AI解析用APIキー設定（各自取得したキーを端末内に保存）'
  $keyReplace = '🔑 AI解析用APIキー設定＆取得ガイド</div><div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:6}}><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style={{padding:"3px 8px",borderRadius:999,border:"1px solid #38bdf8",fontSize:10,fontWeight:700,textDecoration:"none",color:"#38bdf8"}}>Gemini APIキー取得 ↗</a><a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" style={{padding:"3px 8px",borderRadius:999,border:"1px solid #94a3b8",fontSize:10,fontWeight:700,textDecoration:"none",color:"#cbd5e1"}}>OpenAI APIキー取得 ↗</a></div><div style={{fontSize:11,lineHeight:1.5,marginBottom:6,padding:8,borderRadius:8,border:"1px solid rgba(148,163,184,0.3)"}}><strong>📘 APIキー取得ガイド:</strong><br/>1. 上の「Gemini APIキー取得 ↗」または「OpenAI APIキー取得 ↗」を開く<br/>2. ログインして「Create API key」を押し、発行されたキーをコピー<br/>3. 下の欄に貼り付けると端末内に自動保存されます'
  if ($code.Contains($keyTarget)) { $code = $code.Replace($keyTarget, $keyReplace) }
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($path, $code, $utf8NoBom)
Write-Host "[5]〜[8] 完了" -ForegroundColor Green
