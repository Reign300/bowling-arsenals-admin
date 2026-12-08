const fs = require("fs");
let s = fs.readFileSync("src/App.jsx", "utf8");

const targetFn = "const toggleBgPlay = async () => {";
const idx = s.indexOf(targetFn);
if (idx !== -1) {
  const endMarker = "  };";
  const fnEnd = s.indexOf(endMarker, idx);
  if (fnEnd !== -1) {
    const mobileSafeToggle = `const toggleBgPlay = async () => {
    try {
      const el = bgmAudioRef.current;
      if (!el || !bundledBgUrl) return;
      if (bgmPlaying) {
        el.pause();
        setBgPlaying(false);
        return;
      }
      if (el.src !== bundledBgUrl) {
        el.src = bundledBgUrl;
      }
      el.loop = Boolean(bgmStateRef.current.loop);
      el.muted = Boolean(bgmStateRef.current.muted);
      el.volume = bgmStateRef.current.muted ? 0 : Math.max(0, Math.min(1, Number(bgmStateRef.current.volume ?? 0.4)));
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx && audioCtxRef.current && audioCtxRef.current.state === "suspended") {
          await audioCtxRef.current.resume();
        }
      } catch (e) {}
      await el.play();
      setBgPlaying(true);
    } catch (e) {
      setBgPlaying(false);
    }
  };`;
    s = s.slice(0, idx) + mobileSafeToggle + s.slice(fnEnd + endMarker.length);
    fs.writeFileSync("src/App.jsx", s, "utf8");
    console.log("スマホBGM再生強化完了");
  }
}
