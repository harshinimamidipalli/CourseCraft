const axios = require("axios");
const aiService = require("./aiService");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { GoogleAIFileManager } = require("@google/generative-ai/server");
const { getTranscript } = require("./transcriptService");
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
const notesKey = (process.env.GEMINI_API_KEY_NOTES || geminiKey).trim();
const summaryKey = (process.env.GEMINI_API_KEY_SUMMARY || geminiKey).trim();
const recsKey = (process.env.GEMINI_API_KEY_RECOMMENDATIONS || geminiKey).trim();

const genAI = new GoogleGenerativeAI(geminiKey || "fake_key");
const notesAI = new GoogleGenerativeAI(notesKey || "fake_key");
const summaryAI = new GoogleGenerativeAI(summaryKey || "fake_key");
const recsAI = new GoogleGenerativeAI(recsKey || "fake_key");

const fileManager = new GoogleAIFileManager(geminiKey || "fake_key");


/**
 * ----------------------
 * FALLBACK (NEVER EMPTY SYSTEM)
 * ----------------------
 */
function createFallback(concept) {
    return {
        videoId: "fallback_ai",
        title: `${concept} - Structured Learning Path`,
        description: "AI-generated structured fallback recommendation",
        thumbnail: "",
        duration: 600,
        views: 10000,
        likes: 500,
        comments: 100,
        channelTitle: "AI Fallback Channel",
        source: "fallback"
    };
}

function parseDuration(duration) {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) return 0;
    const hours = (parseInt(match[1]) || 0);
    const minutes = (parseInt(match[2]) || 0);
    const seconds = (parseInt(match[3]) || 0);
    return hours * 3600 + minutes * 60 + seconds;
}

function formatNumber(num) {
    if (num === undefined || num === null) return "0";
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
}

/**
 * ----------------------
 * RELEVANCE ENGINE
 * ----------------------
 */
