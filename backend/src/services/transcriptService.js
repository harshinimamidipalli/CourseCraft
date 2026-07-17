/**
 * Fetches transcript for a given YouTube video ID.
 */
const { getSubtitles } = require('youtube-captions-scraper');

/**
 * Fetches transcript for a given YouTube video ID.
 */
async function getTranscript(videoId) {
  try {
    console.log(`🔍 Fetching transcript for video: ${videoId}`);
    
    // Add a strict 4-second timeout. If YouTube rate limits, it hangs forever.
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Transcript fetch timed out")), 4000)
    );

    const captionsPromise = getSubtitles({
      videoID: videoId,
      lang: 'en'
    });
    
    const captions = await Promise.race([captionsPromise, timeoutPromise]);
    
    if (!captions || captions.length === 0) {
      console.warn(`⚠️ Transcript is empty for video: ${videoId}`);
      return null;
    }

    console.log(`✅ Transcript fetched successfully (${captions.length} segments)`);

    const fullText = captions
      .map(part => part.text)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    return fullText.substring(0, 15000);
  } catch (error) {
    console.error(`❌ Transcript Error for ${videoId}:`, error.message);
    return null;
  }
}

module.exports = {
  getTranscript
};
