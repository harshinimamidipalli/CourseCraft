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

  if (revisionCompleted || stage >= 3) {
    return {
      completed: true,
      isDue: false,
      stage: 3,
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

  let dayLabel = 'Day 3';
  let title = 'Day 3';
  let description = "Let's strengthen this concept!";

  if (normalizedStage === 2) {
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
    description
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
    1: 3, // Stage 1 -> Day 3 revision (3 days from learnedAt)
    2: 7  // Stage 2 -> Day 7 revision (7 days from learnedAt)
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
    const { data: content, error } = await supabase
      .from("course_content")
      .select("id, progress, notes, quiz, revision_stage, next_revision, learned_at")
      .eq("id", contentId)
      .single();

    if (error || !content) {
      console.error("❌ Error fetching course content for revision initialization:", error);
      return;
    }

    const currentStage = Number(content.revision_stage || 0);
    if (currentStage > 0 || content.next_revision) {
      console.log(`ℹ️ Content ${contentId} is already initialized or in revision stage ${currentStage}`);
      return;
    }

    const isWatched = (content.progress || 0) >= 90;
    const hasNotes = content.notes && content.notes.trim().length > 0 && content.notes !== "[]" && content.notes !== "null";
    const hasQuiz = content.quiz && content.quiz.trim().length > 0 && content.quiz !== "[]" && content.quiz !== "null";

    console.log(`🔎 Checking initialization for content ${contentId}:`, { isWatched, hasNotes, hasQuiz, progress: content.progress });

    if (isWatched && hasNotes && hasQuiz) {
       const now = new Date();
       const scheduleDate = new Date();
       scheduleDate.setDate(now.getDate() + 3); // 3 days from d1 (learning date)

      const { error: updateError } = await supabase
        .from("course_content")
        .update({
          revision_stage: 1,
          revision_completed: false,
          next_revision: scheduleDate.toISOString(),
          learned_at: now.toISOString()
        })
        .eq("id", contentId);

      if (updateError) {
        console.error("❌ Error initializing revision schedule:", updateError);
      } else {
        console.log(`🚀 Successfully initialized revision schedule for content ${contentId} (due on ${scheduleDate.toISOString()})`);
      }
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