function calculateRelevance(video, concept, preferences, profile = {}) {
    const titleLower = video.title.toLowerCase();
    const descLower = (video.description || "").toLowerCase();
    const text = titleLower + " " + descLower;
    const words = concept.toLowerCase().split(/\s+/);

    let score = 0;
    let wordMatchScore = 0;

    const stopWords = ['how', 'to', 'in', 'the', 'a', 'an', 'is', 'for', 'of', 'and', 'with', 'on', 'what', 'why', 'learn', 'tutorial', 'course', 'guide'];

    // Density of concept words
    words.forEach(w => {
        const cleanWord = w.trim().toLowerCase();
        if (cleanWord.length > 2 && !stopWords.includes(cleanWord)) {
            const occurrences = text.split(cleanWord).length - 1;
            wordMatchScore += Math.min(occurrences * 2, 10);
        }
    });
    score += wordMatchScore;

    // Exact concept match
    let exactMatchScore = 0;
    if (titleLower.includes(concept.toLowerCase())) exactMatchScore += 10;
    if (descLower.includes(concept.toLowerCase())) exactMatchScore += 5;
    score += exactMatchScore;

    // View/Like scaling
    if (video.views > 1000000) score += 10;
    else if (video.views > 500000) score += 5;
    else if (video.views > 100000) score += 2;

    if (video.likes > 50000) score += 5;
    else if (video.likes > 10000) score += 2;

    let filtersSatisfied = [];

    // Duration (aligned with frontend labels)
    const durationMins = video.duration / 60;
    let durationMatched = false;
    if (preferences.duration === 'short' && durationMins < 4) {
        durationMatched = true;
    } else if (preferences.duration === 'medium' && durationMins >= 4 && durationMins <= 20) {
        durationMatched = true;
    } else if (preferences.duration === 'long' && durationMins > 20 && durationMins <= 40) {
        durationMatched = true;
    } else if (preferences.duration === 'xlarge' && durationMins > 40) {
        durationMatched = true;
    } else if (preferences.duration === 'any' || !preferences.duration) {
        durationMatched = true;
    }

    if (durationMatched && preferences.duration && preferences.duration !== 'any') {
        score += 5;
        filtersSatisfied.push(`Duration (${preferences.duration})`);
    }

    // Channel Match
    if (preferences.channel && video.channelTitle.toLowerCase().includes(preferences.channel.toLowerCase())) {
        score += 20; // Massive boost for channel match
        filtersSatisfied.push(`Channel (${preferences.channel})`);
    }

    // Type
    // // if (preferences.type && text.includes(preferences.type.toLowerCase())) {
    //     score += 3;
    //     filtersSatisfied.push(`Style (${preferences.type})`);
    // }

    // Feedback consideration - ENHANCED WEIGHTING
    if (preferences.feedback && preferences.aiInsight) {
        let feedbackBoost = 0;
        const feedbackKeywords = preferences.aiInsight.keywords || [];

        feedbackKeywords.forEach(keyword => {
            if (keyword.trim().length > 0) {
                const occurrences = text.split(keyword.toLowerCase()).length - 1;
                feedbackBoost += occurrences * 3;
            }
        });

        if (preferences.aiInsight.difficulty > 0) {
            const hasDifficultyMatch =
                (preferences.aiInsight.isAdvanced && (video.views > 50000 || video.likes > 2000)) ||
                (!preferences.aiInsight.isAdvanced && video.views < 1000000);

            if (hasDifficultyMatch) {
                feedbackBoost += 4;
            }
        }

        if (feedbackBoost > 0) {
            score += Math.min(feedbackBoost, 15);
            filtersSatisfied.push("Feedback Alignment");
        }
    }

    // AI Brain Insight Alignment
    if (preferences.aiInsight && preferences.aiInsight.keywords) {
        let aiBoost = 0;
        preferences.aiInsight.keywords.forEach(kw => {
            if (kw.trim().length > 0) {
                const occurrences = text.split(kw.toLowerCase()).length - 1;
                aiBoost += occurrences * 2;
            }
        });
        if (aiBoost > 0) {
            score += Math.min(aiBoost, 10);
            filtersSatisfied.push("AI Context Match");
        }
    }

    // Profile Language Match Boost
    let preferredLangs = [];
    if (profile.language) {
        try {
            const parsed = JSON.parse(profile.language);
            preferredLangs = Array.isArray(parsed) ? parsed : [profile.language];
        } catch (e) {
            preferredLangs = profile.language.split(",").map(s => s.trim());
        }
    }
    preferredLangs.forEach(lang => {
        if (text.includes(lang.toLowerCase())) {
            score += 10;
            filtersSatisfied.push(`Language Match (${lang})`);
        }
    });

    // Profile Video Type Match Boost
    let preferredStyles = [];
    if (profile.video_type) {
        try {
            const parsed = JSON.parse(profile.video_type);
            preferredStyles = Array.isArray(parsed) ? parsed : [profile.video_type];
        } catch (e) {
            preferredStyles = profile.video_type.split(",").map(s => s.trim());
        }
    }
    preferredStyles.forEach(style => {
        const styleLower = style.toLowerCase();
        let match = false;
        if (styleLower === 'whiteboard' && (text.includes('whiteboard') || text.includes('doodle') || text.includes('drawing'))) {
            match = true;
        } else if (styleLower === 'animated' && (text.includes('animation') || text.includes('animated') || text.includes('cartoon') || text.includes('motion graphic'))) {
            match = true;
        } else if (styleLower === 'digital screen' && (text.includes('screen') || text.includes('digital') || text.includes('ipad') || text.includes('tablet') || text.includes('slides'))) {
            match = true;
        } else if (text.includes(styleLower)) {
            match = true;
        }
        if (match) {
            score += 10;
            filtersSatisfied.push(`Style Match (${style})`);
        }
    });

    // Profile Education Level Match Boost
    if (profile.education_level) {
        const edu = profile.education_level.toLowerCase();
        const textLower = text.toLowerCase();
        let keywords = [];
        if (edu === 'high school') {
            keywords = ['basics', 'introduction', 'intro', 'grade', 'simple', 'school', 'class 10', 'class 12', 'for beginners', 'easy'];
        } else if (edu === 'undergraduate') {
            keywords = ['college', 'university', 'lecture', 'fundamental', 'course', 'undergraduate', 'tutorial'];
        } else if (edu === 'postgraduate') {
            keywords = ['advanced', 'deep dive', 'theory', 'research', 'graduate', 'complex', 'paper'];
        } else if (edu === 'professional') {
            keywords = ['professional', 'industry', 'architecture', 'system design', 'interview', 'real-world', 'production', 'best practices', 'design patterns'];
        }
        
        const matchedKeyword = keywords.find(kw => textLower.includes(kw));
        if (matchedKeyword) {
            score += 8; // Boost for matching education level keywords
            filtersSatisfied.push(`Education Level Match (${profile.education_level})`);
        }
    }

    return {
        score: Math.min(score / 50, 1),
        filtersSatisfied,
        hasConceptMatch: (wordMatchScore > 0 || exactMatchScore > 0)
    };
}

/**
 * ----------------------
 * AI EXPLANATION ENGINE
 * ----------------------
 */
