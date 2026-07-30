const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini for Brain/Validation
const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
const brainKey = (process.env.GEMINI_API_KEY_RECOMMENDATIONS || geminiKey).trim();
const brainAI = new GoogleGenerativeAI(brainKey || "fake_key");

const KNOWLEDGE_GRAPH = {
    // Exam Specifics (High Level Understanding)
    "gate": { difficulty: 10, tags: ["engineering", "technical", "previous years", "iit", "advanced"], focus: "competitive" },
    "jee": { difficulty: 9, tags: ["mains", "advanced", "iit jee", "problems"], focus: "competitive" },
    "upsc": { difficulty: 9, tags: ["civil services", "detailed", "concept", "comprehensive"], focus: "comprehensive" },
    "cat": { difficulty: 8, tags: ["aptitude", "logical", "advanced", "competitive"], focus: "competitive" },
    
    // Level Indicators
    "advanced": { difficulty: 9, tags: ["expert", "deep dive", "complex", "in-depth"], focus: "professional" },
    "pro": { difficulty: 8, tags: ["professional", "expert"], focus: "professional" },
    "intermediate": { difficulty: 6, tags: ["medium", "standard"], focus: "balanced" },
    "basic": { difficulty: 3, tags: ["beginner", "intro", "easy", "foundations"], focus: "foundational" },
    "beginner": { difficulty: 2, tags: ["intro", "starter", "basics"], focus: "foundational" },
    "simple": { difficulty: 2, tags: ["easy", "quick"], focus: "foundational" },
    "kid": { difficulty: 1, tags: ["for kids", "animation", "simple"], focus: "foundational" },
    
    // Style & Intent Indicators
    "visual": { difficulty: 0, tags: ["animation", "diagrams", "visualization", "graphics"], focus: "visual" },
    "animated": { difficulty: 0, tags: ["animation", "cartoon", "visuals"], focus: "visual" },
    "practical": { difficulty: 0, tags: ["hands-on", "real-world", "project", "demo"], focus: "practical" },
    "code": { difficulty: 0, tags: ["programming", "implementation", "coding"], focus: "practical" },
    "theory": { difficulty: 0, tags: ["concepts", "foundations", "academic", "lecture"], focus: "theoretical" },
    "math": { difficulty: 0, tags: ["derivations", "calculations", "formulas"], focus: "theoretical" }
};

/**
 * ----------------------
 * EDUCATIONAL CONTENT VALIDATOR
 * ----------------------
 * Determines if a query is for educational content
 */
const EDUCATIONAL_SUBJECTS = [
    // STEM
    "math", "mathematics", "algebra", "geometry", "calculus", "statistics", "trigonometry", "probability",
    "physics", "chemistry", "biology", "science", "computer science", "programming", "coding", "data science",
    "engineering", "mechanical", "electrical", "civil", "aerospace", "quantum", "linked list", "data structure",
    "data structures", "linkedlist", "array", "stack", "queue", "tree", "graph", "database", "sql", "algorithm", "algorithms",
    
    // Languages & Literature
    "english", "spanish", "french", "german", "mandarin", "hindi", "arabic", "japanese", "language", "grammar",
    "literature", "writing", "reading", "composition", "essay", "poetry", "grammar", "idioms", "vocabulary",
    "verbal", "linguistics", "phonetics", "semantics",
    
    // History & Social Science
    "history", "geography", "economics", "political science", "sociology", "anthropology", "psychology", "philosophy",
    "civics", "government", "law", "international relations", "world history", "ancient history",
    
    // Aptitude & Exams
    "aptitude", "reasoning", "logical", "verbal ability", "quantitative", "maths", "general knowledge", "gk",
    "current affairs", "logical reasoning", "data interpretation",
    
    // Arts & Skills (Professional/Formal)
    "art", "drawing", "painting", "sculpture", "design", "photography",
    "architecture", "interior design", "graphic design",
    
    // Professional & Vocational
    "business", "finance", "accounting", "marketing", "management", "entrepreneurship", "leadership", "communication",
    "healthcare", "medicine", "nursing", "pharmacy", "therapy", "nutrition",
    "education", "teaching", "pedagogy", "learning", "curriculum",
    
    // Technology
    "artificial intelligence", "machine learning", "ai", "blockchain", "cloud computing", "cybersecurity",
    "web development", "app development", "database", "software engineering", "devops",
    
    // Other Academic
    "course", "class", "lecture", "tutorial", "training", "certification", "degree", "diploma",
    "exam", "test", "quiz", "assignment", "project", "research", "thesis", "dissertation",
    "concept", "principle", "theory", "method", "technique", "skill", "knowledge"
];

