const { GoogleGenerativeAI } = require("@google/generative-ai");
const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
const genAI = new GoogleGenerativeAI(geminiKey || "fake_key");

function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'string') {
    const normalized = value.trim().replace(/\s+/, 'T');
    const parsed = new Date(normalized);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function normalizeBoolean(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', '1', 'yes', 'y'].includes(normalized)) return true;
    if (['false', '0', 'no', 'n', 'null', 'undefined', ''].includes(normalized)) return false;
  }
  return Boolean(value);
}

function getRevisionStatus(course = {}, now = new Date()) {
  const currentTime = parseDate(now) || new Date();
  const nextRevision = parseDate(course?.next_revision);
  const revisionCompleted = normalizeBoolean(course?.revision_completed);
  const stage = Number(course?.revision_stage || 0);

  if (revisionCompleted || stage >= 4) {
    return {
      completed: true,
      isDue: false,
      stage: 4,
      dayLabel: 'Completed',
      title: 'You will never forget me!',
      description: 'Congratulations!\n\nYou\'ve completed the complete\n1-3-7 revision cycle.'
    };
  }

  if (!nextRevision || stage === 0) {
    return {
      completed: false,
      isDue: false,
      stage: stage || 0,
      dayLabel: null,
      title: null,
      description: null
    };
  }

  const isDue = nextRevision <= currentTime;
  const normalizedStage = stage || 1;

  let dayLabel = 'Day 1';
  let title = 'Day 1';
  let description = "First revision cycle: Let's test your memory.";

  if (normalizedStage === 2) {
    dayLabel = 'Day 3';
    title = 'Day 3';
    description = "Second revision cycle: Let's strengthen this concept.";
  } else if (normalizedStage === 3) {
    dayLabel = 'Day 7';
    title = 'Final Revision';
    description = 'One last revision before I stay with you forever.';
  }

  return {
    completed: false,
    isDue,
    stage: normalizedStage,
    dayLabel,
    title,
    description,
    nextRevisionDate: course?.next_revision
  };
}

function getNextRevisionDate(startDate, stage) {
  if (!startDate) return null;
  const base = parseDate(startDate);
  if (!base) return null;
  const dayOffsets = { 1: 1, 2: 3, 3: 7 };
  const offset = dayOffsets[stage];
  if (!offset) return null;
  const next = new Date(base);
  next.setDate(base.getDate() + offset);
  return next.toISOString();
}

function calculateNextRevisionDate(learnedAt, stage, lastCompletedDate = new Date()) {
  if (!learnedAt) return null;
  const base = parseDate(learnedAt);
  if (!base) return null;
  const now = parseDate(lastCompletedDate) || new Date();
  
  const targetDays = {
    2: 3, // Stage 2 -> Day 3 revision (3 days from learnedAt)
    3: 7  // Stage 3 -> Day 7 revision (7 days from learnedAt)
  };

  const offset = targetDays[stage];
  if (!offset) return null;

  const targetDate = new Date(base);
  targetDate.setDate(base.getDate() + offset);

  if (targetDate <= now) {
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    return tomorrow.toISOString();
  }

  return targetDate.toISOString();
}

async function checkAndInitializeRevisionSchedule(supabase, contentId) {
  try {
    // 1. Fetch current content to find course_id
    const { data: currentContent, error: currentErr } = await supabase
      .from("course_content")
      .select("course_id")
      .eq("id", contentId)
      .single();

    if (currentErr || !currentContent) {
      console.error("❌ Error fetching current course content:", currentErr);
      return;
    }

    const courseId = currentContent.course_id;

    // 2. Fetch all content for this course
    const { data: allContent, error: allErr } = await supabase
      .from("course_content")
      .select("*")
      .eq("course_id", courseId);

    if (allErr || !allContent || allContent.length === 0) {
      console.error("❌ Error fetching all course content:", allErr);
      return;
    }

    // 3. Verify if ALL parts are completed
    const allComplete = allContent.every(content => {
      const isWatched = (content.progress || 0) >= 90;
      const hasNotes = content.notes && content.notes.trim().length > 0 && content.notes !== "[]" && content.notes !== "null";
      const hasQuiz = content.quiz && content.quiz.trim().length > 0 && content.quiz !== "[]" && content.quiz !== "null";
      return isWatched && hasNotes && hasQuiz;
    });

    console.log(`🔎 Course ${courseId} completion audit. Total videos: ${allContent.length}, All complete: ${allComplete}`);

    if (!allComplete) {
      console.log(`ℹ️ Course ${courseId} still has uncompleted videos. Skipping revision initialization.`);
      return;
    }

    // 4. Fetch the course object to verify if already initialized
    const { data: course, error: courseErr } = await supabase
      .from("courses")
      .select("*")
      .eq("id", courseId)
      .single();

    if (courseErr || !course) {
      console.error("❌ Error fetching course details:", courseErr);
      return;
    }

    const currentStage = Number(course.revision_stage || 0);
    if (currentStage > 0 || course.next_revision) {
      console.log(`ℹ️ Course ${courseId} revision schedule is already initialized.`);
      return;
    }

    console.log(`🚀 All parts completed for course: "${course.concept}". Starting AI notes consolidation...`);

    // 5. Combine all notes
    const notesList = allContent
      .map(c => c.notes)
      .filter(n => n && n.trim().length > 0 && n !== "[]" && n !== "null");

    if (notesList.length === 0) {
      console.warn("⚠️ No study notes found to combine! Skipping...");
      return;
    }

    const combinedRawNotes = notesList.join("\n\n---\n\n");
<<<<<<< HEAD
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
=======
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

    // A. Call Gemini to combine and shorten the notes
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
    console.log(`📝 Generated consolidated revision notes (${summarizedNotes.length} chars)`);

    // Calculate dynamic quiz count based on total duration of all parts (max 20 questions)
    const totalDurationSec = allContent.reduce((sum, item) => sum + Number(item.duration_sec || 0), 0);
    const durationMin = totalDurationSec / 60;
    let numQuestions = 5;
    if (durationMin <= 10) numQuestions = 2;
    else if (durationMin <= 20) numQuestions = 5;
    else if (durationMin <= 45) numQuestions = 10;
    else if (durationMin <= 90) numQuestions = 15;
    else numQuestions = 20;

    console.log(`📝 Revision scheduler calculated ${numQuestions} questions for total duration ${durationMin.toFixed(1)} mins`);

    // B. Call Gemini to generate a quiz from the consolidated notes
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

    // 6. Save back to courses table
    const now = new Date();
    const scheduleDate = new Date();
    scheduleDate.setDate(now.getDate() + 1); // 1 day from completion (Day 1 revision)

    const { error: updateError } = await supabase
      .from("courses")
      .update({
        revision_notes: summarizedNotes,
        revision_quiz: cleanedQuizText,
        revision_stage: 1,
        revision_completed: false,
        next_revision: scheduleDate.toISOString(),
        learned_at: now.toISOString()
      })
      .eq("id", courseId);

    if (updateError) {
      console.error("❌ Error updating courses table with revision details:", updateError);
    } else {
      console.log(`🎉 Successfully initialized course-level revision schedule for course "${course.concept}"!`);
    }

  } catch (err) {
    console.error("❌ Unexpected error in checkAndInitializeRevisionSchedule:", err);
  }
}

module.exports = {
  getRevisionStatus,
  getNextRevisionDate,
  calculateNextRevisionDate,
  checkAndInitializeRevisionSchedule
};