function generateAIExplanation(video, concept, score, filtersSatisfied, profile = {}, preferences = {}) {
    let explanation = `This video was chosen because it strongly matches your topic "${concept}". `;
    if (video.views > 100000) explanation += `It has proven engagement with over ${formatNumber(video.views)} views. `;
    if (video.comments > 100) explanation += `The community actively discusses this topic in the comments section. `;
    if (filtersSatisfied.length > 0) explanation += `Most importantly, it aligns with your filters: ${filtersSatisfied.join(", ")}.`;

    let unsatisfied = [];
    
    // Check languages
    let preferredLangs = [];
    if (profile.language) {
        try {
            const parsed = JSON.parse(profile.language);
            preferredLangs = Array.isArray(parsed) ? parsed : [profile.language];
        } catch (e) {
            preferredLangs = profile.language.split(",").map(s => s.trim());
        }
    }
    preferredLangs.forEach(lang => {
        const matchesLang = filtersSatisfied.some(f => f.toLowerCase().includes(lang.toLowerCase()));
        if (!matchesLang) {
            unsatisfied.push(`preferred language (${lang})`);
        }
    });

    // Check video style
    let preferredStyles = [];
    if (profile.video_type) {
        try {
            const parsed = JSON.parse(profile.video_type);
            preferredStyles = Array.isArray(parsed) ? parsed : [profile.video_type];
        } catch (e) {
            preferredStyles = profile.video_type.split(",").map(s => s.trim());
        }
    }
    preferredStyles.forEach(style => {
        const matchesStyle = filtersSatisfied.some(f => f.toLowerCase().includes(style.toLowerCase()));
        if (!matchesStyle) {
            unsatisfied.push(`preferred style (${style})`);
        }
    });

    // Check preferred channel fallback
    if (preferences.channel) {
        const matchesChannel = filtersSatisfied.some(f => f.toLowerCase().includes("channel"));
        if (!matchesChannel) {
            unsatisfied.push(`preferred channel (${preferences.channel})`);
        }
    }

    // Check preferred duration fallback
    if (preferences.duration && preferences.duration !== 'any') {
        const matchesDuration = filtersSatisfied.some(f => f.toLowerCase().includes("duration"));
        if (!matchesDuration) {
            unsatisfied.push(`preferred duration (${preferences.duration})`);
        }
    }

    if (unsatisfied.length > 0) {
        explanation += ` Note: A video matching your ${unsatisfied.join(" and ")} was not available, so we selected this highly relevant video for you instead.`;
    }

    return {
        likes: formatNumber(video.likes),
        views: formatNumber(video.views),
        comments: formatNumber(video.comments),
        channel: video.channelTitle || "Unknown Channel",
        aiScore: Math.round(score * 100) + "%",
        filtersSatisfied: filtersSatisfied,
        explanation: explanation
    };
}

/**
 * ----------------------
 * YOUTUBE SCRAPER FALLBACK (SAFE)
 * ----------------------
 */
