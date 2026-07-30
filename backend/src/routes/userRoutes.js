const express = require("express");
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
const genAI = new GoogleGenerativeAI(geminiKey || "fake_key");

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
    
<<<<<<< HEAD
    // 1. Get all courses (newest first)
    const { data: courses, error: courseError } = await supabase
      .from("courses")
      .select("*")
      .eq("firebase_uid", uid)
      .order("created_at", { ascending: false });
=======
    // 1. Get all courses
    const { data: courses, error: courseError } = await supabase
      .from("courses")
      .select("*")
      .eq("firebase_uid", uid);
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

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

    // 3. Manually Join and Migrate Legacy Course Revision Stages
    const joinedData = await Promise.all((courses || []).map(async course => {
      const courseContent = (content || []).filter(v => v.course_id === course.id);
      
      let updatedCourse = { ...course };
      if (course.revision_stage === 0 && !course.revision_completed && !course.next_revision) {
        const completedVideo = courseContent.find(v => v.revision_completed || v.revision_stage >= 3);
        const activeVideo = completedVideo || courseContent.find(v => v.revision_stage > 0 || v.next_revision);
        
        if (activeVideo) {
          console.log(`⚙️ Migrating legacy revision state from video "${activeVideo.title}" to course: "${course.concept}"`);
          const { data: migratedCourse, error: migrateErr } = await supabase
            .from("courses")
            .update({
              revision_stage: activeVideo.revision_completed ? 3 : activeVideo.revision_stage,
              revision_completed: activeVideo.revision_completed || activeVideo.revision_stage >= 3,
              next_revision: activeVideo.next_revision,
              learned_at: activeVideo.learned_at || new Date().toISOString(),
              last_revision: activeVideo.last_revision
            })
            .eq("id", course.id)
            .select("*")
            .single();
            
          if (!migrateErr && migratedCourse) {
            updatedCourse = migratedCourse;
          }
        }
      }

      const revisionStatus = getRevisionStatus(updatedCourse, new Date());
      console.log("🔎 COURSE-LEVEL REVISION DEBUG (backend)", {
        courseTitle: updatedCourse.concept,
        next_revision: updatedCourse.next_revision || null,
        currentTime: new Date().toISOString(),
        revision_stage: updatedCourse.revision_stage || null,
        revision_completed: updatedCourse.revision_completed || null,
        learned_at: updatedCourse.learned_at || null,
        last_revision: updatedCourse.last_revision || null,
        computedIsDue: revisionStatus.isDue,
        revisionStatus
      });
      return {
        ...updatedCourse,
        course_content: courseContent,
        revision_status: revisionStatus,
        revision_source: "course"
      };
    }));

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
    const { stage, score, total } = req.body || {};

    const { data: existingCourse, error: fetchError } = await supabase
      .from("courses")
      .select("id, revision_stage, revision_completed, next_revision, learned_at, last_revision")
      .eq("id", courseId)
      .single();

    if (fetchError || !existingCourse) {
      return res.status(400).json({ error: fetchError ? fetchError.message : "Course not found" });
    }

    const currentStage = Number(existingCourse.revision_stage || 0);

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
      isFinalStage = nextStage >= 4;
      nextRevisionDate = isFinalStage ? null : calculateNextRevisionDate(existingCourse.learned_at || new Date().toISOString(), nextStage, new Date());
    } else {
      nextStage = currentStage;
      isFinalStage = false;
      nextRevisionDate = new Date().toISOString(); // remains due immediately
    }

    const updatePayload = {
      revision_completed: isFinalStage,
      revision_stage: isFinalStage ? 4 : nextStage,
      next_revision: nextRevisionDate,
      last_revision: new Date().toISOString(),
      learned_at: existingCourse.learned_at || new Date().toISOString()
    };

    const { data: updatedCourse, error: updateErr } = await supabase
      .from("courses")
      .update(updatePayload)
      .eq("id", courseId)
      .select("*")
      .single();

    if (updateErr) return res.status(400).json({ error: updateErr.message });

    res.json({
      message: "Revision updated successfully",
      course: {
        id: courseId,
        next_revision: updatedCourse.next_revision,
        revision_status: getRevisionStatus(updatedCourse, new Date())
      }
    });
  } catch (err) {
    console.error("❌ Revision completion error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/course/:courseId/revision/initialize", async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Fetch all videos for this course
    const { data: allContent, error: allErr } = await supabase
      .from("course_content")
      .select("*")
      .eq("course_id", courseId);

    if (allErr || !allContent || allContent.length === 0) {
      return res.status(400).json({ error: "No content found for this course" });
    }

    // Combine notes
    const notesList = allContent
      .map(c => c.notes)
      .filter(n => n && n.trim().length > 0 && n !== "[]" && n !== "null");

    if (notesList.length === 0) {
      return res.status(400).json({ error: "No notes found to consolidate" });
    }

    const { data: course, error: courseErr } = await supabase
      .from("courses")
      .select("*")
      .eq("id", courseId)
      .single();

    if (courseErr || !course) {
      return res.status(400).json({ error: "Course not found" });
    }

<<<<<<< HEAD
    // Call Gemini to consolidate notes
    const combinedRawNotes = notesList.join("\n\n---\n\n");
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
=======
    // Call Gemini to consolidate notes using gemini-2.5-flash
    const combinedRawNotes = notesList.join("\n\n---\n\n");
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

    console.log(`🤖 Lazy consolidating notes for course: ${courseId}`);
    const summarizePrompt = `
      You are an expert educator.
      The following is a list of study notes from different lessons/parts of the course "${course.concept}".
      Please combine, consolidate, and shorten/summarize them into a single set of clear, professional, well-structured, and medium-length revision notes.
      Do not make the output too long (keep it medium-length).
      Use Markdown headings, bullet points, and code blocks (if applicable) to make it readable and elegant.
      Make sure it is concise but covers all key concepts, formulas, examples, and definitions.
      
      STUDY NOTES TO COMBINE AND SUMMARIZE:
      ${combinedRawNotes}
    `;

    const summarizeResult = await model.generateContent(summarizePrompt);
    const summarizedNotes = summarizeResult.response.text();

    // Calculate dynamic quiz count based on total duration of all parts (max 20 questions)
    const totalDurationSec = allContent.reduce((sum, item) => sum + Number(item.duration_sec || 0), 0);
    const durationMin = totalDurationSec / 60;
    let numQuestions = 5;
    if (durationMin <= 10) numQuestions = 2;
    else if (durationMin <= 20) numQuestions = 5;
    else if (durationMin <= 45) numQuestions = 10;
    else if (durationMin <= 90) numQuestions = 15;
    else numQuestions = 20;

    console.log(`🤖 Lazy initialize calculated ${numQuestions} questions for total duration ${durationMin.toFixed(1)} mins`);

    // Call Gemini to generate revision quiz
    const quizPrompt = `
      You are an expert educator. Based ONLY on the following summarized revision notes for the course "${course.concept}", generate exactly ${numQuestions} multiple-choice questions (MCQs) for the revision.
      
      CRITICAL RULES:
      1. ONLY use information present in the notes.
      2. If the topic is mathematical or aptitude-based, generate numerical problems based on the examples in the notes.
      3. Provide 4 options for each question.
      4. Include a detailed "explanation" for the correct answer.
      5. Format the output as a PURE JSON array of objects (no markdown blocks around it, no wrapper tags, just the array).
      
      JSON STRUCTURE:
      [
        {
          "id": 1,
          "question": "Question text?",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": 0,
          "explanation": "Explanation details here..."
        }
      ]

      SUMMARIZED REVISION NOTES:
      ${summarizedNotes}
    `;

    const quizResult = await model.generateContent(quizPrompt);
    const rawQuizText = quizResult.response.text();
    let cleanedQuizText = rawQuizText.trim();
    if (cleanedQuizText.startsWith("```")) {
      cleanedQuizText = cleanedQuizText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    }

    // Save back to courses table
    const now = new Date();
    const scheduleDate = new Date();
    scheduleDate.setDate(now.getDate() + 1); // 1 day from now (Day 1 revision)
    const nextRevision = course.next_revision || scheduleDate.toISOString();

    const { data: updatedCourse, error: updateError } = await supabase
      .from("courses")
      .update({
        revision_notes: summarizedNotes,
        revision_quiz: cleanedQuizText,
        revision_stage: course.revision_stage || 1,
        revision_completed: false,
        next_revision: nextRevision,
        learned_at: course.learned_at || now.toISOString()
      })
      .eq("id", courseId)
      .select("*")
      .single();

    if (updateError) {
      return res.status(400).json({ error: updateError.message });
    }

    res.json({ course: updatedCourse });
  } catch (err) {
    console.error("❌ Lazy initialization error:", err);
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