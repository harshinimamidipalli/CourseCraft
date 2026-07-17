const aiService = require("./src/services/aiService");

const feedbacks = [
    "I want to prepare for GATE",
    "This is too basic, show me something advanced",
    "I want more visual content with animations",
    "I'm a beginner, help me start",
    "Show me practical code examples"
];

console.log("🚀 Testing Custom AI Brain...\n");

feedbacks.forEach(f => {
    console.log(`💬 User Feedback: "${f}"`);
    const insight = aiService.processFeedback(f);
    console.log(`🤖 AI Understanding:`, JSON.stringify(insight, null, 2));
    console.log("-----------------------------------\n");
});
