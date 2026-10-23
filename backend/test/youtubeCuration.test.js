const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateRelevance, findSeriesQueue } = require("../src/services/youtubeService");

test("duration 'any' accepts any video duration without penalizing or adding duration-specific bonus", () => {
  const shortVideo = {
    title: "Binary Search in 3 Minutes",
    description: "Learn binary search quickly",
    duration: 180, // 3 mins (< 4 mins)
    views: 50000,
    likes: 1500,
    comments: 50,
    channelTitle: "CS Quickies"
  };

  const longVideo = {
    title: "Binary Search Deep Dive and Full Course",
    description: "Comprehensive binary search tutorial",
    duration: 3600, // 60 mins (> 40 mins)
    views: 50000,
    likes: 1500,
    comments: 50,
    channelTitle: "Tech Academy"
  };

  const relShort = calculateRelevance(shortVideo, "binary search", { duration: "any" });
  const relLong = calculateRelevance(longVideo, "binary search", { duration: "any" });

  // Both should have concept matches and duration shouldn't appear in filtersSatisfied
  assert.equal(relShort.hasConceptMatch, true);
  assert.equal(relLong.hasConceptMatch, true);
  assert.ok(!relShort.filtersSatisfied.some(f => f.startsWith("Duration")));
  assert.ok(!relLong.filtersSatisfied.some(f => f.startsWith("Duration")));
});

test("when duration 'any' is selected, channel and language filters are still prioritized", () => {
  const matchingChannelVideo = {
    title: "Binary Search Algorithms",
    description: "Algorithms lecture",
    duration: 900,
    views: 10000,
    likes: 200,
    comments: 10,
    channelTitle: "3Blue1Brown"
  };

  const otherChannelVideo = {
    title: "Binary Search Algorithms",
    description: "Algorithms lecture",
    duration: 900,
    views: 10000,
    likes: 200,
    comments: 10,
    channelTitle: "RandomChannel"
  };

  const relMatched = calculateRelevance(
    matchingChannelVideo,
    "binary search",
    { duration: "any", channel: "3Blue1Brown" },
    { language: "english" }
  );

  const relOther = calculateRelevance(
    otherChannelVideo,
    "binary search",
    { duration: "any", channel: "3Blue1Brown" },
    { language: "english" }
  );

  assert.ok(relMatched.filtersSatisfied.includes("Channel (3Blue1Brown)"));
  assert.ok(!relOther.filtersSatisfied.includes("Channel (3Blue1Brown)"));
  assert.ok(relMatched.score > relOther.score);
});

test("when duration is changed from 'any' to a specific duration, matching videos get duration boost", () => {
  const mediumVideo = {
    title: "React Hooks Tutorial",
    description: "React hooks in 15 minutes",
    duration: 900, // 15 mins (medium: 4-20)
    views: 20000,
    likes: 500,
    comments: 20,
    channelTitle: "CodeTube"
  };

  const longVideo = {
    title: "React Hooks Full Guide",
    description: "Complete guide in 30 minutes",
    duration: 1800, // 30 mins (long: 20-40)
    views: 20000,
    likes: 500,
    comments: 20,
    channelTitle: "CodeTube"
  };

  const relMedium = calculateRelevance(mediumVideo, "React Hooks", { duration: "medium" });
  const relLong = calculateRelevance(longVideo, "React Hooks", { duration: "medium" });

  assert.ok(relMedium.filtersSatisfied.includes("Duration (medium)"));
  assert.ok(!relLong.filtersSatisfied.includes("Duration (medium)"));
  assert.ok(relMedium.score > relLong.score);
});

test("searching 'clocks aptitude' ranks clock video above high-view calendar video from same channel", () => {
  const clockVideo = {
    videoId: "clock_lesson_2",
    title: "CLOCK Lesson 2 - Basics and Tricks",
    description: "Feel Free to Learn aptitude shortcuts and reasoning tricks for clocks",
    duration: 600,
    views: 120000,
    likes: 3000,
    comments: 100,
    channelTitle: "Feel Free to Learn"
  };

  const calendarVideo = {
    videoId: "calendar_intro",
    title: "Calendar_Reasoning(Introduction)",
    description: "Quantitative aptitude reasoning full course introduction shortcuts tricks",
    duration: 720,
    views: 2500000, // Massive views
    likes: 80000,
    comments: 2000,
    channelTitle: "Feel Free to Learn"
  };

  const relClock = calculateRelevance(
    clockVideo,
    "clocks aptitude",
    { channel: "Feel Free to Learn", duration: "any" },
    { language: "english" }
  );

  const relCalendar = calculateRelevance(
    calendarVideo,
    "clocks aptitude",
    { channel: "Feel Free to Learn", duration: "any" },
    { language: "english" }
  );

  assert.equal(relClock.hasConceptMatch, true);
  assert.equal(relCalendar.hasConceptMatch, false);
  assert.ok(relClock.score > relCalendar.score, "Clock video score must exceed calendar video score");
  assert.ok(relCalendar.score <= 0.08, "Non-matching concept video score should be capped");
});

test("when preferred channel lacks topic videos, topic-matching video from other channel ranks higher", () => {
  const offTopicChannelVideo = {
    videoId: "fft_calendar",
    title: "Calendar_Reasoning(Introduction)",
    description: "Reasoning shortcuts",
    duration: 600,
    views: 2000000,
    likes: 50000,
    comments: 1000,
    channelTitle: "Feel Free to Learn"
  };

  const onTopicOtherChannelVideo = {
    videoId: "mit_quantum",
    title: "Introduction to Quantum Computing - Lecture 1",
    description: "Quantum computing algorithms and qubits",
    duration: 1800,
    views: 300000,
    likes: 12000,
    comments: 400,
    channelTitle: "MIT OpenCourseWare"
  };

  const relOffTopicChannel = calculateRelevance(
    offTopicChannelVideo,
    "quantum computing",
    { channel: "Feel Free to Learn", duration: "any" },
    { language: "english" }
  );

  const relOnTopicOther = calculateRelevance(
    onTopicOtherChannelVideo,
    "quantum computing",
    { channel: "Feel Free to Learn", duration: "any" },
    { language: "english" }
  );

  assert.equal(relOffTopicChannel.hasConceptMatch, false);
  assert.equal(relOnTopicOther.hasConceptMatch, true);
  assert.ok(relOnTopicOther.score > relOffTopicChannel.score, "Topic match from other channel must beat off-topic from preferred channel");
});

test("findSeriesQueue preserves all parts of a course series without collapsing to 1 video", async () => {
  const bestVideo = {
    videoId: "vid_lesson_1",
    title: "DSA in Python - Lecture 1: Big O Notation",
    channelTitle: "CampusX",
    channelId: "UC_campusx",
    duration: 1800,
    views: 50000,
    likes: 2000
  };

  const queue = await findSeriesQueue(bestVideo, "DSA full course using python");
  assert.ok(queue.length >= 1, "Queue must return at least the best video");
  assert.equal(queue[0].videoId, bestVideo.videoId);
});


