export function parseDate(value) {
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

export function getRevisionStatus(course = {}, now = new Date()) {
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
      description: "Congratulations!\n\nYou've completed the complete\n1-3-7 revision cycle."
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
