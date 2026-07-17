const { GoogleGenerativeAI } = require("@google/generative-ai");
const { supabase } = require("../config/supabaseClient");
const { getSubtitles } = require("youtube-captions-scraper");
const pdfParse = require("pdf-parse");

const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
const genAI = new GoogleGenerativeAI(geminiKey || "fake_key");

// Helper: Format seconds to MM:SS
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// Helper: Custom lightweight text chunker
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

// Batch embed content using text-embedding-004
async function getEmbeddingsBatch(texts) {
  if (!texts || texts.length === 0) return [];
  const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
  
  // Split into batches of 30 to avoid API payload limit issues
  const batches = [];
  for (let i = 0; i < texts.length; i += 30) {
    batches.push(texts.slice(i, i + 30));
  }
  
  const embeddingsList = [];
  for (const batch of batches) {
    try {
      const result = await model.batchEmbedContents({
        requests: batch.map(text => ({
          model: "models/text-embedding-004",
          content: { parts: [{ text }] }
        }))
      });
      embeddingsList.push(...result.embeddings.map(e => e.values));
    } catch (err) {
      console.warn("Batch embedding failed, falling back to individual embeddings...", err.message);
      // Fallback to individual calls
      for (const text of batch) {
        const singleResult = await model.embedContent(text);
        embeddingsList.push(singleResult.embedding.values);
      }
    }
  }
  return embeddingsList;
}

// Get single embedding
async function getEmbedding(text) {
  const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

/**
 * Fetch transcript subtitles with timestamps
 */
async function fetchDetailedTranscript(videoId) {
  try {
    const captions = await getSubtitles({
      videoID: videoId,
      lang: "en"
    });
    if (!captions || captions.length === 0) return null;
    return captions.map(c => ({
      text: c.text,
      start: parseFloat(c.start),
      duration: parseFloat(c.duration || c.dur || 0)
    }));
  } catch (err) {
    console.error(`Error fetching detailed transcript for ${videoId}:`, err.message);
    return null;
  }
}

/**
 * Compile and embed all course materials if not indexed yet
 */
async function initializeCourseVectors(courseId, userId) {
  try {
    // 1. Check if vectors already exist
    const { count, error: countError } = await supabase
      .from("mentor_vectors")
      .select("*", { count: "exact", head: true })
      .eq("course_id", courseId);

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

    if (courseError || !course) throw new Error("Course not found");

    const { data: lectures, error: lecturesError } = await supabase
      .from("course_content")
      .select("*")
      .eq("course_id", courseId);

    if (lecturesError) throw lecturesError;

    const chunks = [];
    
    // 3. Process each lecture
    for (const lec of lectures) {
      const lectureTitle = lec.title;
      const videoId = lec.video_id;

      // A. Index notes if available
      if (lec.notes) {
        const noteChunks = chunkText(lec.notes, 700, 150);
        noteChunks.forEach((chunk, index) => {
          chunks.push({
            content: `Study Notes for "${lectureTitle}":\n${chunk}`,
            metadata: {
              type: "notes",
              lecture_title: lectureTitle,
              content_id: lec.id,
              index
            }
          });
        });
      }

      // B. Index summary if available
      if (lec.summary) {
        const summaryChunks = chunkText(lec.summary, 700, 150);
        summaryChunks.forEach((chunk, index) => {
          chunks.push({
            content: `Summary for "${lectureTitle}":\n${chunk}`,
            metadata: {
              type: "summary",
              lecture_title: lectureTitle,
              content_id: lec.id,
              index
            }
          });
        });
      }

      // C. Index quiz if available
      if (lec.quiz) {
        try {
          const quizObj = typeof lec.quiz === "string" ? JSON.parse(lec.quiz) : lec.quiz;
          if (Array.isArray(quizObj)) {
            quizObj.forEach((q, index) => {
              const quizStr = `Quiz Question ${index + 1} for "${lectureTitle}":\nQuestion: ${q.question}\nOptions: ${q.options.join(", ")}\nCorrect Option Index: ${q.correctAnswer}\nExplanation: ${q.explanation}`;
              chunks.push({
                content: quizStr,
                metadata: {
                  type: "quiz",
                  lecture_title: lectureTitle,
                  content_id: lec.id,
                  question_index: index
                }
              });
            });
          }
        } catch (e) {
          console.warn("Could not parse quiz json during indexing", e.message);
        }
      }

      // D. Index transcript with timestamps
      if (videoId) {
        const subtitles = await fetchDetailedTranscript(videoId);
        if (subtitles && subtitles.length > 0) {
          let currentChunk = "";
          let chunkStart = 0;
          for (const sub of subtitles) {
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
                }
              });
              currentChunk = "";
            }
          }
          if (currentChunk.length > 0) {
            chunks.push({
              content: `Lecture Video Transcript for "${lectureTitle}" [Timestamp: ${formatTime(chunkStart)}]:\n${currentChunk.trim()}`,
              metadata: {
                type: "transcript",
                lecture_title: lectureTitle,
                video_id: videoId,
                content_id: lec.id,
                start_sec: chunkStart,
                timestamp_str: formatTime(chunkStart)
              }
            });
          }
        }
      }
    }

    if (chunks.length === 0) {
      console.log("⚠️ No materials available to index for this course yet.");
      return;
    }

    // 4. Batch embed chunks
    console.log(`Generating embeddings for ${chunks.length} chunks...`);
    const textsToEmbed = chunks.map(c => c.content);
    const embeddings = await getEmbeddingsBatch(textsToEmbed);

    // 5. Save to Supabase
    const dbPayload = chunks.map((chunk, i) => ({
      course_id: courseId,
      content: chunk.content,
      embedding: embeddings[i],
      metadata: chunk.metadata
    }));

    const { error: insertError } = await supabase
      .from("mentor_vectors")
      .insert(dbPayload);

    if (insertError) throw insertError;
    console.log(`✅ Successfully indexed course ${courseId} with ${dbPayload.length} chunks.`);

  } catch (err) {
    console.error("❌ initializeCourseVectors failed:", err);
  }
}

