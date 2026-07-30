const test = require('node:test');
const assert = require('node:assert/strict');
const { getRevisionStatus } = require('../src/utils/revisionScheduler');

test('marks a course due when next revision is in the past and revision is not completed', () => {
  const now = new Date('2026-07-11T12:00:00.000Z');
  const course = {
    next_revision: '2026-07-10T12:00:00.000Z',
    revision_completed: false,
    revision_stage: 1
  };

  const status = getRevisionStatus(course, now);

  assert.equal(status.isDue, true);
  assert.equal(status.dayLabel, 'Day 1');
  assert.equal(status.stage, 1);
  assert.equal(status.completed, false);
});

test('shows a completed state after the final revision cycle', () => {
  const now = new Date('2026-07-11T12:00:00.000Z');
  const course = {
    next_revision: null,
    revision_completed: true,
    revision_stage: 4
  };

  const status = getRevisionStatus(course, now);

  assert.equal(status.completed, true);
  assert.equal(status.isDue, false);
  assert.equal(status.title, 'You will never forget me!');
});

test('treats string "false" as not completed so a past revision date can trigger', () => {
  const now = new Date('2026-07-11T12:00:00.000Z');
  const course = {
    next_revision: '2026-07-10T12:00:00.000Z',
    revision_completed: 'false',
    revision_stage: 1
  };

  const status = getRevisionStatus(course, now);

  assert.equal(status.isDue, true);
  assert.equal(status.completed, false);
});
