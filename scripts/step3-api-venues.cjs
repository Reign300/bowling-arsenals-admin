const fs = require("fs");
const path = "src/App.jsx";
let code = fs.readFileSync(path, "utf8");

// 1. APIキー保存維持（localStorage）
const apiStorageKey = "bowling_app_api_keys_v2";
const apiHelper = `
const readSavedApiKey = (provider) => {
  try {
    const keyName = provider === "chatgpt" ? "chatgpt" : "gemini";
    const map = JSON.parse(localStorage.getItem("${apiStorageKey}") || "{}");
    return typeof map[keyName] === "string" ? map[keyName] : "";
  } catch (_) {
    return "";
  }
};

const writeSavedApiKey = (provider, val) => {
  try {
    const keyName = provider === "chatgpt" ? "chatgpt" : "gemini";
    const map = JSON.parse(localStorage.getItem("${apiStorageKey}") || "{}");
    if (typeof val === "string" && val.trim() !== "") {
      map[keyName] = val;
    } else {
      delete map[keyName];
    }
    localStorage.setItem("${apiStorageKey}", JSON.stringify(map));
  } catch (_) {}
};
`;

if (!code.includes("readSavedApiKey")) {
  code = code.replace(/function mergeVenuesWithDefaults\(/, () => `${apiHelper}\nfunction mergeVenuesWithDefaults(`);
}

code = code.replace(
  /userApiKey:\s*parsed\.aiConfig\?\.userApiKey\s*\|\|\s*""/g,
  () => {
    const p = "parsed.aiConfig?.provider === \"chatgpt\" ? \"chatgpt\" : \"gemini\"";
    return `userApiKey: parsed.aiConfig?.userApiKey || readSavedApiKey(${p})`;
  }
);

code = code.replace(
  /userApiKey:\s*idbState\.aiConfig\?\.userApiKey\s*\|\|\s*""/g,
  () => {
    const p = "idbState.aiConfig?.provider === \"chatgpt\" ? \"chatgpt\" : \"gemini\"";
    return `userApiKey: idbState.aiConfig?.userApiKey || readSavedApiKey(${p})`;
  }
);

code = code.replace(
  /(userApiKey:\s*e\.target\.value)/g,
  () => `userApiKey: (() => { writeSavedApiKey(typeof aiCfg !== "undefined" ? aiCfg?.provider : "gemini", e.target.value); return e.target.value; })()`
);

// 2. 削除したボウリング場（venues）が再読み込みで復活しないよう保持・除外
const deletedVenuesKey = "bowling_app_deleted_venues_v1";
const venueHelper = `
const filterDeletedVenues = (list) => {
  if (!Array.isArray(list)) return [];
  try {
    const delSet = new Set(JSON.parse(localStorage.getItem("${deletedVenuesKey}") || "[]"));
    return list.filter((v) => {
      const idStr = String(v?.id ?? "").trim();
      const nameStr = String(v?.name ?? v ?? "").trim();
      if (idStr && delSet.has("id:" + idStr)) return false;
      if (nameStr && delSet.has("name:" + nameStr)) return false;
      return true;
    });
  } catch (_) {
    return list;
  }
};

const markVenueDeleted = (venueOrId) => {
  try {
    const delSet = new Set(JSON.parse(localStorage.getItem("${deletedVenuesKey}") || "[]"));
    if (venueOrId && typeof venueOrId === "object") {
      if (venueOrId.id) delSet.add("id:" + String(venueOrId.id).trim());
      if (venueOrId.name) delSet.add("name:" + String(venueOrId.name).trim());
    } else if (venueOrId != null) {
      const s = String(venueOrId).trim();
      if (s) {
        delSet.add("id:" + s);
        delSet.add("name:" + s);
      }
    }
    localStorage.setItem("${deletedVenuesKey}", JSON.stringify(Array.from(delSet)));
  } catch (_) {}
};
`;

if (!code.includes("filterDeletedVenues")) {
  code = code.replace(/function mergeVenuesWithDefaults\(/, () => `${venueHelper}\nfunction mergeVenuesWithDefaults(`);
}

code = code.replace(
  /const mergedVenues = mergeVenuesWithDefaults\(([^;]+)\);/g,
  (_, arg) => `const mergedVenues = filterDeletedVenues(mergeVenuesWithDefaults(${arg}));`
);

code = code.replace(
  /(venues:\s*\(prev\.venues\s*\|\|\s*\[\]\)\.filter\(([^)]+)\))/g,
  (_, full, pred) => {
    const m = pred.match(/([a-zA-Z0-9_]+)\s*=>/);
    const vName = m ? m[1] : "v";
    return `venues: (prev.venues || []).filter((${vName}) => { const keep = (${pred}); if (!keep) markVenueDeleted(${vName}); return keep; })`;
  }
);

fs.writeFileSync(path, code, "utf8");
console.log("Step 3 完了");
