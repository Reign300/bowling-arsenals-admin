const fs = require("fs");
let lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);

function removeBtnAt(approxLine) {
  let start = approxLine - 1;
  while (start >= 0 && !/<button\b/.test(lines[start])) start--;
  let end = approxLine - 1;
  while (end < lines.length && !/<\/button>/.test(lines[end])) end++;
  if (start >= 0 && end < lines.length) {
    lines.splice(start, end - start + 1);
    console.log(`Removed lines ${start + 1}..${end + 1}`);
  }
}

// 後ろの行から順に削除して行番号のズレを防ぐ
[4587, 4216, 3865].forEach(removeBtnAt);

fs.writeFileSync("src/App.jsx", lines.join("\n"), "utf8");
