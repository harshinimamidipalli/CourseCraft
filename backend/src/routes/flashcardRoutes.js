const express = require("express");
const router = express.Router();
const { supabase } = require("../config/supabaseClient");
const { generateFlashcards } = require("../services/flashcardService");

router.post("/flashcards/generate", async (req, res) => {
  try {
    const { contentId, concept, videoId, forceNew } = req.body;

    if (!contentId || !concept) {
      return res.status(400).json({ error: "Missing contentId or concept" });
    }

    const { data: contentData } = await supabase
      .from("course_content")
      .select("flashcards, notes")
      .eq("id", contentId)
      .single();

    if (!forceNew && contentData?.flashcards && contentData.flashcards !== "[]" && contentData.flashcards !== "null") {
      console.log("Returning existing flashcards for contentId:", contentId);
      return res.json({
        flashcards: typeof contentData.flashcards === "string"
          ? JSON.parse(contentData.flashcards)
          : contentData.flashcards
      });
    }

    const notes = contentData?.notes;
    const flashcards = await generateFlashcards(concept, notes, videoId);

    if (!forceNew) {
      const { error: updateError } = await supabase
        .from("course_content")
        .update({ flashcards: JSON.stringify(flashcards) })
        .eq("id", contentId);

      if (updateError) {
        console.error("Error saving flashcards to DB:", updateError);
      }
    }

    res.json({ flashcards });

  } catch (err) {
    console.error("Flashcard generation error:", err);
    res.status(500).json({ error: "Failed to generate flashcards" });
  }
});

module.exports = router;
