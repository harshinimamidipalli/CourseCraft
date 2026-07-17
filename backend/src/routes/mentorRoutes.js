const express = require("express");
const router = express.Router();
router.use((req, res, next) => {
  console.log(`[MENTOR ROUTER] ${req.method} ${req.path}`);
  next();
});
const mentorService = require("../services/mentorService");
const { supabase } = require("../config/supabaseClient");

/**
 * Get chat history and trigger vector initialization in background
 * GET /api/mentor/history/:courseId/:userId
 */
router.get("/history/:courseId/:userId", async (req, res) => {
  try {
    const { courseId, userId } = req.params;

    if (!courseId || !userId) {
      return res.status(400).json({ error: "Missing courseId or userId" });
    }

    // Trigger vector initialization in background if not already indexed
    mentorService.initializeCourseVectors(courseId, userId).catch(err => {
      console.error("Background course vector init failed:", err);
    });

    // Fetch existing chats
    const { data: chats, error } = await supabase
      .from("mentor_chats")
      .select("*")
      .eq("course_id", courseId)
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    // Fetch dynamic analytics
    const analytics = await mentorService.getLearningAnalytics(courseId, userId);

    res.json({
      chats: chats || [],
      analytics
    });
  } catch (err) {
    console.error("❌ Error fetching mentor history:", err);
    res.status(500).json({ error: "Failed to fetch mentor history" });
  }
});

/**
 * Send message to AI Mentor
 * POST /api/mentor/chat
 */
router.post("/chat", async (req, res) => {
  try {
    const { courseId, userId, message, assignmentFile } = req.body;

    if (!courseId || !userId || !message) {
      return res.status(400).json({ error: "Missing courseId, userId, or message" });
    }

    const chatResult = await mentorService.chat({
      courseId,
      userId,
      message,
      assignmentFile
    });

    res.json(chatResult);
  } catch (err) {
    console.error("❌ AI Mentor chat error:", err);
    res.status(500).json({ error: err.message || "Failed to process chat message" });
  }
});

/**
 * Clear chat history
 * POST /api/mentor/clear
 */
router.post("/clear", async (req, res) => {
  try {
    const { courseId, userId } = req.body;

    if (!courseId || !userId) {
      return res.status(400).json({ error: "Missing courseId or userId" });
    }

    await mentorService.clearChatHistory(courseId, userId);
    res.json({ success: true, message: "Chat history cleared successfully" });
  } catch (err) {
    console.error("❌ Error clearing chat history:", err);
    res.status(500).json({ error: "Failed to clear chat history" });
  }
});

/**
 * Search course content semantically
 * POST /api/mentor/search
 */
router.post("/search", async (req, res) => {
  try {
    const { courseId, query, limit } = req.body;

    if (!courseId || !query) {
      return res.status(400).json({ error: "Missing courseId or query" });
    }

    const matches = await mentorService.semanticSearch(courseId, query, limit || 5);
    
    // Map matches to a cleaner format
    const results = matches.map(match => {
      const meta = match.metadata || {};
      return {
        lectureName: meta.lecture_title || "Course Material",
        video_id: meta.video_id || null,
        timestamp: meta.timestamp_str || null,
        snippet: match.content,
        type: meta.type || "unknown",
        similarity: match.similarity
      };
    });

    res.json({ results });
  } catch (err) {
    console.error("❌ Error searching course content:", err);
    res.status(500).json({ error: "Failed to perform semantic search" });
  }
});

module.exports = router;
