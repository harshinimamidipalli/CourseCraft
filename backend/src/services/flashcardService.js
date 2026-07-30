const { GoogleGenerativeAI } = require("@google/generative-ai");
const { getTranscript } = require("./transcriptService");

const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
const genAI = new GoogleGenerativeAI(geminiKey || "fake_key");

async function retryWithDelay(fn, retries = 2, delayMs = 1000) {
  try {
    return await fn();
  } catch (err) {
    if (retries <= 0) throw err;
    console.warn(`Flashcard Gemini retry: ${err.message} (${retries} left)`);
    await new Promise(resolve => setTimeout(resolve, delayMs));
    return retryWithDelay(fn, retries - 1, delayMs);
  }
}

async function generateFlashcards(concept, notes = null, videoId = null) {
  const cleanConcept = concept.split("|")[0].split("-")[0].trim();
  console.log(`Generating flashcards for: "${cleanConcept}"`);

  let transcript = null;
  if (videoId) {
    transcript = await getTranscript(videoId);
  }

  const hasKey = geminiKey && geminiKey !== "YOUR_GEMINI_API_KEY_HERE";
  if (!hasKey) {
    return generateMockFlashcards(cleanConcept, 8);
  }

  return await retryWithDelay(() =>
    generateAIFlashcards(cleanConcept, transcript, notes)
  );
}

async function generateAIFlashcards(concept, transcript, notes) {
  const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

  const sourceText = notes || transcript || "";
  const prompt = `
You are an expert educator. Based on the following study material for "${concept}", create a set of flashcards that help a student learn and memorize the key points.

Extract the following types from the material:
1. **Concept** — a high-level idea or topic (e.g. "WebSockets", "Event Loop")
2. **Definition** — a precise explanation of a term
3. **Formula** — any mathematical or technical formula, equation, or syntax pattern
4. **Example** — a concrete code snippet, scenario, or use case

CRITICAL RULES:
- Every flashcard must have a clear QUESTION on the front and ANSWER on the back.
- Front should be a question or prompt ("What is X?", "Define Y", "What does this code do?").
- Back should be the complete answer.
- Extract ONLY from the provided material. Do NOT use outside knowledge.
- Generate at least 8 flashcards, up to 15 if the content is dense.
- Mix all four types (concept, definition, formula, example) when available.
- Output pure JSON array only.

JSON STRUCTURE:
[
  {
    "id": 1,
    "type": "concept|definition|formula|example",
    "front": "Question or prompt on the front?",
    "back": "Answer on the back of the card."
  }
]

STUDY MATERIAL:
${sourceText.substring(0, 8000)}
`;

  try {
    const result = await model.generateContent(prompt);
    const text = (await result.response).text();
    const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(clean);
  } catch (err) {
    console.error("AI flashcard generation failed:", err.message);
    throw err;
  }
}

function generateMockFlashcards(concept, count) {
  const cards = [];
  for (let i = 1; i <= count; i++) {
    cards.push({
      id: i,
      type: ["concept", "definition", "example"][i % 3],
      front: `What is a key concept in "${concept}"?`,
      back: `This is a sample flashcard answer for ${concept}. Generate with AI for real content.`
    });
  }
  return cards;
}

module.exports = { generateFlashcards };
