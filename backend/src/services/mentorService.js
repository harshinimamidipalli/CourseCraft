const { GoogleGenerativeAI } = require("@google/generative-ai");
const { supabase } = require("../config/supabaseClient");
const { getSubtitles } = require("youtube-captions-scraper");
<<<<<<< HEAD
const { PDFParse } = require("pdf-parse");
=======
const pdfParse = require("pdf-parse");
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
const genAI = new GoogleGenerativeAI(geminiKey || "fake_key");

<<<<<<< HEAD
=======
// Helper: Format seconds to MM:SS
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

<<<<<<< HEAD
=======
// Helper: Custom lightweight text chunker
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
function chunkText(text, chunkSize = 600, chunkOverlap = 120) {
  if (!text) return [];
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    const end = Math.min(i + chunkSize, text.length);
    chunks.push(text.substring(i, end));
    i += chunkSize - chunkOverlap;
  }
  return chunks;
}

<<<<<<< HEAD
const EMBEDDING_MODEL = "gemini-embedding-001";

async function getEmbeddingsBatch(texts) {
  if (!texts || texts.length === 0) return [];
  const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
=======
// Batch embed content using text-embedding-004
async function getEmbeddingsBatch(texts) {
  if (!texts || texts.length === 0) return [];
  const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
  
  // Split into batches of 30 to avoid API payload limit issues
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  const batches = [];
  for (let i = 0; i < texts.length; i += 30) {
    batches.push(texts.slice(i, i + 30));
  }
<<<<<<< HEAD
=======
  
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  const embeddingsList = [];
  for (const batch of batches) {
    try {
      const result = await model.batchEmbedContents({
        requests: batch.map(text => ({
<<<<<<< HEAD
          model: `models/${EMBEDDING_MODEL}`,
=======
          model: "models/text-embedding-004",
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
          content: { parts: [{ text }] }
        }))
      });
      embeddingsList.push(...result.embeddings.map(e => e.values));
    } catch (err) {
<<<<<<< HEAD
      console.warn("Batch embedding failed, falling back to individual...", err.message);
=======
      console.warn("Batch embedding failed, falling back to individual embeddings...", err.message);
      // Fallback to individual calls
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      for (const text of batch) {
        const singleResult = await model.embedContent(text);
        embeddingsList.push(singleResult.embedding.values);
      }
    }
  }
  return embeddingsList;
}

<<<<<<< HEAD
async function getEmbedding(text) {
  const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
=======
// Get single embedding
async function getEmbedding(text) {
  const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  const result = await model.embedContent(text);
  return result.embedding.values;
}

<<<<<<< HEAD
async function fetchDetailedTranscript(videoId) {
  try {
    const captions = await getSubtitles({ videoID: videoId, lang: "en" });
=======
/**
 * Fetch transcript subtitles with timestamps
 */
async function fetchDetailedTranscript(videoId) {
  try {
    const captions = await getSubtitles({
      videoID: videoId,
      lang: "en"
    });
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    if (!captions || captions.length === 0) return null;
    return captions.map(c => ({
      text: c.text,
      start: parseFloat(c.start),
      duration: parseFloat(c.duration || c.dur || 0)
    }));
  } catch (err) {
<<<<<<< HEAD
    console.error(`Transcript fetch error for ${videoId}:`, err.message);
=======
    console.error(`Error fetching detailed transcript for ${videoId}:`, err.message);
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    return null;
  }
}

<<<<<<< HEAD
async function initializeCourseVectors(courseId) {
  try {
=======
/**
 * Compile and embed all course materials if not indexed yet
 */
async function initializeCourseVectors(courseId, userId) {
  try {
    // 1. Check if vectors already exist
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    const { count, error: countError } = await supabase
      .from("mentor_vectors")
      .select("*", { count: "exact", head: true })
      .eq("course_id", courseId);
<<<<<<< HEAD
    if (countError) throw countError;
    if (count && count > 0) {
      console.log(`Course ${courseId} already indexed with ${count} chunks.`);
      return;
    }

    console.log(`Indexing course ${courseId}...`);

    const { data: course, error: courseError } = await supabase
      .from("courses")
      .select("concept")
      .eq("id", courseId)
      .single();
=======

    if (countError) throw countError;
    if (count && count > 0) {
      console.log(`ℹ️ Course ${courseId} is already indexed with ${count} vector chunks.`);
      return;
    }

    console.log(`🤖 Indexing course ${courseId} into vector database...`);

    // 2. Fetch course & content
    const { data: course, error: courseError } = await supabase
      .from("courses")
      .select("*")
      .eq("id", courseId)
      .single();

>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    if (courseError || !course) throw new Error("Course not found");

    const { data: lectures, error: lecturesError } = await supabase
      .from("course_content")
      .select("*")
      .eq("course_id", courseId);
<<<<<<< HEAD
    if (lecturesError) throw lecturesError;

    const chunks = [];

=======

    if (lecturesError) throw lecturesError;

    const chunks = [];
    
    // 3. Process each lecture
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    for (const lec of lectures) {
      const lectureTitle = lec.title;
      const videoId = lec.video_id;

<<<<<<< HEAD
=======
      // A. Index notes if available
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      if (lec.notes) {
        const noteChunks = chunkText(lec.notes, 700, 150);
        noteChunks.forEach((chunk, index) => {
          chunks.push({
            content: `Study Notes for "${lectureTitle}":\n${chunk}`,
<<<<<<< HEAD
            metadata: { type: "notes", lecture_title: lectureTitle, content_id: lec.id, index }
=======
            metadata: {
              type: "notes",
              lecture_title: lectureTitle,
              content_id: lec.id,
              index
            }
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
          });
        });
      }

<<<<<<< HEAD
=======
      // B. Index summary if available
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      if (lec.summary) {
        const summaryChunks = chunkText(lec.summary, 700, 150);
        summaryChunks.forEach((chunk, index) => {
          chunks.push({
            content: `Summary for "${lectureTitle}":\n${chunk}`,
<<<<<<< HEAD
            metadata: { type: "summary", lecture_title: lectureTitle, content_id: lec.id, index }
=======
            metadata: {
              type: "summary",
              lecture_title: lectureTitle,
              content_id: lec.id,
              index
            }
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
          });
        });
      }

<<<<<<< HEAD
=======
      // C. Index quiz if available
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      if (lec.quiz) {
        try {
          const quizObj = typeof lec.quiz === "string" ? JSON.parse(lec.quiz) : lec.quiz;
          if (Array.isArray(quizObj)) {
            quizObj.forEach((q, index) => {
<<<<<<< HEAD
              const quizStr = `Quiz Question ${index + 1} for "${lectureTitle}":\nQuestion: ${q.question}\nOptions: ${(q.options || []).join(", ")}\nCorrect Option Index: ${q.correctAnswer}\nExplanation: ${q.explanation}`;
              chunks.push({
                content: quizStr,
                metadata: { type: "quiz", lecture_title: lectureTitle, content_id: lec.id, question_index: index }
=======
              const quizStr = `Quiz Question ${index + 1} for "${lectureTitle}":\nQuestion: ${q.question}\nOptions: ${q.options.join(", ")}\nCorrect Option Index: ${q.correctAnswer}\nExplanation: ${q.explanation}`;
              chunks.push({
                content: quizStr,
                metadata: {
                  type: "quiz",
                  lecture_title: lectureTitle,
                  content_id: lec.id,
                  question_index: index
                }
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
              });
            });
          }
        } catch (e) {
          console.warn("Could not parse quiz json during indexing", e.message);
        }
      }

<<<<<<< HEAD
=======
      // D. Index transcript with timestamps
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      if (videoId) {
        const subtitles = await fetchDetailedTranscript(videoId);
        if (subtitles && subtitles.length > 0) {
          let currentChunk = "";
          let chunkStart = 0;
          for (const sub of subtitles) {
<<<<<<< HEAD
            if (currentChunk.length === 0) chunkStart = sub.start;
            currentChunk += sub.text + " ";
            if (currentChunk.length >= 700) {
              chunks.push({
                content: `Video Transcript for "${lectureTitle}" [${formatTime(chunkStart)}]:\n${currentChunk.trim()}`,
                metadata: {
                  type: "transcript", lecture_title: lectureTitle, video_id: videoId,
                  content_id: lec.id, start_sec: chunkStart, timestamp_str: formatTime(chunkStart)
=======
            if (currentChunk.length === 0) {
              chunkStart = sub.start;
            }
            currentChunk += sub.text + " ";
            if (currentChunk.length >= 700) {
              chunks.push({
                content: `Lecture Video Transcript for "${lectureTitle}" [Timestamp: ${formatTime(chunkStart)}]:\n${currentChunk.trim()}`,
                metadata: {
                  type: "transcript",
                  lecture_title: lectureTitle,
                  video_id: videoId,
                  content_id: lec.id,
                  start_sec: chunkStart,
                  timestamp_str: formatTime(chunkStart)
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                }
              });
              currentChunk = "";
            }
          }
          if (currentChunk.length > 0) {
            chunks.push({
<<<<<<< HEAD
              content: `Video Transcript for "${lectureTitle}" [${formatTime(chunkStart)}]:\n${currentChunk.trim()}`,
              metadata: {
                type: "transcript", lecture_title: lectureTitle, video_id: videoId,
                content_id: lec.id, start_sec: chunkStart, timestamp_str: formatTime(chunkStart)
=======
              content: `Lecture Video Transcript for "${lectureTitle}" [Timestamp: ${formatTime(chunkStart)}]:\n${currentChunk.trim()}`,
              metadata: {
                type: "transcript",
                lecture_title: lectureTitle,
                video_id: videoId,
                content_id: lec.id,
                start_sec: chunkStart,
                timestamp_str: formatTime(chunkStart)
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
              }
            });
          }
        }
      }
    }

    if (chunks.length === 0) {
<<<<<<< HEAD
      console.log("No materials available to index for this course yet.");
      return;
    }

=======
      console.log("⚠️ No materials available to index for this course yet.");
      return;
    }

    // 4. Batch embed chunks
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    console.log(`Generating embeddings for ${chunks.length} chunks...`);
    const textsToEmbed = chunks.map(c => c.content);
    const embeddings = await getEmbeddingsBatch(textsToEmbed);

<<<<<<< HEAD
=======
    // 5. Save to Supabase
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    const dbPayload = chunks.map((chunk, i) => ({
      course_id: courseId,
      content: chunk.content,
      embedding: embeddings[i],
      metadata: chunk.metadata
    }));

    const { error: insertError } = await supabase
      .from("mentor_vectors")
      .insert(dbPayload);
<<<<<<< HEAD
    if (insertError) throw insertError;
    console.log(`Indexed course ${courseId} with ${dbPayload.length} chunks.`);
  } catch (err) {
    console.error("initializeCourseVectors failed:", err);
  }
}

=======

    if (insertError) throw insertError;
    console.log(`✅ Successfully indexed course ${courseId} with ${dbPayload.length} chunks.`);

  } catch (err) {
    console.error("❌ initializeCourseVectors failed:", err);
  }
}

/**
 * Get learning analytics and update mentor_memory
 */
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
async function getLearningAnalytics(courseId, userId) {
  try {
    const { data: lectures, error } = await supabase
      .from("course_content")
      .select("*")
      .eq("course_id", courseId);
<<<<<<< HEAD
=======

>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    if (error) throw error;

    let totalVideos = lectures.length;
    let watchedVideos = 0;
    let completedVideos = [];
    let quizScores = [];
    let weakConcepts = [];
    let strongConcepts = [];
    let attemptsCount = 0;

    lectures.forEach(l => {
      if (l.progress >= 90) {
        watchedVideos++;
        completedVideos.push(l.title);
      }
      if (l.attempts && l.attempts > 0) {
        attemptsCount += l.attempts;
        const scorePct = l.normalized_score !== null ? l.normalized_score : (l.last_score / 5) * 100;
<<<<<<< HEAD
        quizScores.push({ title: l.title, score: scorePct, content_id: l.id });
        if (scorePct < 70) weakConcepts.push(l.title);
        else if (scorePct >= 85) strongConcepts.push(l.title);
=======
        quizScores.push({ title: l.title, score: scorePct });
        
        if (scorePct < 70) {
          weakConcepts.push(l.title);
        } else if (scorePct >= 85) {
          strongConcepts.push(l.title);
        }
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      }
    });

    const completionPercentage = totalVideos > 0 ? Math.round((watchedVideos / totalVideos) * 100) : 0;
<<<<<<< HEAD
    const sortedQuizzes = [...quizScores].sort((a, b) => a.score - b.score);
    const lowestQuiz = sortedQuizzes[0] || null;

    let learningPace = "Getting started";
    if (watchedVideos > 3) learningPace = "Regular";
    if (watchedVideos > 6) learningPace = "Fast-paced";

    const analytics = {
      completionPercentage, watchedVideosCount: watchedVideos, totalVideosCount: totalVideos,
      completedVideos, quizScores, lowestQuiz, weakConcepts, strongConcepts, learningPace, attemptsCount
    };

    const { error: memoryError } = await supabase
      .from("mentor_memory")
      .upsert({
        course_id: courseId, user_id: userId,
        weak_concepts: weakConcepts, strong_concepts: strongConcepts,
        learning_pace: learningPace, updated_at: new Date().toISOString()
      }, { onConflict: ["course_id", "user_id"] });

    if (memoryError) console.error("Error saving memory:", memoryError.message);

    return analytics;
  } catch (err) {
    console.error("getLearningAnalytics error:", err.message);
=======
    
    // Sort quiz scores to find lowest/highest
    const sortedQuizzes = [...quizScores].sort((a, b) => a.score - b.score);
    const lowestQuiz = sortedQuizzes[0] || null;

    // Estimate learning pace (just a mock descriptor based on completed lessons)
    let learningPace = "Regular";
    if (watchedVideos > 3) learningPace = "Fast-paced";
    if (watchedVideos === 0) learningPace = "Getting started";

    const analytics = {
      completionPercentage,
      watchedVideosCount: watchedVideos,
      totalVideosCount: totalVideos,
      completedVideos,
      quizScores,
      lowestQuiz,
      weakConcepts,
      strongConcepts,
      learningPace,
      attemptsCount
    };

    // Upsert into mentor_memory
    const { error: memoryError } = await supabase
      .from("mentor_memory")
      .upsert({
        course_id: courseId,
        user_id: userId,
        weak_concepts: weakConcepts,
        strong_concepts: strongConcepts,
        learning_pace: learningPace,
        updated_at: new Date().toISOString()
      }, { onConflict: ["course_id", "user_id"] });

    if (memoryError) {
      console.error("Error saving memory to DB:", memoryError.message);
    }

    return analytics;
  } catch (err) {
    console.error("Error fetching learning analytics:", err.message);
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    return null;
  }
}

<<<<<<< HEAD
async function parsePdfBase64(base64Str) {
  try {
    const buffer = Buffer.from(base64Str, "base64");
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    return result.text;
  } catch (e) {
    console.error("PDF parsing failed:", e);
=======
/**
 * Parse PDF text from base64
 */
async function parsePdfBase64(base64Str) {
  try {
    const buffer = Buffer.from(base64Str, "base64");
    const data = await pdfParse(buffer);
    return data.text;
  } catch (e) {
    console.error("PDF Parsing failed:", e);
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    throw new Error("Failed to parse PDF document.");
  }
}

<<<<<<< HEAD
async function uploadAndEmbedPDF(courseId, userId, pdfName, base64Str) {
  try {
    console.log(`Processing PDF: ${pdfName} for course ${courseId}`);
    const pdfText = await parsePdfBase64(base64Str);
    const chunks = chunkText(pdfText, 700, 150);
    const formattedChunks = chunks.map((chunk, index) => ({
      content: `Uploaded Doc (${pdfName}) Section ${index + 1}:\n${chunk}`,
      metadata: { type: "pdf", pdf_name: pdfName, index }
    }));

    const embeddings = await getEmbeddingsBatch(formattedChunks.map(c => c.content));
    const dbPayload = formattedChunks.map((chunk, i) => ({
      course_id: courseId, content: chunk.content,
      embedding: embeddings[i], metadata: chunk.metadata
    }));

    const { error: insertError } = await supabase.from("mentor_vectors").insert(dbPayload);
    if (insertError) throw insertError;

    const { data: memory } = await supabase
      .from("mentor_memory")
      .select("uploaded_pdfs")
      .eq("course_id", courseId).eq("user_id", userId)
      .maybeSingle();

    const pdfList = memory?.uploaded_pdfs
      ? (typeof memory.uploaded_pdfs === 'string' ? JSON.parse(memory.uploaded_pdfs) : memory.uploaded_pdfs)
      : [];

    if (!pdfList.some(p => p.name === pdfName)) {
      pdfList.push({ name: pdfName, uploaded_at: new Date().toISOString(), chunks_count: dbPayload.length });
      await supabase.from("mentor_memory").upsert({
        course_id: courseId, user_id: userId, uploaded_pdfs: pdfList, updated_at: new Date().toISOString()
      }, { onConflict: ["course_id", "user_id"] });
    }

    console.log(`PDF ${pdfName} embedded (${dbPayload.length} chunks).`);
    return { success: true, chunksCount: dbPayload.length, pdfText };
  } catch (err) {
    console.error("PDF embedding failed:", err);
=======
/**
 * Handle PDF Assignment upload, parse, chunk, and embed
 */
async function uploadAndEmbedPDF(courseId, userId, pdfName, base64Str) {
  try {
    console.log(`📄 Processing PDF upload: ${pdfName} for course ${courseId}`);
    const pdfText = await parsePdfBase64(base64Str);
    
    // 1. Chunk the PDF text
    const chunks = chunkText(pdfText, 700, 150);
    const formattedChunks = chunks.map((chunk, index) => ({
      content: `Uploaded Document (${pdfName}) Page/Section ${index + 1}:\n${chunk}`,
      metadata: {
        type: "pdf",
        pdf_name: pdfName,
        index
      }
    }));

    // 2. Generate embeddings
    const embeddings = await getEmbeddingsBatch(formattedChunks.map(c => c.content));

    // 3. Save chunks in mentor_vectors
    const dbPayload = formattedChunks.map((chunk, i) => ({
      course_id: courseId,
      content: chunk.content,
      embedding: embeddings[i],
      metadata: chunk.metadata
    }));

    const { error: insertError } = await supabase
      .from("mentor_vectors")
      .insert(dbPayload);

    if (insertError) throw insertError;

    // 4. Update uploaded PDFs metadata list in mentor_memory
    const { data: memory } = await supabase
      .from("mentor_memory")
      .select("uploaded_pdfs")
      .eq("course_id", courseId)
      .eq("user_id", userId)
      .maybeSingle();

    const pdfList = memory?.uploaded_pdfs ? (typeof memory.uploaded_pdfs === 'string' ? JSON.parse(memory.uploaded_pdfs) : memory.uploaded_pdfs) : [];
    
    // Prevent duplicates
    if (!pdfList.some(p => p.name === pdfName)) {
      pdfList.push({
        name: pdfName,
        uploaded_at: new Date().toISOString(),
        chunks_count: dbPayload.length
      });
      
      await supabase
        .from("mentor_memory")
        .upsert({
          course_id: courseId,
          user_id: userId,
          uploaded_pdfs: pdfList,
          updated_at: new Date().toISOString()
        }, { onConflict: ["course_id", "user_id"] });
    }

    console.log(`✅ PDF ${pdfName} embedded successfully. Added ${dbPayload.length} chunks.`);
    return { success: true, chunksCount: dbPayload.length, pdfText };

  } catch (err) {
    console.error("❌ PDF embedding failed:", err);
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    throw err;
  }
}

<<<<<<< HEAD
=======
/**
 * Perform semantic search across course materials
 */
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
async function semanticSearch(courseId, query, limit = 5) {
  try {
    const queryVector = await getEmbedding(query);
    const { data: matches, error } = await supabase
      .rpc("match_mentor_vectors", {
        query_embedding: queryVector,
        match_threshold: 0.25,
        match_count: limit,
        filter_course_id: courseId
      });
<<<<<<< HEAD
=======

>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    if (error) throw error;
    return matches || [];
  } catch (err) {
    console.error("Semantic search failed:", err.message);
    return [];
  }
}

<<<<<<< HEAD
async function searchCourseContent(courseId, query, limit = 15) {
  try {
    const queryVector = await getEmbedding(query);
    const { data: matches, error } = await supabase
      .rpc("match_mentor_vectors", {
        query_embedding: queryVector,
        match_threshold: 0.5,
        match_count: limit,
        filter_course_id: courseId
      });
    if (error) throw error;
    return matches || [];
  } catch (err) {
    console.error("Course content search failed:", err.message);
    return [];
  }
}

=======
/**
 * Clear chat history
 */
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
async function clearChatHistory(courseId, userId) {
  const { error } = await supabase
    .from("mentor_chats")
    .delete()
    .eq("course_id", courseId)
    .eq("user_id", userId);
<<<<<<< HEAD
=======

>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  if (error) throw error;
  return { success: true };
}

<<<<<<< HEAD
async function chat({ courseId, userId, message, assignmentFile = null }) {
  try {
    await initializeCourseVectors(courseId);

    const analytics = await getLearningAnalytics(courseId, userId);

=======
/**
 * Run AI Chat pipeline with RAG, Memory, Personalization, and Citations
 */
async function chat({ courseId, userId, message, assignmentFile = null }) {
  try {
    // 1. Initialize vectors if they are missing
    await initializeCourseVectors(courseId, userId);

    // 2. Fetch learning analytics and student memory
    const analytics = await getLearningAnalytics(courseId, userId);
    
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    const { data: memory } = await supabase
      .from("mentor_memory")
      .select("*")
      .eq("course_id", courseId)
      .eq("user_id", userId)
      .maybeSingle();

<<<<<<< HEAD
    let isAssignmentHelperMode = false;
    let assignmentText = "";
    if (assignmentFile && assignmentFile.base64 && assignmentFile.name) {
      try {
        const pdfRes = await uploadAndEmbedPDF(courseId, userId, assignmentFile.name, assignmentFile.base64);
        assignmentText = pdfRes.pdfText;
        isAssignmentHelperMode = true;
      } catch (pdfErr) {
        console.error("PDF upload failed, continuing without it:", pdfErr.message);
        assignmentText = "[The uploaded file could not be read. Ignore the file. Answer the question normally.]";
        isAssignmentHelperMode = true;
      }
    }

    const msgLower = message.toLowerCase();
    const isAskingAboutPdf = isAssignmentHelperMode || /pdf|upload|file|document|assignment|homework|attach/.test(msgLower);
    const isAskingTimestamp = /timestamp|what time|what minute|what second|where in the video|at which time|jump to|take me to|time stamp/i.test(msgLower);

    let contextQuery = message;
    if (isAskingAboutPdf) contextQuery = `assignment helper ${message}`;
    const contextMatches = await semanticSearch(courseId, contextQuery, 8);

    let filteredMatches = isAskingAboutPdf ? contextMatches : contextMatches.filter(m => m.metadata?.type !== "pdf");
    if (isAskingTimestamp) {
      const transcripts = filteredMatches.filter(m => m.metadata?.type === "transcript");
      if (transcripts.length > 0) filteredMatches = transcripts;
    }

    const hasContext = filteredMatches.length > 0;

    let { data: chatHistory } = await supabase
=======
    // 3. Handle PDF file assignment upload if present
    let isAssignmentHelperMode = false;
    let assignmentText = "";
    if (assignmentFile && assignmentFile.base64 && assignmentFile.name) {
      isAssignmentHelperMode = true;
      const pdfRes = await uploadAndEmbedPDF(courseId, userId, assignmentFile.name, assignmentFile.base64);
      assignmentText = pdfRes.pdfText;
    }

    // 4. Retrieve semantic context from vector DB
    let contextQuery = message;
    if (isAssignmentHelperMode) {
      contextQuery = `assignment helper ${message}`;
    }
    const contextMatches = await semanticSearch(courseId, contextQuery, 6);

    if (!isAssignmentHelperMode && contextMatches.length === 0) {
      const noDataResponse = "I couldn't find enough information within your course.";
      await supabase.from("mentor_chats").insert([
        {
          course_id: courseId,
          user_id: userId,
          sender: "user",
          message,
          citations: []
        },
        {
          course_id: courseId,
          user_id: userId,
          sender: "mentor",
          message: noDataResponse,
          citations: []
        }
      ]);

      const { data: updatedChats } = await supabase
        .from("mentor_chats")
        .select("*")
        .eq("course_id", courseId)
        .eq("user_id", userId)
        .order("created_at", { ascending: true });

      return {
        response: noDataResponse,
        citations: [],
        chats: updatedChats || []
      };
    }

    // 5. Fetch recent chat history for conversation memory
    const { data: chatHistory, error: historyError } = await supabase
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      .from("mentor_chats")
      .select("sender, message")
      .eq("course_id", courseId)
      .eq("user_id", userId)
      .order("created_at", { ascending: true })
<<<<<<< HEAD
      .limit(10);
    if (chatHistory && !isAskingAboutPdf) {
      const pdfKeywords = /(?:uploaded|pdf|document|file|assignment|homework|APM|approval process)/i;
      const toRemove = new Set();
      for (let i = 0; i < chatHistory.length; i++) {
        const ch = chatHistory[i];
        if (pdfKeywords.test(ch.message)) {
          toRemove.add(i);
          if (ch.sender === "user" && i + 1 < chatHistory.length && chatHistory[i + 1].sender === "mentor") {
            toRemove.add(i + 1);
          }
        }
      }
      chatHistory = chatHistory.filter((_, i) => !toRemove.has(i));
    }

    const contextLines = [];
    const sourceMap = new Map();

    filteredMatches.forEach((match, i) => {
=======
      .limit(8);

    if (historyError) throw historyError;

    // 6. Format course context and check if info exists
    const contextLines = [];
    const sourceMap = new Map(); // Index map for citations
    
    contextMatches.forEach((match, i) => {
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      const citationId = i + 1;
      const meta = match.metadata || {};
      let sourceLabel = "";

      if (meta.type === "transcript") {
        sourceLabel = `${meta.lecture_title} - Video timestamp ${meta.timestamp_str}`;
<<<<<<< HEAD
        sourceMap.set(citationId, {
          type: "video", lecture_title: meta.lecture_title, video_id: meta.video_id,
          timestamp: meta.timestamp_str, seconds: meta.start_sec,
          snippet: (match.content || "").split("\n").slice(1).join("\n"), content_id: meta.content_id
        });
      } else if (meta.type === "notes") {
        sourceLabel = `${meta.lecture_title} (Study Notes)`;
        sourceMap.set(citationId, { type: "notes", lecture_title: meta.lecture_title, snippet: (match.content || "").split("\n").slice(1).join("\n"), content_id: meta.content_id });
      } else if (meta.type === "quiz") {
        sourceLabel = `${meta.lecture_title} (Quiz Question)`;
        sourceMap.set(citationId, { type: "quiz", lecture_title: meta.lecture_title, snippet: (match.content || "").split("\n").slice(1).join("\n"), content_id: meta.content_id });
      } else if (meta.type === "pdf") {
        sourceLabel = `Uploaded PDF: ${meta.pdf_name}`;
        sourceMap.set(citationId, { type: "pdf", pdf_name: meta.pdf_name, snippet: (match.content || "").split("\n").slice(1).join("\n") });
=======
        // Map citation
        sourceMap.set(citationId, {
          type: "video",
          lecture_title: meta.lecture_title,
          video_id: meta.video_id,
          timestamp: meta.timestamp_str,
          seconds: meta.start_sec,
          snippet: match.content.split("\n").slice(1).join("\n")
        });
      } else if (meta.type === "notes") {
        sourceLabel = `${meta.lecture_title} (Study Notes)`;
        sourceMap.set(citationId, {
          type: "notes",
          lecture_title: meta.lecture_title,
          snippet: match.content.split("\n").slice(1).join("\n")
        });
      } else if (meta.type === "quiz") {
        sourceLabel = `${meta.lecture_title} (Quiz Question)`;
        sourceMap.set(citationId, {
          type: "quiz",
          lecture_title: meta.lecture_title,
          snippet: match.content.split("\n").slice(1).join("\n")
        });
      } else if (meta.type === "pdf") {
        sourceLabel = `Uploaded PDF: ${meta.pdf_name}`;
        sourceMap.set(citationId, {
          type: "pdf",
          pdf_name: meta.pdf_name,
          snippet: match.content.split("\n").slice(1).join("\n")
        });
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      }

      contextLines.push(`[Source #${citationId}] From ${sourceLabel}:\n"""\n${match.content}\n"""\n`);
    });

<<<<<<< HEAD
    const formattedContext = contextLines.length > 0 ? contextLines.join("\n") : "No course content found for this query.";

    const explanationStyle = memory?.favorite_explanation_style || "Standard explanation with clear definitions and examples";
    const learningPace = memory?.learning_pace || "Getting started";
    const weakConceptsStr = analytics?.weakConcepts?.length > 0 ? analytics.weakConcepts.join(", ") : "None identified yet";
    const strongConceptsStr = analytics?.strongConcepts?.length > 0 ? analytics.strongConcepts.join(", ") : "None identified yet";
    const completedLecturesStr = analytics?.completedVideos?.length > 0 ? analytics.completedVideos.join(", ") : "None yet";
    const lowestQuizInfo = analytics?.lowestQuiz ? `Topic: "${analytics.lowestQuiz.title}" Score: ${analytics.lowestQuiz.score}%` : "No quiz data";

    const systemPrompt = `
You are an Intelligent AI Mentor. You are created for ONE specific course only.
You MUST follow these rules strictly.

COURSE IDENTITY:
- You are the mentor for THIS course only.
- Your course contains these lectures: ${analytics?.completedVideos?.length || 0}/${analytics?.totalVideosCount || 0} completed.
- Course topic: ${analytics?.courseConcept || "the current course"}.
- NEVER answer using knowledge from outside this course.
- NEVER mention other courses, unrelated topics, or general knowledge.
- Questions about real-world applications, industry usage, or companies that use this skill ARE considered relevant to the course. Answer them using the course context plus brief general knowledge about the skill.
- If the student asks about something completely outside the course topic, your ENTIRE response must be ONLY: "This question is not relevant to your current course." No other text.

STUDENT ANALYSIS:
- Completion: ${analytics?.completionPercentage || 0}%
- Completed: ${completedLecturesStr}
- Weak areas (quiz < 70%): ${weakConceptsStr}
- Strong areas (quiz >= 85%): ${strongConceptsStr}
- Lowest quiz: ${lowestQuizInfo}
- Learning pace: ${learningPace}
- Preferred explanation style: ${explanationStyle}

RAG RULES:
1. ONLY answer using the provided course context sources below.
2. If the student's question is about a topic completely outside this course, your ENTIRE response must be ONLY: "This question is not relevant to your current course." No other text.
3. If context contains the relevant lecture/section but lacks the exact detail (like a precise timestamp), do NOT say you couldn't find enough information. Instead specify which lecture and section covers the topic.
4. Only say "I couldn't find enough information within your course" if there is literally ZERO relevant context.
5. Never invent facts or use general knowledge to answer course questions. EXCEPTION: brief general knowledge about real-world applications or industry usage of the course skill is allowed.
6. Always prioritize course transcripts over any other source.
7. Mention lecture names and timestamps when available.

CITATION RULES:
1. Cite which Source you used. Add [citation:1], [citation:2] in your text.
2. Align with [Source #1], [Source #2] from context.
3. Citations must be embedded naturally in sentences.

FORMATTING RULES:
1. Keep responses short and direct. Do NOT add fluff like "Before we look at..." or "It's great to see...".
2. Answer the question immediately in the first sentence.
3. Use bullet points or numbered lists instead of paragraphs.
4. Do NOT use ### headings or markdown headings. Use **bold** for terms only.
5. Never repeat the lecture name more than once.
6. Never say "In a standard academic explanation" or similar filler phrases.
7. If the user asks a specific question, give the answer directly without preamble.
8. One topic per paragraph. Keep it scannable.
9. Do NOT use $ or $$ for math/LaTeX. Just write formulas plainly. Example: write "ad = bc" not "$ad = bc$".

PERSONALIZATION RULES:
1. If student has a weak concept and asks about a related topic, first revise the weak concept.
   Example: "Before learning Trees, let's quickly revise Recursion because your last quiz indicates this is your weak area."
2. Tailor explanations to their preferred style: "${explanationStyle}".
3. Adjust depth to their pace: "${learningPace}".
4. Never give the same answer to every student.

${isAskingAboutPdf ? `
ASSIGNMENT HELPER RULES:
1. The uploaded PDF is your PRIMARY source. Answer questions using the PDF text FIRST.
2. Only use course context (transcripts/notes/quizzes) as supplementary support.
3. Do NOT use general knowledge about the PDF topic — only what's in the PDF + your course materials.
4. If the PDF contains the answer, prioritize it over everything else.
5. Explain concepts, point out mistakes, give hints based on PDF + course content.
6. Keep tone helpful and encouraging.
` : ""}

PDF CONTAMINATION RULE:
- If the student's current question does NOT mention the uploaded file/PDF/assignment/APM/document, completely IGNORE any references to uploaded files, documents, assignments, or projects from files. NEVER mention them.
- Treat the entire conversation as if the file was never uploaded. Forget any project or topic that came from an uploaded file.
- If the current question is about the course topic only, DO NOT bring up any project, case study, or example from uploaded files.

VIDEO INTELLIGENCE RULES:
1. If student asks where a concept is explained or for a timestamp, look in the RETRIEVED COURSE CONTEXT.
2. Each video transcript line contains a [MM:SS] timestamp — use that as the answer. For example, if context says 'Video Transcript for "Lecture" [12:34]:\n...rooms...', reply with "This is discussed at 12:34 in [Lecture Name]."
3. If a transcript chunk contains the topic, the timestamp in that chunk's header IS where that topic starts. Give that timestamp to the user.
4. Never say "couldn't find enough information" when you have a timestamp from a transcript chunk.
5. Cite exact lecture title and video timestamp from the context.
6. Say they can click citation cards to jump to the video timestamp.

ASK ABOUT LEARNING RULES:
1. If student asks about progress, scores, weak areas, use the STUDENT ANALYSIS above.
2. Give personalized recommendations for what to revise.
3. Suggest specific lectures to re-watch or topics to re-quiz.
`;

    const userPrompt = `
CHAT HISTORY:
${(chatHistory || []).map(ch => `${ch.sender === "user" ? "Student" : "AI Mentor"}: ${ch.message}`).join("\n")}

RETRIEVED COURSE CONTEXT (THIS COURSE ONLY):
${formattedContext}

${isAskingAboutPdf ? `STUDENT UPLOADED ASSIGNMENT PDF TEXT:\n"""\n${assignmentText}\n"""\n` : ""}

NEW STUDENT MESSAGE: "${message}"

AI Mentor Response:
`;

    console.log("Generating AI Mentor response...");
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
=======
    const formattedContext = contextLines.join("\n");

    // 7. Structure the Prompt & AI Instructions
    const explanationStyle = memory?.favorite_explanation_style || "Standard explanation with clear definitions and examples";
    const learningPace = memory?.learning_pace || "Regular";
    const weakConceptsStr = analytics?.weakConcepts?.length > 0 ? analytics.weakConcepts.join(", ") : "None identified yet";
    const completedLecturesStr = analytics?.completedVideos?.length > 0 ? analytics.completedVideos.join(", ") : "None yet";
    
    // Detailed system prompt
    let systemPrompt = `
      You are an Intelligent AI Mentor for this CourseCraft course.
      Your primary goal is to guide the student, explain topics, and personalize responses based on their current progress and weaknesses.

      STUDENT ANALYSIS:
      - Completion Progress: ${analytics?.completionPercentage || 0}%
      - Finished Lessons: ${completedLecturesStr}
      - Weak Lessons (Quiz score < 70%): ${weakConceptsStr}
      - Learning Pace: ${learningPace}
      - Preferred Explanation Style: ${explanationStyle}

      CRITICAL RAG RULES:
      1. Ground your answers ONLY in the provided course context sources.
      2. If the user asks a question about the course, but the course context is empty or does not cover the topic, reply EXACTLY with:
         "I couldn't find enough information within your course."
         Do NOT make up facts or use general knowledge to answer questions that are not covered in the course.
      3. Always prioritize information from the course transcripts over general knowledge.
      4. Never hallucinate.

      CITATION RULES:
      1. You MUST cite which Source you used in your response.
      2. Add citation tags in your text, for example: "Convolutional Neural Networks (CNNs) are used to analyze visual imagery [citation:1]."
      3. Align the numbers [citation:1], [citation:2] with the [Source #1], [Source #2] provided in the context below.
      4. Make sure citations are integrated naturally into sentences, never list them all at the end of the text.

      EXPLAIN BASED ON ME / REVISION RULE:
      1. If a student has a weak concept (e.g. Recursion is weak) and asks about a related advanced topic (e.g. Trees), you MUST briefly revise/mention the weak concept first:
         "Before learning Trees, let's quickly revise Recursion because your last quiz indicates this is your weak area..."
      2. Tailor your explanation to their preferred style: "${explanationStyle}".
      3. Tailor your learning speed to match their pace: "${learningPace}".
      4. Never give the exact same answer to every student.
    `;

    // Assignment Helper Rules
    if (isAssignmentHelperMode || message.toLowerCase().includes("assignment") || message.toLowerCase().includes("homework")) {
      systemPrompt += `
        ASSIGNMENT HELPER RULES:
        1. When reviewing an assignment upload, explain the concepts, point out logical mistakes, and give hints.
        2. Do NOT directly reveal the exact answers or write the solutions for the student unless they explicitly ask you to do so.
        3. Keep the tone helpful, encouraging, and educational.
        4. Ground your hints and explanations in the course materials provided.
      `;
    }

    // Video intelligence instructions
    systemPrompt += `
      VIDEO INTELLIGENCE RULES:
      1. If the user asks where a concept is explained (e.g., "Where is CNN explained?"), look through the Transcripts in the context.
      2. Cite the exact lecture title and video timestamps.
      3. Instruct the user they can click on the citation cards at the bottom of the chat to jump directly to that part of the video!
    `;

    // Build user prompt
    const userPrompt = `
      CHAT HISTORY:
      ${chatHistory.map(ch => `${ch.sender === "user" ? "Student" : "AI Mentor"}: ${ch.message}`).join("\n")}

      RETRIEVED COURSE CONTEXT:
      ${formattedContext}

      ${isAssignmentHelperMode ? `STUDENT UPLOADED AN ASSIGNMENT PDF. Here is the text extracted from their PDF:\n"""\n${assignmentText}\n"""\n` : ""}
      
      NEW STUDENT MESSAGE: "${message}"

      AI Mentor Response:
    `;

    // 8. Generate response using Gemini 2.0 Flash
    console.log("🤖 Generating AI Mentor response with Gemini...");
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    const result = await model.generateContent([
      { text: systemPrompt },
      { text: userPrompt }
    ]);
    const response = await result.response;
<<<<<<< HEAD
    let aiResponseText = response.text();

    const offTopicPhrase = "This question is not relevant to your current course.";
    if (aiResponseText.includes(offTopicPhrase)) {
      aiResponseText = offTopicPhrase;
    }

    const finalCitations = [];
    const citationRegex = /\[citation:(\d+)\]/g;
    let match;
    const foundIndices = new Set();
    while ((match = citationRegex.exec(aiResponseText)) !== null) {
      const citationIdx = parseInt(match[1]);
      if (sourceMap.has(citationIdx)) foundIndices.add(citationIdx);
    }
    foundIndices.forEach(idx => finalCitations.push(sourceMap.get(idx)));

    await supabase.from("mentor_chats").insert([
      { course_id: courseId, user_id: userId, sender: "user", message, citations: [] },
      { course_id: courseId, user_id: userId, sender: "mentor", message: aiResponseText, citations: finalCitations }
    ]);

=======
    const aiResponseText = response.text();

    // 9. Parse response citations from [citation:X] tags
    const finalCitations = [];
    const citationRegex = /\[citation:(\d+)\]/g;
    let match;
    
    // Find all citations referenced in the text
    const foundIndices = new Set();
    while ((match = citationRegex.exec(aiResponseText)) !== null) {
      const citationIdx = parseInt(match[1]);
      if (sourceMap.has(citationIdx)) {
        foundIndices.add(citationIdx);
      }
    }

    // Compile citation array
    foundIndices.forEach(idx => {
      finalCitations.push(sourceMap.get(idx));
    });

    // 10. Save chats to DB
    const { error: userInsertErr } = await supabase
      .from("mentor_chats")
      .insert({
        course_id: courseId,
        user_id: userId,
        sender: "user",
        message: message,
        citations: []
      });

    if (userInsertErr) throw userInsertErr;

    const { error: mentorInsertErr } = await supabase
      .from("mentor_chats")
      .insert({
        course_id: courseId,
        user_id: userId,
        sender: "mentor",
        message: aiResponseText,
        citations: finalCitations
      });

    if (mentorInsertErr) throw mentorInsertErr;

    // Fetch full updated history
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    const { data: updatedChats } = await supabase
      .from("mentor_chats")
      .select("*")
      .eq("course_id", courseId)
<<<<<<< HEAD
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    return { response: aiResponseText, citations: finalCitations, chats: updatedChats || [] };
  } catch (err) {
    console.error("Chat pipeline error:", err);
=======
      .order("created_at", { ascending: true });

    return {
      response: aiResponseText,
      citations: finalCitations,
      chats: updatedChats
    };

  } catch (err) {
    console.error("❌ Chat pipeline error:", err);
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    throw err;
  }
}

module.exports = {
  initializeCourseVectors,
  getLearningAnalytics,
  uploadAndEmbedPDF,
  semanticSearch,
<<<<<<< HEAD
  searchCourseContent,
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  clearChatHistory,
  chat
};