async function scrapeYouTube(concept) {
    try {
        const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(concept + " tutorial lecture")}`;
        const res = await axios.get(url, { timeout: 5000 });

        const match = res.data.match(/var ytInitialData = (.*?);\s*<\/script>/s);
        if (!match) return [];

        const data = JSON.parse(match[1]);

        const contents =
            data?.contents?.twoColumnSearchResultsRenderer?.primaryContents
                ?.sectionListRenderer?.contents;

        const videos = [];

        contents?.forEach(section => {
            const items = section?.itemSectionRenderer?.contents || [];

            items.forEach(i => {
                const v = i?.videoRenderer;
                if (!v) return;

                videos.push({
                    videoId: v.videoId,
                    title: v.title?.runs?.[0]?.text || "",
                    description: "",
                    duration: 600,
                    views: 0,
                    likes: 0,
                    comments: 0,
                    channelTitle: v.ownerText?.runs?.[0]?.text || "Unknown"
                });
            });
        });

        return videos;
    } catch (err) {
        return [];
    }
}

/**
 * ----------------------
 * MAIN AI ENGINE
 * ----------------------
 */
async function searchYouTubeVideos(concept, preferences = {}, context = {}) {
    try {
        let videos = [];

        let ytDuration = "any";
        if (preferences.duration === "short") ytDuration = "short";
        else if (preferences.duration === "medium") ytDuration = "medium";
        else if (preferences.duration === "long" || preferences.duration === "xlarge") ytDuration = "long";

        const typeQuery = preferences.type ? ` ${preferences.type}` : "";
        const feedbackQuery = (preferences.feedback && preferences.feedback.length < 60) ? ` ${preferences.feedback}` : "";
        const channelQuery = preferences.channel ? ` ${preferences.channel}` : "";

        // Consult the Custom AI Brain
        const aiInsight = aiService.processFeedback(preferences.feedback);
        const aiKeywords = aiInsight ? ` ${aiInsight.keywords.slice(0, 3).join(" ")}` : "";

        // Store insight in preferences for ranking later
        preferences.aiInsight = aiInsight;

        // Parse profile preferences
        let preferredLangs = [];
        if (context.language) {
            try {
                const parsed = JSON.parse(context.language);
                preferredLangs = Array.isArray(parsed) ? parsed : [context.language];
            } catch (e) {
                preferredLangs = context.language.split(",").map(s => s.trim());
            }
        }
        let langQuery = "";
        const hasHindi = preferredLangs.some(l => l.toLowerCase() === "hindi");
        if (hasHindi) {
            langQuery = " hindi";
        }

        let styleQuery = "";
        let preferredStyles = [];
        if (context.video_type) {
            try {
                const parsed = JSON.parse(context.video_type);
                preferredStyles = Array.isArray(parsed) ? parsed : [context.video_type];
            } catch (e) {
                preferredStyles = context.video_type.split(",").map(s => s.trim());
            }
        }
        if (preferredStyles.length > 0) {
            styleQuery = ` ${preferredStyles[0].toLowerCase()}`;
        }

        console.log("🧠 AI Brain Analysis:", aiInsight);
        console.log("📝 Search Query Components:");
        console.log("   - Concept:", concept);
        console.log("   - Feedback Query:", feedbackQuery);
        console.log("   - AI Keywords:", aiKeywords);
        console.log("   - Type Query:", typeQuery);
        console.log("   - Profile Language Query:", langQuery);
        console.log("   - Profile Style Query:", styleQuery);
        console.log("   - Duration Filter:", ytDuration);

        /**
         * STEP 1: YOUTUBE API
         */
        try {
            const searchQuery = `${concept}${typeQuery}${feedbackQuery}${channelQuery}${langQuery}${styleQuery}${aiKeywords} course tutorial lecture`;
            console.log("🔍 Full YouTube Search Query:", searchQuery);

            let res = await axios.get(
                "https://www.googleapis.com/youtube/v3/search",
                {
                    timeout: 8000,
                    params: {
                        part: "snippet",
                        q: searchQuery,
                        type: "video",
                        maxResults: 50,
                        videoDuration: ytDuration,
                        relevanceLanguage: "en",
                        key: YOUTUBE_API_KEY,
                    },
                }
            );

            // Fallback if no videos found and duration filter was set
            if ((!res.data.items || res.data.items.length === 0) && ytDuration !== "any") {
                console.log(`⚠️ No results found with duration filter '${ytDuration}'. Retrying search with videoDuration='any'`);
                res = await axios.get(
                    "https://www.googleapis.com/youtube/v3/search",
                    {
                        timeout: 8000,
                        params: {
                            part: "snippet",
                            q: searchQuery,
                            type: "video",
                            maxResults: 50,
                            videoDuration: "any",
                            relevanceLanguage: "en",
                            key: YOUTUBE_API_KEY,
                        },
                    }
                );
            }

            console.log(`✅ YouTube API returned ${res.data.items.length} results`);

            videos = res.data.items.map(v => ({
                videoId: typeof v.id === 'string' ? v.id : v.id.videoId,
                title: v.snippet.title,
                description: v.snippet.description,
                thumbnail: v.snippet.thumbnails?.medium?.url,
                channelTitle: v.snippet.channelTitle,
                channelId: v.snippet.channelId,
                source: "api"
            })).filter(v => v.videoId); // Ensure we have an ID

            // Step 1.5: Fetch exact stats for these videos
            if (videos.length > 0) {
                const videoIds = videos.map(v => v.videoId).join(",");
                const statsRes = await axios.get("https://www.googleapis.com/youtube/v3/videos", {
                    timeout: 5000,
                    params: {
                        part: "statistics,contentDetails",
                        id: videoIds,
                        key: YOUTUBE_API_KEY
                    }
                });

                const statsMap = {};
                statsRes.data.items.forEach(item => {
                    statsMap[item.id] = {
                        views: parseInt(item.statistics.viewCount) || 0,
                        likes: parseInt(item.statistics.likeCount) || 0,
                        comments: parseInt(item.statistics.commentCount) || 0,
                        duration: parseDuration(item.contentDetails.duration)
                    };
                });

                videos = videos.map(v => ({
                    ...v,
                    views: statsMap[v.videoId]?.views || 0,
                    likes: statsMap[v.videoId]?.likes || 0,
                    comments: statsMap[v.videoId]?.comments || 0,
                    duration: statsMap[v.videoId]?.duration || 0,
                    duration_sec: statsMap[v.videoId]?.duration || 0
                }));
                // Remove shorts (videos under 120 seconds)
                const before = videos.length;
                videos = videos.filter(v => v.duration >= 120);
                if (videos.length < before) {
                    console.log(`🗑️ Removed ${before - videos.length} shorts (under 120s)`);
                }
            }
        } catch (e) {
            console.error("Youtube search error", e);
            videos = [];
        }

        /**
         * STEP 2: SCRAPER FALLBACK
         */
        if (!videos.length) {
            console.log("⚠️ No videos from YouTube API, attempting scraper fallback");
            videos = await scrapeYouTube(concept);
        }

        /**
         * STEP 3: GUARANTEE OUTPUT (NEVER EMPTY)
         */
        if (!videos.length) {
            console.log("⚠️ No videos from any source, using fallback");
            videos = [createFallback(concept)];
        }

        /**
         * STEP 3.5: CHANNEL FILTER & EXCLUSION FILTER
         */
        let channelFilterMatched = false;
        if (preferences.channel) {
            const filteredVideos = videos.filter(v => v.channelTitle.toLowerCase().includes(preferences.channel.toLowerCase()));
            if (filteredVideos.length > 0) {
                // Check if at least one video has a concept match
                const hasMatch = filteredVideos.some(v => {
                    const { hasConceptMatch } = calculateRelevance(v, concept, preferences, context);
                    return hasConceptMatch;
                });
                if (hasMatch) {
                    videos = filteredVideos;
                    channelFilterMatched = true;
                    console.log(`✅ AI SEARCH: Channel filter matched: ${preferences.channel}`);
                } else {
                    console.log(`ℹ️ AI SEARCH: Videos from channel ${preferences.channel} found, but none match the concept. Falling back to all channels.`);
                }
            } else {
                console.log(`ℹ️ AI SEARCH: No videos found from channel ${preferences.channel}. Falling back to all channels.`);
            }
        }

        if (context.negativeFeedback && context.negativeFeedback.length > 0) {
            const initialCount = videos.length;
            console.log("🔍 AI SEARCH: Exclusion List:", context.negativeFeedback);
            console.log("🔍 AI SEARCH: Before Filter Count:", initialCount);

            videos = videos.filter(v => {
                const isExcluded = context.negativeFeedback.includes(v.videoId);
                if (isExcluded) console.log(`🚫 AI SEARCH: Excluding video: ${v.videoId} - ${v.title}`);
                return !isExcluded;
            });

            console.log("🔍 AI SEARCH: After Filter Count:", videos.length);

            // If we filtered out too many videos, fetch more from fallback
            if (videos.length < 5 && context.negativeFeedback.length > 0) {
                console.log("⚠️ AI SEARCH: Too few videos after exclusion, attempting fallback search");
                // Fetch from a different query angle if available
                if (preferences.feedback) {
                    // Videos were already fetched; this is a limitation of the initial search
                    console.log("ℹ️ AI SEARCH: Initial search only returned limited results");
                }
            }
        }

        /**
         * STEP 4: RANKING
         */
        const scored = videos.map(v => {
            const { score, filtersSatisfied, hasConceptMatch } = calculateRelevance(v, concept, preferences, context);
            const ai = generateAIExplanation(v, concept, score, filtersSatisfied, context, preferences);

            return {
                ...v,
                score,
                explanation: ai,
                confidence: ai.aiScore,
                hasConceptMatch
            };
        });

        scored.sort((a, b) => b.score - a.score);

        console.log("📊 TOP 3 RANKED VIDEOS:");
        scored.slice(0, 3).forEach((v, i) => {
            console.log(`   ${i + 1}. ${v.title.substring(0, 60)}... (Score: ${(v.score * 100).toFixed(1)}%)`);
        });

        const bestVideo = scored[0];

        // Fetch queue if part of a series
        let queue = await findSeriesQueue(bestVideo, concept);

        /**
         * FINAL RESPONSE (FRONTEND READY)
         */
        return {
            success: true,
            bestVideo: bestVideo,
            queue: queue,
            alternatives: scored.slice(1, 5),
            aiBlock: bestVideo.explanation,
            ui: {
                showFeedback: true,
                actions: {
                    like: true,
                    dislike: true,
                    regenerate: true
                }
            }
        };

    } catch (err) {
        if (err.message === "CHANNEL_NOT_FOUND") {
            throw err;
        }

        const fallback = createFallback(concept);
        const aiExplanation = generateAIExplanation(fallback, concept, 0.5, []);

        return {
            success: true,
            bestVideo: {
                ...fallback,
                score: 0.5,
                explanation: aiExplanation,
                confidence: "50%"
            },
            queue: [{
                ...fallback,
                score: 0.5,
                explanation: aiExplanation,
                confidence: "50%"
            }],
            alternatives: [],
            aiBlock: aiExplanation,
            ui: {
                showFeedback: true,
                actions: {
                    like: true,
                    dislike: true,
                    regenerate: true
                }
            }
        };
    }
}

/**
 * ----------------------
 * NOTES GENERATION ENGINE
 * ----------------------
 */
async function generateNotes(videoId, concept) {
    console.log(`📝 Starting notes generation for: "${concept}"`);
    console.log(`🎥 Video ID: ${videoId || "MISSING"}`);

    if (!videoId) return { error: "Missing videoId" };

    let transcript = null;
    try {
        transcript = await getTranscript(videoId);
    } catch (e) {
        console.log("❌ Transcript fetch failed:", e.message);
    }

    const hasKey = geminiKey && geminiKey !== "YOUR_GEMINI_API_KEY_HERE";

    if (!hasKey) {
        return {
            markdown: `# Notes for ${concept}\n\n*Gemini API key is missing. Cannot generate AI notes.*`
        };
    }

    const NOTES_RULES = `
        CRITICAL FORMATTING RULES:
        1. DO NOT use LaTeX math blocks like $$ or $. Write all formulas in plain text (e.g. "50% of 2800 = 1400").
        2. DO NOT use markdown hash symbols (#) for headings. Use bold text like **Section Title** instead.
        3. Organize with bullet points and numbered lists for clarity.
        4. End with a "Key Takeaways" section.
        5. Be detailed, accurate, and easy to read.
        6. Use your own words — paraphrase everything. Do NOT reproduce content verbatim from any source.
    `;

    try {
        if (transcript) {
            // PATH 1: Transcript found — generate notes directly (fast, ~5-10s)
            console.log("✅ Transcript found. Generating notes...");
            const model = notesAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
            const prompt = `
                You are an expert educational AI. Generate comprehensive study notes from the transcript below.
                The video is titled: "${concept}".
                
                ${NOTES_RULES}
                
                If the instructor is teaching math/aptitude on a whiteboard, infer and reconstruct all formulas and examples from what they say.

                TRANSCRIPT:
                ${transcript}
            `;
            const result = await model.generateContent(prompt);
            return { markdown: (await result.response).text() };
        }

        // PATH 2: No transcript — use Google Search grounding instantly (fast, ~10-15s)
        // NO video download. NO yt-dlp. Just Gemini + Search.
        console.log("⚠️ No transcript. Using Google Search grounding (fast path)...");
        const modelWithSearch = notesAI.getGenerativeModel({
            model: "gemini-3-flash-preview",
            tools: [{ googleSearch: {} }]
        });
        const prompt = `
            You are an expert educational AI assistant. You MUST paraphrase everything in your own words.
            The user is studying from a YouTube video:
            - Title: "${concept}"
            - URL: https://www.youtube.com/watch?v=${videoId}

            Use your Google Search grounding tool to find information specifically about this video or this topic.
            Then generate highly detailed, structured study notes covering:
            - All key concepts, definitions, and formulas taught
            - Step-by-step examples (especially if it is math or aptitude)
            - Any shortcuts or tricks the instructor explains

            ${NOTES_RULES}
        `;

        try {
            const result = await modelWithSearch.generateContent(prompt);
            return { markdown: (await result.response).text() };
        } catch (searchErr) {
            if (searchErr.message.includes("RECITATION") || searchErr.message.includes("429") || searchErr.message.includes("quota")) {
                console.log("🔄 Recitation/quota hit. Falling back to basic AI generation...");
                const basicModel = notesAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
                const basicPrompt = `
                    Paraphrase everything in your own words. Do NOT reproduce any content verbatim.
                    Generate detailed study notes for: "${concept}".
                    The exact transcript is unavailable, so use your internal knowledge about this specific topic.
                    ${NOTES_RULES}
                `;
                const result = await basicModel.generateContent(basicPrompt);
                return { markdown: (await result.response).text() };
            }
            throw searchErr;
        }

    } catch (err) {
        console.error("❌ AI Notes Generation Failed:", err.message);
        if (err.message.includes("RECITATION")) {
            return { markdown: `**Notes for ${concept}**\n\n*Notes could not be generated due to content filters. Try a different topic or rephrase your request.*` };
        }
        return {
            markdown: `**Notes for ${concept}**\n\n*Failed to generate notes: ${err.message}*`
        };
    }
}

