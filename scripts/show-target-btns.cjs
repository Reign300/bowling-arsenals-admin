const fs = require("fs");
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

function showBtnAround(targetLine) {
  let start = targetLine - 1;
  while (start > 0 && !/<button\b/.test(lines[start])) start--;
  let end = targetLine - 1;
  while (end < lines.length && !/<\/button>/.test(lines[end])) end++;
  console.log(`--- button around ${targetLine} (${start + 1}..${end + 1}) ---`);
  for (let i = start; i <= end; i++) console.log(`${i + 1}: ${lines[i]}`);
}

[3865, 3916, 4216, 4235, 4287, 4587].forEach(showBtnAround);
