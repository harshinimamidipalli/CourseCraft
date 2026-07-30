const express = require("express");
const router = express.Router();
const { translateBatch } = require("../services/translationService");

router.post("/translate", async (req, res) => {
  try {
    const { texts, targetLanguage } = req.body;
    if (!texts || !Array.isArray(texts) || texts.length === 0) {
      return res.status(400).json({ error: "texts array is required" });
    }
    if (!targetLanguage) {
      return res.status(400).json({ error: "targetLanguage is required" });
    }
    const translations = await translateBatch(texts, targetLanguage);
    res.json({ translations });
  } catch (err) {
    console.error("Translation error:", err);
    res.status(500).json({ error: err.message || "Translation failed" });
  }
});

module.exports = router;
