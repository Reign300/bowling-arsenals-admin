const fs = require("fs");
console.log("=== public/balls ===");
console.log(fs.readdirSync("public/balls"));
console.log("=== manifest.json ===");
console.log(fs.readFileSync("public/balls/manifest.json", "utf8"));
const lines = fs.readFileSync("src/App.jsx", "utf8").split(/\r?\n/);
console.log("=== BallAvatar (1535-1570) ===");
console.log(lines.slice(1534, 1570).map((x, i) => (1535 + i) + ": " + x).join("\n"));
