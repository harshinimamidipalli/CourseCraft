require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
async function test() {
  const model = ai.getGenerativeModel({ 
    model: "gemini-2.5-flash",
    tools: [{ googleSearch: {} }] 
  });
  try {
    const res = await model.generateContent("What is taught in this video? https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    console.log(res.response.text());
  } catch (e) {
    console.error(e);
  }
}
test();