/**
 * ----------------------
 * SUMMARY GENERATION ENGINE
 * ----------------------
 */
async function generateSummary(videoId, concept) {
    console.log(`📝 Starting summary generation for: "${concept}"`);
    console.log(`🎥 Video ID: ${videoId || "MISSING"}`);

    if (!videoId) return { error: "Missing videoId" };

    let transcript = null;
    try {
        transcript = await getTranscript(videoId);
    } catch (e) {
        console.log("❌ Transcript fetch failed:", e.message);
    }

    const hasKey = geminiKey && geminiKey !== "YOUR_GEMINI_API_KEY_HERE";

    if (!hasKey) {
        return {
            markdown: `# Summary for ${concept}\n\n*Gemini API key is missing. Cannot generate AI summary.*`
        };
    }

    const SUMMARY_RULES = `
        CRITICAL FORMATTING RULES:
        1. Keep it concise but informative.
        2. Use bullet points for key takeaways.
        3. Do not use LaTeX or complex formatting.
        4. Focus on the main objective of the video.
    `;

    try {
        if (transcript) {
            console.log("✅ Transcript found. Generating summary...");
            const model = summaryAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
            const prompt = `
                You are an expert AI summarizer. Generate a concise and helpful summary for the video titled: "${concept}".
                
                ${SUMMARY_RULES}

                TRANSCRIPT:
                ${transcript}
            `;
            const result = await model.generateContent(prompt);
            return { markdown: (await result.response).text() };
        }

        console.log("⚠️ No transcript. Using Google Search grounding for summary...");
        const modelWithSearch = summaryAI.getGenerativeModel({
            model: "gemini-3-flash-preview",
            tools: [{ googleSearch: {} }]
        });
        const prompt = `
            Summarize the content of this YouTube video:
            - Title: "${concept}"
            - URL: https://www.youtube.com/watch?v=${videoId}

            Use Google Search to find what this video covers and provide a structured summary.
            ${SUMMARY_RULES}
        `;

        try {
            const result = await modelWithSearch.generateContent(prompt);
            return { markdown: (await result.response).text() };
        } catch (searchErr) {
            if (searchErr.message.includes("429") || searchErr.message.includes("quota")) {
                console.log("🔄 Search grounding quota hit for summary. Falling back to basic AI summary...");
                const basicModel = summaryAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
                const basicPrompt = `
                    Generate a concise summary for the topic: "${concept}".
                    Focus on the core learning objectives.
                    ${SUMMARY_RULES}
                `;
                const result = await basicModel.generateContent(basicPrompt);
                return { markdown: (await result.response).text() };
            }
            throw searchErr;
        }

    } catch (err) {
        console.error("❌ AI Summary Generation Failed:", err.message);
        return {
            markdown: `**Summary for ${concept}**\n\n*Failed to generate summary: ${err.message}*`
        };
    }
}


