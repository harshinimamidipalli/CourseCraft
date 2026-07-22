const express = require("express");
const router = express.Router();
const { supabase } = require("../config/supabaseClient");
const { generateQuiz } = require("../services/quizService");
const { checkAndInitializeRevisionSchedule } = require("../utils/revisionScheduler");

/**
 * ✅ GENERATE QUIZ
 * POST /api/quiz/generate
 */
router.post("/quiz/generate", async (req, res) => {
  try {
    const { contentId, courseId, concept, duration_sec, forceNew } = req.body;

    // Handle course-level revision quiz
    if (courseId) {
      const { data: courseData, error: courseErr } = await supabase
        .from("courses")
        .select("revision_quiz, revision_notes, concept")
        .eq("id", courseId)
        .single();

      if (courseErr || !courseData) {
        return res.status(400).json({ error: "Course not found" });
      }

      if (!forceNew && courseData.revision_quiz && courseData.revision_quiz !== "[]" && courseData.revision_quiz !== "null") {
        console.log("ℹ️ Returning existing course-level revision quiz for courseId:", courseId);
        return res.json({ quiz: JSON.parse(courseData.revision_quiz) });
      }

      // Fetch all content items for this course to compute total duration and find today's questions to avoid repeating
      const { data: allContent } = await supabase
        .from("course_content")
        .select("id, duration_sec, quiz_history")
        .eq("course_id", courseId);

      const totalDurationSec = (allContent || []).reduce((sum, item) => sum + Number(item.duration_sec || 0), 0);
      const avoidQuestions = [];
      const todayStr = new Date().toISOString().split("T")[0];

      (allContent || []).forEach(contentItem => {
        if (contentItem.quiz_history) {
          try {
            const history = typeof contentItem.quiz_history === "string" 
              ? JSON.parse(contentItem.quiz_history) 
              : contentItem.quiz_history;
            
            (history || []).forEach(attempt => {
              if (attempt.timestamp && attempt.timestamp.startsWith(todayStr) && attempt.quiz) {
                const attemptQuiz = typeof attempt.quiz === "string" ? JSON.parse(attempt.quiz) : attempt.quiz;
                (attemptQuiz || []).forEach(q => {
                  if (q.question) {
                    avoidQuestions.push(q.question);
                  }
                });
              }
            });
          } catch (err) {
            console.warn("Could not parse quiz history for item:", contentItem.id, err);
          }
        }
      });

      console.log(`🔎 Course revision quiz requested. Total duration: ${totalDurationSec}s. Today's questions to avoid:`, avoidQuestions.length);

      // Generate a revision quiz based on consolidated notes, duration and avoiding duplicates
      const quiz = await generateQuiz(
        courseData.concept || concept || "Revision",
        totalDurationSec || 600,
        null,
        courseData.revision_notes,
        avoidQuestions
      );

      // Save to courses table
      const { error: updateError } = await supabase
        .from("courses")
        .update({ revision_quiz: JSON.stringify(quiz) })
        .eq("id", courseId);

      if (updateError) {
        console.error("❌ Error saving course-level quiz to DB:", updateError);
      }

      return res.json({ quiz });
    }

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
      } else {
        await checkAndInitializeRevisionSchedule(supabase, contentId);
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
      await checkAndInitializeRevisionSchedule(supabase, contentRecord.id);
    }

    res.json({ message: "Quiz results saved successfully", data });

  } catch (err) {
    console.error("❌ Error saving quiz results:", err);
    res.status(500).json({ error: "Failed to save quiz results" });
  }
});

module.exports = router;
