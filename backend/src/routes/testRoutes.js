const express = require("express");
const router = express.Router();

const { searchYouTubeVideos } = require("../services/youtubeService");

// Test route
router.get("/test-youtube", async (req, res) => {
  const videos = await searchYouTubeVideos("pointers in C", "english");

  res.json(videos);
});

module.exports = router;