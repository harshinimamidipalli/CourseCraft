const { GoogleGenerativeAI } = require("@google/generative-ai");
const { getTranscript } = require("./transcriptService");

// Initialize Gemini
const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
const quizKey = (process.env.GEMINI_API_KEY_QUIZ || geminiKey).trim();

if (!quizKey || quizKey === "" || quizKey.includes("YOUR_GEMINI")) {
  console.warn("⚠️ GEMINI_API_KEY_QUIZ is missing. AI Quiz generation will use default key.");
}

const genAI = new GoogleGenerativeAI(geminiKey || "fake_key");
const quizAI = new GoogleGenerativeAI(quizKey || "fake_key");

async function retryWithDelay(fn, retries = 2, delayMs = 1000) {
  try {
    return await fn();
  } catch (err) {
    if (retries <= 0) throw err;
    console.warn(`⚠️ Gemini API call failed: ${err.message}. Retrying in ${delayMs}ms... (${retries} retries left)`);
    await new Promise(resolve => setTimeout(resolve, delayMs));
    return retryWithDelay(fn, retries - 1, delayMs);
  }
}

/**
 * Generate a quiz based on duration, concept and videoId.
 */
async function generateQuiz(concept, durationSec, videoId, notes = null, avoidQuestions = []) {
  // Clean up the concept title (it might be a long YouTube title)
  const cleanConcept = concept.split("|")[0].split("-")[0].trim();
  
  let numQuestions = 5;
  const durationMin = durationSec / 60;
  
  if (durationMin <= 10) numQuestions = 2;
  else if (durationMin <= 20) numQuestions = 5;
  else if (durationMin <= 45) numQuestions = 10;
  else if (durationMin <= 90) numQuestions = 15;
  else numQuestions = 20;

  console.log(`📝 Starting quiz generation for: "${cleanConcept}" (${numQuestions} questions)`);
  console.log(`🎥 Video ID: ${videoId || "MISSING"}`);

  let transcript = null;
  if (videoId) {
    transcript = await getTranscript(videoId);
  }

  const hasKey = geminiKey && geminiKey !== "YOUR_GEMINI_API_KEY_HERE";
  
  if (hasKey) {
    try {
      console.log("🤖 Calling Gemini AI for quiz generation (with retries)...");
      return await retryWithDelay(() => 
        generateAIQuiz(cleanConcept, transcript, numQuestions, videoId, notes, avoidQuestions)
      );
    } catch (err) {
      console.error("❌ AI Quiz Generation Failed after retries:", err.message);
      throw err; // Throw error to frontend so the user can retry, preventing generic mock questions
    }
  } else {
    console.log("⚠️ Gemini API key is not configured.");
    console.log("🔄 Using smart mock generator.");
  }

  return generateMockQuiz(cleanConcept, numQuestions);
}

/**
 * Calls Gemini to generate quiz from notes, transcript or search grounding
 */