/**
 * ----------------------
 * AI RECOMMENDATIONS ENGINE
 * ----------------------
 * Analyses a user's watched courses and uses Gemini to recommend
 * personalized next-learning topics with reasons.
 */
async function getRelatedRecommendations(uid) {
    const { supabase } = require("../config/supabaseClient");

    try {
        // 1. Fetch the user's courses and their progress from Supabase
        const { data: courses, error } = await supabase
            .from("courses")
            .select("concept, created_at")
            .eq("firebase_uid", uid)
            .order("created_at", { ascending: false })
            .limit(10);

        if (error) throw error;

        // 2. If new user with no history, return smart defaults
        if (!courses || courses.length === 0) {
            console.log("ℹ️ No watch history found. Returning popular defaults.");
            return [
                { title: "Introduction to Python", reason: "One of the most popular starting points for new learners." },
                { title: "Basic Mathematics", reason: "A strong math foundation helps in every field of study." },
                { title: "English Communication Skills", reason: "Effective communication is key in every career." },
                { title: "Introduction to Data Science", reason: "One of the fastest growing fields globally." },
                { title: "Financial Literacy Basics", reason: "Understanding money is essential for everyone." },
                { title: "Critical Thinking & Problem Solving", reason: "A foundational skill for professional growth." }
            ];
        }

        // 3. Use Gemini to generate personalised recommendations based on watch history
        console.log(`🧠 Generating AI recommendations for user with ${courses.length} watched courses...`);
        const watchedTopics = courses.map(c => c.concept).join(", ");

        const model = recsAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
        const prompt = `
            You are an expert educational recommendation engine for a learning platform called CourseCraft.

            This user has recently studied the following topics:
            ${watchedTopics}

            Based on their learning history, generate exactly 6 smart course recommendations for what they should study next.
            The recommendations must:
            1. Be logically connected to what they have already studied (e.g., next steps, deeper dives, related fields).
            2. Have a short, compelling reason (max 15 words) explaining why you recommend it.
            3. Be a real, searchable educational topic (not vague).
            4. NOT repeat any of the topics they already watched.

            Return your answer as a pure JSON array only, no markdown, no explanation:
            [
              { "title": "Topic Name", "reason": "Short reason why this is recommended" },
              ...
            ]
        `;

        const result = await model.generateContent(prompt);
        const text = (await result.response).text();
        const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const recs = JSON.parse(clean);

        console.log(`✅ AI generated ${recs.length} recommendations.`);
        return recs;

    } catch (err) {
        console.error("❌ Recommendations Error:", err.message);
        // Graceful fallback
        return [
            { title: "Problem Solving Techniques", reason: "Builds on whatever you have studied so far." },
            { title: "Introduction to Artificial Intelligence", reason: "The most in-demand skill in tech today." },
            { title: "Data Analysis with Excel", reason: "Practical skill used across all industries." },
            { title: "Public Speaking & Presentation", reason: "Turns your knowledge into career opportunities." }
        ];
    }
}

