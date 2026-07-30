const { Client } = require('pg');
require('dotenv').config();

async function run() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  
  try {
    await client.connect();
    console.log("Connected to database successfully!");
    
    // Find a course to test
    const courseRes = await client.query(`
      SELECT id, concept, firebase_uid 
      FROM courses 
      LIMIT 1
    `);
    
    if (courseRes.rows.length === 0) {
      console.log("⚠️ No courses found in database to test AI Mentor. Please generate a course first.");
      return;
    }
    
    const course = courseRes.rows[0];
    console.log(`Testing with Course: "${course.concept}" (ID: ${course.id}) for user: ${course.firebase_uid}`);
    
    // Check if there are lectures
    const contentRes = await client.query(`
      SELECT id, title, video_id, notes, quiz
      FROM course_content
      WHERE course_id = $1
    `, [course.id]);
    
    console.log(`Course has ${contentRes.rows.length} lectures.`);
    contentRes.rows.forEach((r, i) => {
      console.log(`  Lecture ${i+1}: "${r.title}" (Notes: ${r.notes ? 'YES' : 'NO'}, Quiz: ${r.quiz ? 'YES' : 'NO'})`);
    });

    // Test importing services
    console.log("Importing mentorService...");
    const mentorService = require("./src/services/mentorService");
    console.log("Successfully imported mentorService.");
    
    // Try building learning analytics
    console.log("Testing getLearningAnalytics...");
    const analytics = await mentorService.getLearningAnalytics(course.id, course.firebase_uid);
    console.log("Analytics output:", JSON.stringify(analytics, null, 2));
    
    // Try initializing vector DB (this embeds all course notes, transcripts, quizzes)
    console.log("Testing initializeCourseVectors (this might take a few seconds to run)...");
    await mentorService.initializeCourseVectors(course.id, course.firebase_uid);
    
    // Verify vector chunks count in DB
    const vecRes = await client.query(`
      SELECT count(*) as count FROM mentor_vectors WHERE course_id = $1
    `, [course.id]);
    console.log(`Total vector chunks in DB: ${vecRes.rows[0].count}`);

    // Try a semantic search
    if (parseInt(vecRes.rows[0].count) > 0) {
      console.log("Testing semanticSearch with a sample query 'Explain basic concepts'...");
      const searchRes = await mentorService.semanticSearch(course.id, "Explain basic concepts", 3);
      console.log(`Found ${searchRes.length} matches:`);
      searchRes.forEach((match, i) => {
        console.log(`  Match ${i+1} (similarity: ${match.similarity.toFixed(4)}):`);
        console.log(`    Metadata: ${JSON.stringify(match.metadata)}`);
        console.log(`    Content snippet: ${match.content.substring(0, 150)}...`);
      });
      
      // Test chat
      console.log("Testing AI Mentor Chat...");
      const chatRes = await mentorService.chat({
        courseId: course.id,
        userId: course.firebase_uid,
        message: "Explain the main topic of this course briefly and tell me where to watch it."
      });
      console.log("AI response text:\n", chatRes.response);
      console.log("AI Citations:\n", JSON.stringify(chatRes.citations, null, 2));
    } else {
      console.log("Skipping search/chat tests since vector count is 0.");
    }
    
  } catch (err) {
    console.error("Test execution failed:", err);
  } finally {
    await client.end();
  }
}

run();
