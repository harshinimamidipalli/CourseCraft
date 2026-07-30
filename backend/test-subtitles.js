const { Client } = require('pg');
const { getSubtitles } = require('youtube-captions-scraper');
require('dotenv').config();

async function run() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  
  try {
    await client.connect();
    const res = await client.query(`
      SELECT video_id, title 
      FROM course_content 
      LIMIT 1
    `);
    
    if (res.rows.length === 0) {
      console.log("No videos found.");
      return;
    }
    
    const video = res.rows[0];
    console.log(`Fetching subtitles for real course video: "${video.title}" (ID: ${video.video_id})...`);
    
    const captions = await getSubtitles({
      videoID: video.video_id,
      lang: 'en'
    });
    console.log(`Fetched ${captions.length} captions.`);
    if (captions.length > 0) {
      console.log("First 3 captions:", captions.slice(0, 3));
    }
  } catch (err) {
    console.error("Failed:", err.message);
  } finally {
    await client.end();
  }
}

run();
