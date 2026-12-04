const fs = require("fs");
const path = "src/App.jsx";
const lines = fs.readFileSync(path, "utf8").split(/\r?\n/);

let startIdx = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('placeholder="残ピン"')) {
    for (let j = i; j >= Math.max(0, i - 5); j--) {
      if (lines[j].includes("<input")) {
        startIdx = j;
        break;
      }
    }
    break;
  }
}

if (startIdx === -1) {
  console.error("残ピンの <input> が見つかりませんでした");
  process.exit(1);
}

let endIdx = -1;
for (let k = startIdx; k < Math.min(lines.length, startIdx + 15); k++) {
  if (lines[k].includes("/>") || lines[k].includes("</select>")) {
    endIdx = k;
    break;
  }
}

if (endIdx === -1) {
  console.error("残ピン要素の終端が見つかりませんでした");
  process.exit(1);
}

const indent = lines[startIdx].match(/^\s*/)[0];
const replacement = [
  `${indent}<select`,
  `${indent}  value={row.pin || ""}`,
  `${indent}  onChange={(e) =>`,
  `${indent}    updateAdjustDraft((cur) => ({`,
  `${indent}      ...cur,`,
  `${indent}      entries: { ...cur.entries, [rowKey]: { ...row, pin: e.target.value } },`,
  `${indent}    }))`,
  `${indent}  }`,
  `${indent}  style={{ padding: "5px 4px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 11, minWidth: 0, background: "#ffffff", color: "#0f172a" }}`,
  `${indent}>`,
  `${indent}  <option value="">残ピン</option>`,
  `${indent}  <option value="X">ストライク（X）</option>`,
  `${indent}  <option value="1">1</option>`,
  `${indent}  <option value="2">2</option>`,
  `${indent}  <option value="3">3</option>`,
  `${indent}  <option value="4">4</option>`,
  `${indent}  <option value="5">5</option>`,
  `${indent}  <option value="6">6</option>`,
  `${indent}  <option value="7">7</option>`,
  `${indent}  <option value="8">8</option>`,
  `${indent}  <option value="9">9</option>`,
  `${indent}</select>`
];

lines.splice(startIdx, endIdx - startIdx + 1, ...replacement);
fs.writeFileSync(path, lines.join("\n"), "utf8");
console.log("残ピン select 差し替え完了");
