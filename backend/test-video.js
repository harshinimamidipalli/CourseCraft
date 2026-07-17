require('dotenv').config();
const ytdl = require("@distube/ytdl-core");
const fs = require("fs");
const path = require("path");
const { GoogleAIFileManager } = require("@google/generative-ai/server");
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function test() {
  const videoId = "dQw4w9WgXcQ"; // Never gonna give you up
  const url = `https://www.youtube.com/watch?v=${videoId}`;
  const outPath = path.join(__dirname, "test.mp4");
  
  console.log("Downloading...");
  const stream = ytdl(url, { filter: 'audioandvideo', quality: 'lowest' }); // lowest quality to save time
  stream.pipe(fs.createWriteStream(outPath));
  
  await new Promise((resolve, reject) => {
    stream.on('end', resolve);
    stream.on('error', reject);
  });
  console.log("Downloaded to", outPath);

  const fileManager = new GoogleAIFileManager(process.env.GEMINI_API_KEY);
  console.log("Uploading to Gemini...");
  const uploadResponse = await fileManager.uploadFile(outPath, {
    mimeType: "video/mp4",
    displayName: "test video"
  });
  console.log("Upload response:", uploadResponse);
  
  let file = await fileManager.getFile(uploadResponse.file.name);
  console.log("Processing...");
  while (file.state === "PROCESSING") {
    await new Promise(r => setTimeout(r, 2000));
    file = await fileManager.getFile(uploadResponse.file.name);
  }
  
  if (file.state === "FAILED") {
    console.error("Video processing failed.");
    return;
  }
  console.log("File ready!");

  const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });
  console.log("Generating content...");
  const result = await model.generateContent([
    {
      fileData: {
        mimeType: uploadResponse.file.mimeType,
        fileUri: uploadResponse.file.uri
      }
    },
    { text: "What is happening in this video?" }
  ]);
  console.log("Result:", result.response.text());
}

test().catch(console.error);