/**
 * Get learning analytics and update mentor_memory
 */
async function getLearningAnalytics(courseId, userId) {
  try {
    const { data: lectures, error } = await supabase
      .from("course_content")
      .select("*")
      .eq("course_id", courseId);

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
        quizScores.push({ title: l.title, score: scorePct });
        
        if (scorePct < 70) {
          weakConcepts.push(l.title);
        } else if (scorePct >= 85) {
          strongConcepts.push(l.title);
        }
      }
    });

    const completionPercentage = totalVideos > 0 ? Math.round((watchedVideos / totalVideos) * 100) : 0;
    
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
    return null;
  }
}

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
    throw new Error("Failed to parse PDF document.");
  }
}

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
    throw err;
  }
}

/**
 * Perform semantic search across course materials
 */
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

    if (error) throw error;
    return matches || [];
  } catch (err) {
    console.error("Semantic search failed:", err.message);
    return [];
  }
}

/**
 * Clear chat history
 */
async function clearChatHistory(courseId, userId) {
  const { error } = await supabase
    .from("mentor_chats")
    .delete()
    .eq("course_id", courseId)
    .eq("user_id", userId);

  if (error) throw error;
  return { success: true };
}

/**
 * Run AI Chat pipeline with RAG, Memory, Personalization, and Citations
 */
async function chat({ courseId, userId, message, assignmentFile = null }) {
  try {
    // 1. Initialize vectors if they are missing
    await initializeCourseVectors(courseId, userId);

    // 2. Fetch learning analytics and student memory
    const analytics = await getLearningAnalytics(courseId, userId);
    
    const { data: memory } = await supabase
      .from("mentor_memory")
      .select("*")
      .eq("course_id", courseId)
      .eq("user_id", userId)
      .maybeSingle();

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
      .from("mentor_chats")
      .select("sender, message")
      .eq("course_id", courseId)
      .eq("user_id", userId)
      .order("created_at", { ascending: true })
      .limit(8);

    if (historyError) throw historyError;

    // 6. Format course context and check if info exists
    const contextLines = [];
    const sourceMap = new Map(); // Index map for citations
    
    contextMatches.forEach((match, i) => {
      const citationId = i + 1;
      const meta = match.metadata || {};
      let sourceLabel = "";

      if (meta.type === "transcript") {
        sourceLabel = `${meta.lecture_title} - Video timestamp ${meta.timestamp_str}`;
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
      }

      contextLines.push(`[Source #${citationId}] From ${sourceLabel}:\n"""\n${match.content}\n"""\n`);
    });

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
    const result = await model.generateContent([
      { text: systemPrompt },
      { text: userPrompt }
    ]);
    const response = await result.response;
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
    const { data: updatedChats } = await supabase
      .from("mentor_chats")
      .select("*")
      .eq("course_id", courseId)
      .order("created_at", { ascending: true });

    return {
      response: aiResponseText,
      citations: finalCitations,
      chats: updatedChats
    };

  } catch (err) {
    console.error("❌ Chat pipeline error:", err);
    throw err;
  }
}

module.exports = {
  initializeCourseVectors,
  getLearningAnalytics,
  uploadAndEmbedPDF,
  semanticSearch,
  clearChatHistory,
  chat
};
