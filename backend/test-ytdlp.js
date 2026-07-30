const { execSync } = require('child_process');
const fs = require('fs');

async function test() {
  const videoId = "qzWjclCaxeM"; // "Basics of Maths | Complete Speed Time & Distance"
  const url = `https://www.youtube.com/watch?v=${videoId}`;
  const outPath = `${videoId}.mp4`;
  
  if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
  
  try {
    // Download worst video + audio to keep size small and processing fast
    // Format 18 is typically 360p mp4
    console.log("Downloading video...");
    execSync(`python3 -m yt_dlp -f "worst[ext=mp4]" -o "${outPath}" ${url}`, { stdio: 'inherit' });
    console.log("Downloaded successfully! Size:", fs.statSync(outPath).size);
    fs.unlinkSync(outPath);
  } catch(e) {
    console.error("Failed to download", e.message);
  }
}
test();
