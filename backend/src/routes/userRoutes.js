const express = require("express");
const router = express.Router();
const { supabase } = require("../config/supabaseClient");
const { getRelatedRecommendations } = require("../services/youtubeService");
const { getRevisionStatus, getNextRevisionDate, calculateNextRevisionDate, checkAndInitializeRevisionSchedule } = require("../utils/revisionScheduler");

// ✅ CREATE USER (SIGNUP)
router.post("/create-user", async (req, res) => {
  try {
    const { uid, firstName, lastName, email, age, language, educationLevel, videoType } = req.body;
    console.log("👤 Creating/Updating user in Supabase:", uid);

    const { data, error } = await supabase
      .from("users")
      .upsert([{
        firebase_uid: uid,
        first_name: firstName,
        last_name: lastName,
        email,
        age: age || null,
        language,
        education_level: educationLevel,
        video_type: videoType || JSON.stringify(["Animated"])
      }], { onConflict: "firebase_uid" });

    if (error) {
      console.error("❌ Supabase error:", error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: "User created/updated successfully" });
  } catch (err) {
    console.error("❌ Server error during signup:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
});

// ✅ GET USER PROFILE
router.get("/get-user/:uid", async (req, res) => {
  try {
    const { uid } = req.params;
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("firebase_uid", uid)
      .single();

    if (error) return res.status(404).json({ error: "User not found" });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ GET USER COURSES (Aggressive Fetch)
router.get("/get-courses/:uid", async (req, res) => {
  try {
    const { uid } = req.params;
    
    // 1. Get all courses
    const { data: courses, error: courseError } = await supabase
      .from("courses")
      .select("*")
      .eq("firebase_uid", uid);

    if (courseError) return res.status(400).json({ error: courseError.message });

    // 2. Get all content for this user's courses
    const courseIds = courses.map(c => c.id);
    const { data: content, error: contentError } = await supabase
      .from("course_content")
      .select("*")
      .in("course_id", courseIds);

    if (contentError) {
      console.warn("⚠️ Could not fetch course content:", contentError.message);
    }

    // 3. Manually Join
    const joinedData = (courses || []).map(course => {
      const courseContent = (content || []).filter(v => v.course_id === course.id);
      const primaryContent = courseContent[0] || null;
      const revisionStatus = getRevisionStatus(primaryContent || course, new Date());
      console.log("🔎 REVISION DEBUG (backend)", {
        courseTitle: course.concept,
        contentId: primaryContent?.id || null,
        next_revision: primaryContent?.next_revision || null,
        currentTime: new Date().toISOString(),
        revision_stage: primaryContent?.revision_stage || null,
        revision_completed: primaryContent?.revision_completed || null,
        learned_at: primaryContent?.learned_at || null,
        last_revision: primaryContent?.last_revision || null,
        computedIsDue: revisionStatus.isDue,
        revisionStatus
      });
      return {
        ...course,
        course_content: courseContent,
        revision_status: revisionStatus,
        revision_source: primaryContent ? "course_content" : "course"
      };
    });

    res.json(joinedData);
  } catch (err) {
    console.error("❌ Aggressive Fetch Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ GET WATCHED TOPICS (FOR RECOMMENDATIONS)
router.get("/watched-topics/:uid", async (req, res) => {
  try {
    const { uid } = req.params;
    const { data, error } = await supabase
      .from("courses")
      .select("concept")
      .eq("firebase_uid", uid);

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ GET PERSONALIZED RECOMMENDATIONS
router.get("/personalized-recommendations/:uid", async (req, res) => {
  try {
    const { uid } = req.params;
    const recs = await getRelatedRecommendations(uid);
    res.json(recs);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});
// ✅ CREATE COURSE
router.post("/create-course", async (req, res) => {
  try {
    const { uid, concept, language, videoType } = req.body;

    const { data, error } = await supabase
      .from("courses")
      .insert([{
        firebase_uid: uid,
        concept,
        language: language || "English",
        video_type: videoType || "teaching"
      }])
      .select("id")
      .single();

    if (error) return res.status(400).json({ error: error.message });

    res.json({ courseId: data.id });

  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ SAVE VIDEO (UPDATED)
router.post("/save-video", async (req, res) => {
  try {
    const { courseId, video } = req.body;

    if (!courseId || !video?.videoId) {
      return res.status(400).json({ error: "Missing courseId or videoId" });
    }

    // check existing
    const { data: existing } = await supabase
      .from("course_content")
      .select("id, progress")
      .eq("course_id", courseId)
      .eq("video_id", video.videoId)
      .limit(1);

    if (existing && existing.length > 0) {
      const current = existing[0].progress || 0;
      const newP = video.progress || 0;

      if (newP >= current) {
        const { data: updated, error: updateErr } = await supabase
          .from("course_content")
          .update({ 
            progress: newP,
            notes: video.notes || undefined,
            quiz: video.quiz || undefined,
            duration_sec: video.duration_sec || undefined
          })
          .eq("id", existing[0].id)
          .select("id")
          .single();
        
        if (updateErr) throw updateErr;
        await checkAndInitializeRevisionSchedule(supabase, updated.id);
        return res.json({ message: "Progress updated", contentId: updated.id });
      }

      await checkAndInitializeRevisionSchedule(supabase, existing[0].id);
      return res.json({ message: "Progress checked", contentId: existing[0].id });
    }

    // insert new
    const { data: inserted, error: insertErr } = await supabase
      .from("course_content")
      .insert([{
        course_id: courseId,
        video_id: video.videoId,
        title: video.title || "Untitled",
        progress: video.progress || 0,
        duration_sec: video.duration_sec || 0,
        notes: video.notes || null,
        quiz: video.quiz || null
      }])
      .select("id")
      .single();

    if (insertErr) throw insertErr;

    await checkAndInitializeRevisionSchedule(supabase, inserted.id);
    res.json({ message: "Video saved", contentId: inserted.id });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/course/:courseId/revision/complete", async (req, res) => {
  try {
    const { courseId } = req.params;
    const { contentId, stage, score, total } = req.body || {};

    const targetContentId = contentId || null;
    if (!targetContentId) {
      return res.status(400).json({ error: "Missing contentId" });
    }

    const { data: existingContent, error: fetchError } = await supabase
      .from("course_content")
      .select("id, course_id, revision_stage, revision_completed, next_revision, learned_at, last_revision")
      .eq("id", targetContentId)
      .single();

    if (fetchError) return res.status(400).json({ error: fetchError.message });

    const currentStage = Number(existingContent?.revision_stage || 0);

    let passes = true;
    if (score !== undefined && total !== undefined && total > 0) {
      const percent = Math.round((score / total) * 100);
      passes = percent >= 60;
    }

    let nextStage;
    let isFinalStage = false;
    let nextRevisionDate = null;

    if (passes) {
      nextStage = Number(stage || currentStage + 1);
      isFinalStage = nextStage >= 3;
      nextRevisionDate = isFinalStage ? null : calculateNextRevisionDate(existingContent?.learned_at || new Date().toISOString(), nextStage, new Date());
    } else {
      nextStage = currentStage;
      isFinalStage = false;
      nextRevisionDate = new Date().toISOString(); // remains due immediately
    }

    const updatePayload = {
      revision_completed: isFinalStage,
      revision_stage: isFinalStage ? 3 : nextStage,
      next_revision: nextRevisionDate,
      last_revision: new Date().toISOString(),
      learned_at: existingContent?.learned_at || new Date().toISOString()
    };

    const { data, error } = await supabase
      .from("course_content")
      .update(updatePayload)
      .eq("id", targetContentId)
      .select("*")
      .single();

    if (error) return res.status(400).json({ error: error.message });

    res.json({
      message: "Revision updated successfully",
      course: {
        id: courseId,
        contentId: data.id,
        revision_status: getRevisionStatus(data, new Date())
      }
    });
  } catch (err) {
    console.error("❌ Revision completion error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/ping", (req, res) => res.send("User Routes Active ✅"));

// ✅ DELETE FULL COURSE
router.post("/delete-course/:courseId", async (req, res) => {
  try {
    const { courseId } = req.params;
    console.log(`🗑️ Deleting FULL COURSE: ${courseId}`);
    
    // Delete content first (manual cascade)
    const { error: contentError } = await supabase.from("course_content").delete().eq("course_id", courseId);
    if (contentError) console.error("❌ Content Delete Error:", contentError);
    
    // Delete course
    const { error } = await supabase.from("courses").delete().eq("id", courseId);

    if (error) {
      console.error("❌ Course Delete Error:", error);
      return res.status(400).json({ error: error.message });
    }

    console.log("✅ Course deleted successfully");
    res.json({ message: "Course deleted successfully" });
  } catch (err) {
    console.error("❌ Server Error during course delete:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ DELETE VIDEO (Using POST for better compatibility)
router.post("/delete-video/:courseId/:videoId", async (req, res) => {
  try {
    const { courseId, videoId } = req.params;
    console.log(`🗑️ Attempting to delete video: ${videoId} from course: ${courseId}`);

    const { error } = await supabase
      .from("course_content")
      .delete()
      .eq("course_id", courseId)
      .eq("video_id", videoId);

    if (error) {
      console.error("❌ Supabase Delete Error:", error);
      return res.status(400).json({ error: error.message });
    }

    console.log("✅ Video deleted successfully");
    res.json({ message: "Video deleted successfully" });
  } catch (err) {
    console.error("❌ Server Error during delete:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ FEEDBACK
router.post("/feedback", async (req, res) => {
  try {
    const { uid, videoId, rating, feedbackText } = req.body;

    await supabase.from("video_feedback").insert([{
      firebase_uid: uid,
      video_id: videoId,
      rating,
      feedback_text: feedbackText,
    }]);

    res.json({ message: "Feedback stored" });
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ UPDATE PROFILE
router.post("/update-profile", async (req, res) => {
  try {
    const { uid, firstName, lastName, email, educationLevel } = req.body;
    console.log("👤 Updating user profile in Supabase:", uid);

    if (!uid) {
      return res.status(400).json({ error: "Missing uid" });
    }

    const { data, error } = await supabase
      .from("users")
      .update({
        first_name: firstName,
        last_name: lastName,
        email,
        education_level: educationLevel
      })
      .eq("firebase_uid", uid)
      .select("*")
      .single();

    if (error) {
      console.error("❌ Supabase error updating user profile:", error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: "Profile updated successfully", data });
  } catch (err) {
    console.error("❌ Server error during profile update:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
});

// ✅ UPDATE PREFERENCES
router.post("/update-preferences", async (req, res) => {
  try {
    const { uid, languages, videoTypes } = req.body;
    console.log("👤 Updating user preferences in Supabase:", uid);

    if (!uid) {
      return res.status(400).json({ error: "Missing uid" });
    }

    const { data, error } = await supabase
      .from("users")
      .update({
        language: JSON.stringify(languages || []),
        video_type: JSON.stringify(videoTypes || [])
      })
      .eq("firebase_uid", uid)
      .select("*")
      .single();

    if (error) {
      console.error("❌ Supabase error updating preferences:", error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: "Preferences updated successfully", data });
  } catch (err) {
    console.error("❌ Server error during preferences update:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
});

module.exports = router;