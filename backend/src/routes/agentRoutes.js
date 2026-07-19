const express = require("express");
const router = express.Router();
const { searchYouTubeVideos, generateNotes, generateSummary } = require("../services/youtubeService");
const { validateEducationalContent } = require("../services/aiService");
const { supabase } = require("../config/supabaseClient");
const { checkAndInitializeRevisionSchedule } = require("../utils/revisionScheduler");

router.post("/youtube", async (req, res) => {
  console.log("➡️ YOUTUBE ROUTE HIT:", req.body.concept);
  try {
    const { concept, preferences, uid } = req.body;

    console.log("\n🎬 === YOUTUBE REQUEST RECEIVED ===");
    console.log("📥 User Input", concept);

    /**
     * STEP 0: EDUCATIONAL CONTENT VALIDATION
     * Ensure the platform is only used for educational content
     */
    console.log("🔍 VALIDATION: Checking if content is educational...");
    console.log("↓ Backend receives topic", concept);
    const validation = await validateEducationalContent(concept);
    
    if (validation.error) {
      console.log("⚠️ VALIDATION ERROR:", validation.reason);
      return res.status(502).json({
        success: false,
        error: validation.reason,
        type: "validation-error",
        bestVideo: null,
        alternatives: [],
        aiBlock: null
      });
    }

    if (!validation.isEducational) {
      console.log("🚫 VALIDATION FAILED:", validation.reason);
      return res.status(400).json({
        success: false,
        error: validation.reason,
        type: "non-educational-content",
        bestVideo: null,
        alternatives: [],
        aiBlock: null
      });
    }

    console.log("✅ VALIDATION PASSED: Content is educational");
    if (validation.matchedTopics) {
      console.log("📚 Matched Topics:", validation.matchedTopics);
    }

    let userProfile = {};
    let negativeFeedback = [];

    if (uid) {
      console.log("🔍 Fetching profile for UID:", uid);
      const [profileRes, feedbackRes] = await Promise.all([
        supabase
          .from("users")
          .select("education_level, language, age, video_type")
          .eq("firebase_uid", uid)
          .single(),

        supabase
          .from("video_feedback")
          .select("video_id")
          .eq("firebase_uid", uid)
          .eq("rating", "thumbs_down")
      ]);

      if (profileRes.data) {
        userProfile = profileRes.data;
        console.log("✅ Profile loaded:", userProfile);
      }
      if (feedbackRes.data) {
        negativeFeedback = feedbackRes.data.map((f) => f.video_id);
        console.log("🚫 Negative feedback loaded:", negativeFeedback.length, "videos");
      }
    }
    
    // ✅ Combine database feedback with explicit exclusion from frontend
    const exclusionList = [...negativeFeedback];
    console.log("📥 Incoming Search Preferences:", preferences);
    
    if (preferences && preferences.excludeId) {
      exclusionList.push(preferences.excludeId);
      console.log("🚫 AI AGENT: Adding explicit exclusion for video ID:", preferences.excludeId);
    }

    console.log("🛡️ AI AGENT: Final Exclusion List:", exclusionList);

    const result = await searchYouTubeVideos(
      concept,
      preferences,
      {
        ...userProfile,
        negativeFeedback: exclusionList
      }
    );

    // ✅ AUTO-SAVE TO HISTORY (If courseId provided)
    const { courseId } = req.body;
    if (courseId && result.bestVideo) {
      console.log(`💾 AUTO-SAVING: Linking video ${result.bestVideo.videoId} to course ${courseId}`);
      try {
        const video = result.bestVideo;
        
        // Check if already exists in this course
        const { data: existing } = await supabase
          .from("course_content")
          .select("id")
          .eq("course_id", courseId)
          .eq("video_id", video.videoId)
          .single();

        if (!existing) {
          await supabase.from("course_content").insert([{
            course_id: courseId,
            video_id: video.videoId,
            title: video.title || "Untitled",
            progress: 0,
            duration_sec: video.duration_sec || 0,
            notes: video.notes || null,
            quiz: video.quiz || null
          }]);
          console.log("✅ Auto-save successful");
        } else {
          console.log("ℹ️ Video already in course, skipping insert");
        }
      } catch (saveErr) {
        console.error("❌ Auto-save failed:", saveErr);
      }
    }

    console.log("✨ Search complete. Returning result.");
    console.log("📤 Response Video:", result.bestVideo?.videoId, result.bestVideo?.title);
    console.log("↓ Response sent back to frontend", result);
    console.log("🎬 === YOUTUBE REQUEST COMPLETE ===\n");
    
    res.json(result);

  } catch (error) {
    console.error("❌ Agent Error:", error);

    if (error.message === "CHANNEL_NOT_FOUND") {
      return res.status(400).json({ error: "Video not available in the channel" });
    }

    res.status(500).json({
      bestVideo: null,
      videos: [],
      explanation: "Server error",
      confidence: "0%",
    });
  }
});

router.post("/youtube/notes", async (req, res) => {
  try {
    const { videoId, concept, contentId } = req.body;
    
    if (!videoId) {
      return res.status(400).json({ error: "Missing videoId" });
    }

    // Check if notes already exist in database
    if (contentId) {
      const { data: contentData } = await supabase
        .from("course_content")
        .select("notes")
        .eq("id", contentId)
        .single();
        
      if (contentData?.notes && !contentData.notes.includes("Sorry, we couldn't fetch") && !contentData.notes.includes("Failed to generate notes") && !contentData.notes.includes("Gemini API key is missing")) {
        console.log("ℹ️ Returning existing notes for contentId:", contentId);
        return res.json({ notes: contentData.notes });
      } else if (contentData?.notes) {
        console.log("🔄 Existing notes contained an error. Regenerating...");
      }
    }

    // Generate new notes
    const notesResult = await generateNotes(videoId, concept || "topic");

    if (notesResult.error) {
      return res.status(500).json({ error: notesResult.error });
    }

    // Save to database
    if (contentId) {
      await supabase
        .from("course_content")
        .update({ notes: notesResult.markdown })
        .eq("id", contentId);
      await checkAndInitializeRevisionSchedule(supabase, contentId);
    }

    res.json({ notes: notesResult.markdown });
  } catch (error) {
    console.error("❌ Notes Route Error:", error);
    res.status(500).json({ error: "Failed to generate notes" });
  }
});

router.post("/youtube/summary", async (req, res) => {
  try {
    const { videoId, concept, contentId } = req.body;
    if (!videoId) return res.status(400).json({ error: "Missing videoId" });

    if (contentId) {
      try {
        const { data: contentData } = await supabase
          .from("course_content")
          .select("summary")
          .eq("id", contentId)
          .single();
        if (contentData?.summary && !contentData.summary.includes("Failed to generate summary")) {
          return res.json({ summary: contentData.summary });
        }
      } catch (dbErr) {}
    }

    const summaryResult = await generateSummary(videoId, concept || "topic");
    if (summaryResult.error) return res.status(500).json({ error: summaryResult.error });

    if (contentId) {
      try {
        await supabase.from("course_content").update({ summary: summaryResult.markdown }).eq("id", contentId);
      } catch (dbErr) {}
    }

    res.json({ summary: summaryResult.markdown });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate summary" });
  }
});

module.exports = router;