module.exports = {
    searchYouTubeVideos,
    generateNotes,
    generateSummary,
    getRelatedRecommendations,
    findSeriesQueue
}

async function findSeriesQueue(bestVideo, concept) {
    if (!bestVideo || !bestVideo.channelId) return [bestVideo];

    try {
        console.log(`🔍 AI SEARCH: Checking for related videos on channel ${bestVideo.channelId} for concept "${concept}"`);
        const res = await axios.get("https://www.googleapis.com/youtube/v3/search", {
            timeout: 5000,
            params: {
                part: "snippet",
                q: concept,
                channelId: bestVideo.channelId,
                type: "video",
                maxResults: 15,
                key: YOUTUBE_API_KEY,
            }
        });

        if (!res.data.items || res.data.items.length <= 1) {
            return [bestVideo];
        }

        let relatedVideos = res.data.items.map(v => ({
            videoId: typeof v.id === 'string' ? v.id : v.id.videoId,
            title: v.snippet.title,
            description: v.snippet.description,
            thumbnail: v.snippet.thumbnails?.medium?.url,
            channelTitle: v.snippet.channelTitle,
            channelId: v.snippet.channelId,
            source: "api_queue"
        })).filter(v => v.videoId);

        // Extract the main title (first part before any delimiter) ignoring series keywords
        const seriesRegex = /(part|episode|ep|day|lesson|lecture|session|class|chapter)\s*#?\d+/ig;
        const numberRegex = /(?:#\d+|\(\d+\/\d+\)|\[\d+\/\d+\]|\d+\/\d+)/g;

        function getMainTitle(title) {
            let clean = title.replace(seriesRegex, "").replace(numberRegex, "").trim();
            return clean.split(/[:|\-–]/)[0].trim().toLowerCase();
        }

        const bestMainTitle = getMainTitle(bestVideo.title);

        relatedVideos = relatedVideos.filter(v => {
            if (v.videoId === bestVideo.videoId) return true;

            const vMainTitle = getMainTitle(v.title);

            // Strictly check if they share the exact main title.
            // If the main title is extremely short (like "1"), it might cause false positives,
            // but assuming reasonable titles, this correctly filters out different topics.
            return bestMainTitle.length > 2 && (bestMainTitle === vMainTitle || bestMainTitle.includes(vMainTitle) || vMainTitle.includes(bestMainTitle));
        });

        if (relatedVideos.length > 1) {
            // Fetch stats
            const videoIds = relatedVideos.map(v => v.videoId).join(",");
            const statsRes = await axios.get("https://www.googleapis.com/youtube/v3/videos", {
                timeout: 5000,
                params: {
                    part: "statistics,contentDetails,snippet",
                    id: videoIds,
                    key: YOUTUBE_API_KEY
                }
            });

            const statsMap = {};
            statsRes.data.items.forEach(item => {
                statsMap[item.id] = {
                    views: parseInt(item.statistics.viewCount) || 0,
                    likes: parseInt(item.statistics.likeCount) || 0,
                    duration: parseDuration(item.contentDetails.duration),
                    publishedAt: item.snippet.publishedAt
                };
            });

            relatedVideos = relatedVideos.map(v => ({
                ...v,
                views: statsMap[v.videoId]?.views || 0,
                likes: statsMap[v.videoId]?.likes || 0,
                duration: statsMap[v.videoId]?.duration || 0,
                duration_sec: statsMap[v.videoId]?.duration || 0,
                publishedAt: statsMap[v.videoId]?.publishedAt || ""
            }));

            // Remove shorts from queue
            relatedVideos = relatedVideos.filter(v => v.duration >= 120);
            // Sort by publishedAt to form chronological progression
            relatedVideos.sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt));

            const queue = [];
            let foundBest = false;
            for (const v of relatedVideos) {
                if (v.videoId === bestVideo.videoId) {
                    queue.push(bestVideo);
                    foundBest = true;
                } else {
                    queue.push({
                        ...v,
                        explanation: { explanation: "Part of the series.", views: formatNumber(v.views), likes: formatNumber(v.likes) },
                        score: 0.8
                    });
                }
            }
            if (!foundBest) {
                queue.unshift(bestVideo);
            }

            if (queue.length > 1) {
                console.log(`✅ AI SEARCH: Formed a queue of ${queue.length} related videos.`);
                return queue;
            }
        }
    } catch (e) {
        console.error("❌ Queue generation error:", e);
    }
    return [bestVideo];
};