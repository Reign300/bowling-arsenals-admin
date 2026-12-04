cd "C:\Users\tdwmu\Desktop\個人用\bowling-app"
Get-Clipboard -Raw | Set-Content -Path "src\App.jsx" -Encoding UTF8
npm.cmd run build
git add .
git commit -m "Fix App.jsx syntax and complete build"
git push
