const path = require("path");
const fs = require("fs");
let currentDir = __dirname;
let envPath = null;
while (currentDir) {
  const checkPath = path.join(currentDir, ".env");
  if (fs.existsSync(checkPath)) {
    envPath = checkPath;
    break;
  }
  const parentDir = path.dirname(currentDir);
  if (parentDir === currentDir) break;
  currentDir = parentDir;
}
if (envPath) {
  require("dotenv").config({ path: envPath });
} else {
  require("dotenv").config();
}
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const LANGUAGE_MAP = {
  spanish: { name: "Spanish", code: "es" },
  french: { name: "French", code: "fr" },
  german: { name: "German", code: "de" },
  arabic: { name: "Arabic", code: "ar" },
  hindi: { name: "Hindi", code: "hi" },
};

async function translateBatch(texts, targetLang) {
  if (!texts || texts.length === 0) return [];
  if (targetLang === "english") return texts;

  const langInfo = LANGUAGE_MAP[targetLang];
  if (!langInfo) throw new Error(`Unsupported language: ${targetLang}`);

  const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

  const batchSize = 30;
  const allTranslations = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const prompt = `Translate the following JSON array of English text strings to ${langInfo.name} (${langInfo.code}). Return ONLY a valid JSON array of translated strings in the same order. Do not add any explanation or formatting.

Input:
${JSON.stringify(batch)}

Output:`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    let translated;
    try {
      const cleaned = response.replace(/```(json)?/g, "").trim();
      translated = JSON.parse(cleaned);
    } catch {
      console.warn("Failed to parse translation response, falling back to original text");
      translated = [...batch];
    }

    allTranslations.push(...translated);
  }

  return allTranslations;
}

module.exports = { translateBatch, LANGUAGE_MAP };
