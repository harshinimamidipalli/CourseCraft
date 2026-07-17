const { YoutubeTranscript } = require('youtube-transcript');

async function test() {
  try {
    // "Aptitude Made Easy Problems on Boats and Streams Full series" 
    // Let's just try to search for the video id, but we don't have it.
    // Let's test `youtube-transcript` on a known video.
    const res = await YoutubeTranscript.fetchTranscript("dQw4w9WgXcQ");
    console.log(res.slice(0, 5));
  } catch (e) {
    console.error("youtube-transcript Error:", e.message);
  }
}
test();
