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
    if (!courseId || !userId) return res.status(400).json({ error: "Missing courseId or userId" });

    mentorService.initializeCourseVectors(courseId, userId).catch(err => {
      console.error("Background vector init failed:", err);
    });

    const { data: chats, error } = await supabase
      .from("mentor_chats")
      .select("*")
      .eq("course_id", courseId)
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    const analytics = await mentorService.getLearningAnalytics(courseId, userId);
    res.json({ chats: chats || [], analytics });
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

    const chatResult = await mentorService.chat({ courseId, userId, message, assignmentFile });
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
    if (!courseId || !userId) return res.status(400).json({ error: "Missing courseId or userId" });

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
    if (!courseId || !query) return res.status(400).json({ error: "Missing courseId or query" });

    const matches = await mentorService.searchCourseContent(courseId, query, limit || 15);

    const results = matches.map(match => {
      const meta = match.metadata || {};
      return {
        lectureName: meta.lecture_title || "Course Material",
        video_id: meta.video_id || null,
        timestamp: meta.timestamp_str || null,
        snippet: match.content,
        type: meta.type || "unknown",
        similarity: match.similarity,
        content_id: meta.content_id || null
      };
    });

    const grouped = {
      videos: results.filter(r => r.type === "transcript"),
      notes: results.filter(r => r.type === "notes"),
      quizzes: results.filter(r => r.type === "quiz"),
      pdfs: results.filter(r => r.type === "pdf"),
      summaries: results.filter(r => r.type === "summary")
    };

    res.json({ results, grouped });
  } catch (err) {
    console.error("❌ Error searching course content:", err);
    res.status(500).json({ error: "Failed to perform semantic search" });
  }
});

router.post("/search-history", async (req, res) => {
  try {
    const { courseId, userId, query } = req.body;
    if (!courseId || !userId) return res.status(400).json({ error: "Missing courseId or userId" });

    const { data: chats, error } = await supabase
      .from("mentor_chats")
      .select("*")
      .eq("course_id", courseId)
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    if (!query || !query.trim()) {
      return res.json({ chats: chats || [] });
    }

    const lower = query.toLowerCase();
    const filtered = (chats || []).filter(c =>
      c.message.toLowerCase().includes(lower)
    );

    res.json({ chats: filtered });
  } catch (err) {
    console.error("Search history error:", err);
    res.status(500).json({ error: "Failed to search chat history" });
  }
});
module.exports = router;
