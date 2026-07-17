const express = require("express");
const router = express.Router();
const { supabase } = require("../config/supabaseClient");
const { generateQuiz } = require("../services/quizService");

/**
 * ✅ GENERATE QUIZ
 * POST /api/quiz/generate
 */
router.post("/quiz/generate", async (req, res) => {
  try {
    const { contentId, concept, duration_sec, forceNew } = req.body;

    if (!contentId || !concept) {
      return res.status(400).json({ error: "Missing contentId or concept" });
    }

    // Check if quiz already exists for this content
    const { data: contentData } = await supabase
      .from("course_content")
      .select("quiz, video_id, notes")
      .eq("id", contentId)
      .single();

    if (!forceNew && contentData?.quiz && contentData.quiz !== "[]" && contentData.quiz !== "null") {
      console.log("ℹ️ Returning existing quiz for contentId:", contentId);
      return res.json({ quiz: JSON.parse(contentData.quiz) });
    }

    const videoId = contentData?.video_id;
    const notes = contentData?.notes;

    // Generate new quiz
    const quiz = await generateQuiz(concept, duration_sec || 0, videoId, notes);

    // Save to database only if it's the first time
    if (!forceNew) {
      const { error: updateError } = await supabase
        .from("course_content")
        .update({ quiz: JSON.stringify(quiz) })
        .eq("id", contentId);

      if (updateError) {
        console.error("❌ Error saving quiz to DB:", updateError);
      }
    }

    res.json({ quiz });

  } catch (err) {
    console.error("❌ Quiz Generation Error:", err);
    res.status(500).json({ error: "Failed to generate quiz" });
  }
});

/**
 * ✅ SAVE QUIZ RESULTS
 * POST /api/quiz/save-results
 */
router.post("/quiz/save-results", async (req, res) => {
  try {
    const { contentId, score, total, feedback, quiz, type } = req.body;

    if (!contentId || score === undefined) {
      return res.status(400).json({ error: "Missing contentId or score" });
    }

    const normalizedScore = (score / total) * 100;

    // Get current attempts and history
    const { data: current } = await supabase
      .from("course_content")
      .select("attempts, quiz_history")
      .eq("id", contentId)
      .single();

    const newAttempts = (current?.attempts || 0) + 1;
    
    let quizHistory = [];
    if (current?.quiz_history) {
      try {
        quizHistory = typeof current.quiz_history === 'string' ? JSON.parse(current.quiz_history) : current.quiz_history;
      } catch (e) {
        console.warn("Could not parse quiz_history", e);
      }
    }

    quizHistory.push({
      quiz: quiz || null,
      score: normalizedScore,
      feedback: feedback || null,
      timestamp: new Date().toISOString(),
      type: type || (newAttempts > 1 ? "Revision" : "Initial")
    });

    const { data, error } = await supabase
      .from("course_content")
      .update({
        normalized_score: normalizedScore,
        attempts: newAttempts,
        last_score: score,
        quiz_feedback: feedback || null,
        progress: 100, // Mark as fully completed if they take the quiz
        quiz_history: JSON.stringify(quizHistory)
      })
      .eq("id", contentId)
      .select();

    if (error) throw error;

    const contentRecord = data?.[0] || data;
    if (contentRecord?.id) {
      const { data: contentData, error: contentError } = await supabase
        .from("course_content")
        .select("id, revision_stage, revision_completed, next_revision, learned_at, last_revision")
        .eq("id", contentRecord.id)
        .single();

      if (!contentError && contentData) {
        const shouldSchedule = !contentData.revision_completed && !contentData.next_revision && !contentData.revision_stage;
        if (shouldSchedule) {
          const scheduleDate = new Date();
          scheduleDate.setDate(scheduleDate.getDate() + 1);
          await supabase
            .from("course_content")
            .update({
              revision_stage: 1,
              revision_completed: false,
              next_revision: scheduleDate.toISOString(),
              learned_at: contentData.learned_at || new Date().toISOString(),
              last_revision: contentData.last_revision || null
            })
            .eq("id", contentRecord.id);
        }
      }
    }

    res.json({ message: "Quiz results saved successfully", data });

  } catch (err) {
    console.error("❌ Error saving quiz results:", err);
    res.status(500).json({ error: "Failed to save quiz results" });
  }
});

module.exports = router;