async function generateAIQuiz(concept, transcript, count, videoId, notes = null, avoidQuestions = []) {
  // If we have notes, we don't need search grounding. This saves quota.
  const model = quizAI.getGenerativeModel({ 
<<<<<<< HEAD
    model: "gemini-3-flash-preview",
=======
    model: "gemini-2.5-flash",
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    tools: notes ? [] : [{ googleSearch: {} }] 
  });

  let avoidSection = "";
  if (avoidQuestions && avoidQuestions.length > 0) {
    avoidSection = `
      CRITICAL RULE: DO NOT generate any of the following questions or questions very similar to them (they have already been asked in previous attempts):
      ${avoidQuestions.map((q, idx) => `${idx + 1}. "${q}"`).join("\n")}
    `;
  }

  let prompt = "";
  
  if (notes) {
    prompt = `
      You are an expert educator. Based ONLY on the following study notes for the lesson "${concept}", generate exactly ${count} multiple-choice questions (MCQs).
      
      CRITICAL RULES:
      1. ONLY use information present in the notes.
      2. If the topic is mathematical or aptitude-based, generate numerical problems based on the examples in the notes.
      3. Provide 4 options for each question.
      4. Include a detailed "explanation" for the correct answer.
      5. DO NOT mention phrases like "as per the notes", "according to the transcript", or "in the notes". Present the questions naturally as if they are part of a professional exam.
      6. Format the output as a PURE JSON array of objects.
      ${avoidSection}
      
      JSON STRUCTURE:
      [
        {
          "id": 1,
          "question": "Question text?",
          "options": ["A", "B", "C", "D"],
          "correctAnswer": 0,
          "explanation": "..."
        }
      ]

      STUDY NOTES:
      ${notes}
    `;
  } else if (transcript) {
    prompt = `
      You are an expert educator. Based on the following transcript of a video lesson about "${concept}", generate exactly ${count} multiple-choice questions (MCQs).
      
      CRITICAL RULES:
      1. If the topic is mathematical or aptitude-based (like Clocks, Calendars, Algebra, Percentages), generate numerical problems with specific values mentioned in the lesson.
      2. Provide 4 options for each question.
      3. Include a detailed "explanation" for the correct answer.
      4. DO NOT mention phrases like "as per the transcript", "according to the lesson", or "in the video". Present the questions naturally.
      5. Format the output as a PURE JSON array of objects.
      ${avoidSection}
      
      JSON STRUCTURE:
      [
        {
          "id": 1,
          "question": "Question text?",
          "options": ["A", "B", "C", "D"],
          "correctAnswer": 0,
          "explanation": "..."
        }
      ]

      TRANSCRIPT:
      ${transcript}
    `;
  } else {
    prompt = `
      You are an expert educator. A user is watching a video about "${concept}" at https://www.youtube.com/watch?v=${videoId}.
      Since the exact transcript is unavailable, use your search grounding tools or internal knowledge to generate exactly ${count} multiple-choice questions (MCQs) relevant to what is taught in this specific video or about the topic "${concept}" in general.
      
      CRITICAL RULES:
      1. If the topic is mathematical or aptitude-based (like Clocks, Calendars, Algebra, Percentages), generate numerical problems.
      2. Provide 4 options for each question.
      3. Include a detailed "explanation" for the correct answer.
      4. DO NOT mention phrases like "based on my search", "according to the topic", or "in the notes". Present the questions naturally as a teacher would.
      5. Format the output as a PURE JSON array of objects.
      ${avoidSection}
      
      JSON STRUCTURE:
      [
        {
          "id": 1,
          "question": "Question text?",
          "options": ["A", "B", "C", "D"],
          "correctAnswer": 0,
          "explanation": "..."
        }
      ]
    `;
  }

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const cleanJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (err) {
    if (err.message.includes("429") || err.message.includes("quota")) {
      console.log("🔄 Quiz search grounding quota hit. Falling back to internal knowledge...");
<<<<<<< HEAD
      const basicModel = quizAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
=======
      const basicModel = quizAI.getGenerativeModel({ model: "gemini-2.5-flash" });
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      const basicResult = await basicModel.generateContent(prompt.replace("Use your search grounding tools or internal knowledge", "Use your internal knowledge"));
      const basicText = (await basicResult.response).text();
      const cleanJson = basicText.replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(cleanJson);
    }
    throw err;
  }
}

/**
 * Refined Mock Quiz Generator (Fallback)
 */
function generateMockQuiz(concept, count) {
  const quizzes = [];
  const isAptitude = /clock|calendar|math|aptitude|reasoning|logic|percentage|ratio/i.test(concept);

  const mathTemplates = [
    {
      q: "If a value increases by 20% and then decreases by 20%, what is the net change?",
      o: ["No change", "4% increase", "4% decrease", "2% decrease"],
      a: 2,
      e: "Formula: x + y + xy/100. So 20 - 20 + (20*-20)/100 = -400/100 = -4%."
    },
    {
      q: "What is 25% of 80% of 200?",
      o: ["40", "20", "80", "50"],
      a: 0,
      e: "80% of 200 is 160. 25% (1/4) of 160 is 40."
    },
    {
      q: "In the context of ${concept}, how would you calculate a percentage increase?",
      o: ["(New - Old) / Old * 100", "(Old - New) / New * 100", "New / Old * 100", "Old + New / 100"],
      a: 0,
      e: "Percentage increase is always (Difference / Original Value) * 100."
    }
  ];

  const generalTemplates = [
    {
      q: "Which of the following is a key application of ${concept} in real life?",
      o: ["Financial planning", "Data Analysis", "Everyday problem solving", "All of the above"],
      a: 3,
      e: "${concept} is a fundamental skill used across almost all professional and personal domains."
    },
    {
      q: "What is the most effective way to master ${concept}?",
      o: ["Watching videos only", "Practicing problems", "Memorizing formulas", "Ignoring the basics"],
      a: 1,
      e: "Practice is the key to mastering any quantitative or analytical concept like ${concept}."
    }
  ];

  const pool = isAptitude ? [...mathTemplates, ...generalTemplates] : generalTemplates;

  for (let i = 0; i < count; i++) {
    const template = pool[i % pool.length];
    quizzes.push({
      id: i + 1,
      question: template.q.replace(/\${concept}/g, concept),
      options: template.o.map(opt => opt.replace(/\${concept}/g, concept)),
      correctAnswer: template.a,
      explanation: template.e.replace(/\${concept}/g, concept)
    });
  }

  return quizzes;
}

module.exports = {
  generateQuiz
};
