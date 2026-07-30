const fs = require("fs");
const path = require("path");
const https = require("https");

const TRANSLATIONS_PATH = path.join(__dirname, "../../frontend/src/utils/translations.js");

const langMap = { spanish: "es", french: "fr", german: "de", arabic: "ar" };

function translateMyMemory(text, tl) {
  return new Promise((resolve, reject) => {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${tl}`;
    https.get(url, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        try {
          const j = JSON.parse(data);
          resolve(j.responseData.translatedText || text);
        } catch {
          resolve(text);
        }
      });
    }).on("error", reject);
  });
}

async function translateLang(lang) {
  const tl = langMap[lang];
  if (!tl) throw new Error(`Unknown language: ${lang}`);

  let content = fs.readFileSync(TRANSLATIONS_PATH, "utf-8");

  if (content.includes(`languages.${lang} =`)) {
    console.log(`${lang} already exists, skipping`);
    return;
  }

  const match = content.match(/const en = \{([\s\S]*?)\};/);
  if (!match) throw new Error("Could not find en object");

  const enObj = eval(`({${match[1]}})`);
  const keys = Object.keys(enObj);
  const values = Object.values(enObj).map((v) => String(v));

  console.log(`Translating to ${lang} (${keys.length} keys)...`);
  const langObj = {};

  for (let i = 0; i < keys.length; i++) {
    const text = values[i];
    if (!text || text.length <= 1) {
      langObj[keys[i]] = text;
      continue;
    }
    try {
      const translated = await translateMyMemory(text, tl);
      langObj[keys[i]] = translated;
    } catch {
      langObj[keys[i]] = text;
    }
    if ((i + 1) % 20 === 0) process.stdout.write(`${i + 1}/${keys.length} `);
    await new Promise((r) => setTimeout(r, 250));
  }

  const langStr = JSON.stringify(langObj, null, 2);
  const insertPoint = content.lastIndexOf("export const translations");
  content =
    content.slice(0, insertPoint) +
    `\nlanguages.${lang} = ${langStr};\n` +
    content.slice(insertPoint);

  fs.writeFileSync(TRANSLATIONS_PATH, content);
  console.log(`\n✅ ${lang} done`);
}

const target = process.argv[2];
if (target) {
  translateLang(target).catch(console.error);
} else {
  (async () => {
    for (const lang of ["french", "german", "arabic"]) {
      await translateLang(lang);
    }
    console.log("All done!");
  })().catch(console.error);
}