const NON_EDUCATIONAL_KEYWORDS = [
    // Entertainment
    "movie", "film", "cinema", "watch", "actor", "actress", "hollywood", "bollywood", "anime", "series", "show",
    "trailer", "scene", "clip", "episode", "season", "box office",
    
    // Music & Entertainment (Explicitly blocked)
    "song", "music", "singer", "artist", "album", "playlist", "band", "concert", "lyrics", "rap", "pop", "rock",
    "gospel", "metal", "jazz", "classical", "streaming", "dj", "telugu song", "hindi song", "dance tutorial", "choreography",
    
    // Celebrity & Gossip
    "celebrity", "actor", "actress", "athlete", "sports", "game", "gaming", "esports", "twitch", "youtube shorts",
    "tiktok", "instagram", "celebrity news", "gossip", "rumor", "scandal",
    
    // Sports Entertainment
    "cricket", "football", "soccer", "basketball", "wrestling", "boxing", "mma", "wwe", "nfl", "nba", "match",
    "tournament", "championship", "league", "world cup",
    
    // Casual/Entertainment
    "meme", "funny", "comedy", "joke", "prank", "viral", "trending", "hashtag", "challenge",
    "reaction", "unboxing", "haul", "vlog", "daily vlog", "day in life",
    
    // Adult Content (Markers)
    "adult", "romance", "thriller", "horror", "violent", "explicit", "rated", "18+", "nsfw",
    
    // Other Non-Educational
    "fashion", "makeup", "beauty", "lifestyle", "travel", "food", "cooking recipe", "diet", "workout routine",
    "fitness trends", "gym", "weight loss", "skincare", "nails", "hair", "style"
];

// More strict patterns for detection
const ENTERTAINMENT_PATTERNS = [
    /^[a-z\s]+\s+(movie|film|song|track|album)$/i,
    /^(how to watch|watch|stream)\s+/i,
    /^(best|top)\s+\d+\s+(movies|songs|celebrities)/i,
    /[a-z\s]+\s+(full movie|full episode|trailer|fight scene)/i,
    /^(movie|film|music)\s+review/i,
    /latest|new|trending\s+(music|movies|celebrities)/i
];


class AIBrain {
    constructor() {
        // Initial weights for semantic importance
        this.intentWeights = {
            examMatch: 2.5,
            levelMatch: 1.5,
            styleMatch: 1.0
        };
    }

    /**
     * Custom NLP Tokenizer
     * Cleans and splits user input into semantic units
     */
    tokenize(text) {
        if (!text) return [];
        return text.toLowerCase()
            .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "") // Remove punctuation
            .split(/\s+/)
            .filter(w => w.length > 2); // Filter out short noise words
    }

    /**
     * Intent Engine
     * Analyzes tokens against the local Knowledge Graph
     */
    analyzeIntent(feedback) {
        if (!feedback) return null;

        const tokens = this.tokenize(feedback);
        let analysis = {
            difficultyScore: 5, // Default median
            boostTags: [],
            focusMode: null,
            isExamSpecific: false
        };

        let matches = 0;

        tokens.forEach(word => {
            // Check if the word exists in our "Local Brain"
            if (KNOWLEDGE_GRAPH[word]) {
                const node = KNOWLEDGE_GRAPH[word];
                
                // Adjust difficulty using a weighted average
                if (node.difficulty > 0) {
                    analysis.difficultyScore = (analysis.difficultyScore + node.difficulty) / 2;
                }

                // Add specialized search tags to expand the query
                if (node.tags) {
                    analysis.boostTags.push(...node.tags);
                }

                // Identify the focus mode (Competitive vs Foundational)
                if (node.focus) {
                    analysis.focusMode = node.focus;
                    if (node.focus === "competitive") analysis.isExamSpecific = true;
                }
                
                matches++;
            }
        });

        // If no direct matches, treat words as raw search tags
        if (matches === 0 && tokens.length > 0) {
            analysis.boostTags = tokens.slice(0, 3);
        }

        return {
            difficulty: Math.round(analysis.difficultyScore),
            keywords: Array.from(new Set(analysis.boostTags)), // Unique tags
            focus: analysis.focusMode,
            isAdvanced: analysis.difficultyScore > 7
        };
    }

    /**
     * The main "Think" function
     */
    think(feedback) {
        console.log("🧠 AI Brain is analyzing feedback:", feedback);
        const intent = this.analyzeIntent(feedback);
        
        if (!intent) return null;

        console.log("🎯 AI Understanding:", intent);
        return intent;
    }
}

const brain = new AIBrain();

/**
 * ----------------------
 * EDUCATIONAL VALIDATOR (AI POWERED)
 * ----------------------
 * Determines if a query is for educational content using Gemini
 */
function parseGeminiJsonResponse(rawText) {
    if (!rawText || typeof rawText !== "string") {
        return { error: true, message: "Invalid JSON response from Gemini." };
    }

    const trimmed = rawText.trim();
    if (!trimmed) {
        return { error: true, message: "Invalid JSON response from Gemini." };
    }

    const candidate = trimmed
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

    try {
        const parsed = JSON.parse(candidate);
        if (!parsed || typeof parsed !== "object") {
            return { error: true, message: "Invalid JSON response from Gemini." };
        }
        return parsed;
    } catch (error) {
        console.error("❌ Gemini JSON parse failed:", error.message);
        return { error: true, message: "Invalid JSON response from Gemini." };
    }
}

async function validateEducationalContent(query) {
    if (!query || typeof query !== 'string' || query.length < 3) {
        return {
            isEducational: null,
            error: true,
            reason: "Please enter a specific topic you'd like to learn."
        };
    }

    const lower = query.toLowerCase();
    const isNonEdu = NON_EDUCATIONAL_KEYWORDS.some(kw => lower.includes(kw));

    if (isNonEdu) {
        return {
            isEducational: false,
            confidence: 0.9,
            reason: "This does not appear to be an academic or skill-based topic."
        };
    }

    return {
        isEducational: true,
        confidence: 0.95,
        reason: "This is an educational topic."
    };
}

module.exports = {
    processFeedback: (feedback) => brain.think(feedback),
    validateEducationalContent: validateEducationalContent,
    parseGeminiJsonResponse: parseGeminiJsonResponse
};
