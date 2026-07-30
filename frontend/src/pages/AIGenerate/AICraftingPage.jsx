import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../../components/Common/Logo";
import { auth } from "../../config/firebase";
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";
import axios from "axios";
import Navbar from "../../components/Common/Navbar";

<<<<<<< HEAD
const DURATION_LABELS = { medium: "MEDIUM (4-20 MINS)", long: "LONG (20-40 MINS)", xlarge: "XLARGE (40+ MINS)" };

=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
const EDUCATIONAL_SUGGESTIONS = [
  { text: "React Hooks", x: 15, y: 20 },
  { text: "RAG", x: 75, y: 15 },
  { text: "Linked Lists", x: 25, y: 75 },
  { text: "Docker", x: 80, y: 70 },
  { text: "SQL Joins", x: 10, y: 50 },
  { text: "JWT", x: 85, y: 30 },
  { text: "Embeddings", x: 40, y: 10 },
  { text: "WebSockets", x: 60, y: 85 },
  { text: "Tokenization", x: 50, y: 30 },
  { text: "Binary Search", x: 20, y: 85 },
  { text: "Kubernetes", x: 90, y: 50 },
  { text: "AES Encryption", x: 5, y: 10 },
  { text: "REST APIs", x: 35, y: 60 },
  { text: "Redis", x: 72, y: 22 },
  { text: "OAuth", x: 55, y: 18 },
  { text: "Graph Traversal", x: 30, y: 38 },
  { text: "Caching", x: 92, y: 78 },
  { text: "Trie", x: 12, y: 88 },
  { text: "Git Rebase", x: 62, y: 58 },
  { text: "Rate Limiting", x: 48, y: 72 },
  { text: "Load Balancing", x: 78, y: 88 },
  { text: "Vector Search", x: 8, y: 32 },
  { text: "Prompt Engineering", x: 42, y: 80 },
  { text: "Process Scheduling", x: 43, y: 92 }
];

export default function AICraftingPage() {
  const navigate = useNavigate();
  const { language: appLang } = useTheme();
  const t = translations[appLang];

  const [concept, setConcept] = useState("");
  const [bestVideo, setBestVideo] = useState(null);
  const [queue, setQueue] = useState([]);
  const [currentQueueIndex, setCurrentQueueIndex] = useState(0);

  const removeFromQueue = async (index, e) => {
    e.stopPropagation();
    const videoToDelete = queue[index];
    const newQueue = [...queue];
    newQueue.splice(index, 1);
    
    // Sync with backend if course exists
    if (courseId && videoToDelete?.videoId) {
      try {
        await axios.post(`http://localhost:5001/api/users/delete-video/${courseId}/${videoToDelete.videoId}`);
      } catch (err) {
        console.error("Failed to delete video from DB:", err);
      }
    }

    if (index < currentQueueIndex) {
        setCurrentQueueIndex(currentQueueIndex - 1);
    } else if (index === currentQueueIndex) {
        if (newQueue.length > index) {
            setBestVideo(newQueue[index]);
            setLastProgress(0);
        } else if (newQueue.length > 0) {
            setCurrentQueueIndex(newQueue.length - 1);
            setBestVideo(newQueue[newQueue.length - 1]);
            setLastProgress(0);
        }
    }
    setQueue(newQueue);
  };
  const [type, setType] = useState("teaching");
<<<<<<< HEAD
  const [duration, setDuration] = useState("medium");
=======
  const [duration, setDuration] = useState("any");
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  const [channel, setChannel] = useState("");
  const [aiRationale, setAiRationale] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(null);
  const [uid, setUid] = useState(null);
  const [courseId, setCourseId] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [contentId, setContentId] = useState(null);
  const [error, setError] = useState(null);

  const playerRef = useRef(null);
  const playerSectionRef = useRef(null);
  const trackingTimer = useRef(null);
  const searchInputRef = useRef(null);
  const [lastProgress, setLastProgress] = useState(0);
<<<<<<< HEAD
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { alert("Speech recognition not supported in this browser."); return; }
    if (recognitionRef.current) recognitionRef.current.stop();
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (e) => {
      setConcept(prev => prev + e.results[0][0].transcript);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  };
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

  // 🖱️ INTERACTIVE DISCOVERY CURSOR
  //const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  //const [smoothPos, setSmoothPos] = useState({ x: 0, y: 0 });
  const [activeSuggestion, setActiveSuggestion] = useState("Anything");

  // useEffect(() => {
  //   const handleMouseMove = (e) => {
  //     setMousePos({ x: e.clientX, y: e.clientY });
      
  //     const winW = window.innerWidth;
  //     const winH = window.innerHeight;
  //     const mouseXPercent = (e.clientX / winW) * 100;
  //     const mouseYPercent = (e.clientY / winH) * 100;

  //     let closest = EDUCATIONAL_SUGGESTIONS[0];
  //     let minDocs = 1000;
  //     EDUCATIONAL_SUGGESTIONS.forEach(s => {
  //       const dist = Math.sqrt(Math.pow(s.x - mouseXPercent, 2) + Math.pow(s.y - mouseYPercent, 2));
  //       if (dist < minDocs) {
  //         minDocs = dist;
  //         closest = s;
  //       }
  //     });
  //     setActiveSuggestion(closest.text);
  //   };
  useEffect(() => {
  const handleMouseMove = (e) => {
    const winW = window.innerWidth;
    const winH = window.innerHeight;

    const mouseXPercent = (e.clientX / winW) * 100;
    const mouseYPercent = ((e.clientY - 100) / (winH * 0.75)) * 100;

    let closest = EDUCATIONAL_SUGGESTIONS[0];
    let minDist = Infinity;

    EDUCATIONAL_SUGGESTIONS.forEach((topic) => {
      const d = Math.hypot(
        topic.x - mouseXPercent,
        topic.y - mouseYPercent
      );

      if (d < minDist) {
        minDist = d;
        closest = topic;
      }
    });

    setActiveSuggestion(closest.text);
  };

  window.addEventListener("mousemove", handleMouseMove);

  return () =>
    window.removeEventListener("mousemove", handleMouseMove);
}, []);

  //   let raf;
  //   const updateSmoothPos = () => {
  //     setSmoothPos(prev => ({
  //       x: prev.x + (mousePos.x - prev.x) * 0.1,
  //       y: prev.y + (mousePos.y - prev.y) * 0.1
  //     }));
  //     raf = requestAnimationFrame(updateSmoothPos);
  //   };
  //   raf = requestAnimationFrame(updateSmoothPos);

  //   return () => {
  //     window.removeEventListener("mousemove", handleMouseMove);
  //     cancelAnimationFrame(raf);
  //   };
  // }, [mousePos]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cId = params.get("courseId");
    const topic = params.get("topic");
    if (cId) setCourseId(cId);
    if (topic) setConcept(topic);
    if (auth.currentUser) setUid(auth.currentUser.uid);
  }, []);

  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(tag);
    }
    return () => { if (trackingTimer.current) clearInterval(trackingTimer.current); };
  }, []);

  const fetchVideos = async (userFeedback = "", excludeId = null) => {
    if (!concept.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams(window.location.search);
      let currentCourseId = params.get("courseId") || courseId;
      
      console.log("🎬 FETCH VIDEOS: Searching for concept:", concept);
      console.log("🧭 FRONTEND: calling backend with topic", concept);
      
      // 1. PERFORM SEARCH & VALIDATION FIRST
      const res = await axios.post("http://localhost:5001/api/youtube", {
        concept,
        preferences: { type, feedback: userFeedback, duration, channel, excludeId },
        uid: uid || auth.currentUser?.uid,
        courseId: currentCourseId // Might be null for new courses
      });
      
      console.log("📬 FRONTEND: backend response", res.data);

      // 2. CHECK VALIDATION
      if (res.data.type === "non-educational-content") {
        setError({
          title: "Non-Educational Content",
          message: res.data.error || "This might not be an educational topic so a course cannot be generated for this."
        });
        setAiRationale(null);
        setBestVideo(null);
        setLoading(false);
        return;
      }

      if (res.data.type === "validation-error") {
        setError({
          title: "Topic Validation Unavailable",
          message: res.data.error || "Unable to validate the topic at the moment. Please try again."
        });
        setAiRationale(null);
        setBestVideo(null);
        setLoading(false);
        return;
      }

      // 3. SAVE VIDEOS TO COURSE (NEW OR EXISTING)
      if (res.data.success !== false) {
        try {
          if (!currentCourseId) {
            const courseRes = await axios.post("http://localhost:5001/api/users/create-course", {
              uid: uid || auth.currentUser?.uid,
              concept,
              videoType: type
            });
            currentCourseId = courseRes.data.courseId;
            setCourseId(currentCourseId);
          }
          
          // Link the found video(s) to the course ID
          if (res.data.queue && res.data.queue.length > 0) {
            await Promise.all(
              res.data.queue.map(v =>
                axios.post("http://localhost:5001/api/users/save-video", {
                  courseId: currentCourseId,
                  video: v
                })
              )
            );
          } else if (res.data.bestVideo) {
            await axios.post("http://localhost:5001/api/users/save-video", {
              courseId: currentCourseId,
              video: res.data.bestVideo
            });
          }
        } catch (createErr) {
          console.error("❌ Course saving failed:", createErr);
        }
      }
      
      setError(null);
      
      console.log("✅ FETCH VIDEOS: Response received");
      console.log("✅ FETCH VIDEOS: Best video:", res.data.bestVideo?.videoId, res.data.bestVideo?.title);
      
      if (res.data.bestVideo) {
        setQueue(res.data.queue || [res.data.bestVideo]);
        setCurrentQueueIndex(0);
        setBestVideo(res.data.bestVideo);
        setAiRationale(res.data.aiBlock || null);
        setLastProgress(0);
        
        // Auto-scroll to video section
        setTimeout(() => {
          playerSectionRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 300);
      } else {
        alert(t.noVideosFound);
      }
    } catch (err) { 
      console.error("❌ FETCH VIDEOS ERROR:", err); 
      setError({
        title: "Search Error",
        message: err.response?.data?.type === "validation-error"
          ? (err.response?.data?.error || "Unable to validate the topic at the moment. Please try again.")
          : (err.response?.data?.error || "We couldn't process this request. Please try a different topic.")
      });
    } finally { 
      setLoading(false); 
    }
  };

  const regenerate = async () => {
    if (!concept.trim()) return;
    setLoading(true);
    setBestVideo(null); // Force reset to ensure player re-renders
    
    try {
      // Capture feedback BEFORE clearing state
      const currentFeedback = feedback.trim();
      const currentRating = feedbackRating;
      const previousVideoId = bestVideo?.videoId;
      
      console.log("🔄 REGENERATE: Starting with feedback:", currentFeedback);
      console.log("🔄 REGENERATE: Rating:", currentRating);
      console.log("🔄 REGENERATE: Excluding video:", previousVideoId);
      
      // Send feedback if rating or text exists
      if (currentRating || currentFeedback) {
        console.log("📊 Saving user feedback to database");
        await axios.post("http://localhost:5001/api/users/feedback", {
          uid: uid || auth.currentUser?.uid,
          videoId: previousVideoId,
          rating: currentRating || "neutral",
          feedbackText: currentFeedback
        });
      }
      
      // Clear rating/feedback for the new video
      setFeedbackRating(null);
      setFeedback("");
      
      // Search for new video with feedback and exclusion
      console.log("🎯 Fetching new video with feedback analysis");
      await fetchVideos(currentFeedback, previousVideoId);
    } catch (err) { 
      console.error("❌ Regenerate error:", err); 
    } finally { 
      setLoading(false); 
    }
  };

  const saveProgress = async (video, milestone, cid) => {
    const userId = uid || auth.currentUser?.uid;
    const targetCid = cid || new URLSearchParams(window.location.search).get("courseId") || courseId;
    if (!userId || !video || !targetCid) return;
    try {
      const res = await axios.post("http://localhost:5001/api/users/save-video", {
        uid: userId,
        courseId: targetCid,
        video: { ...video, progress: milestone }
      });
      if (res.data.contentId) setContentId(res.data.contentId);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    if (bestVideo && window.YT) {
      const timeout = setTimeout(() => {
        if (playerRef.current) playerRef.current.destroy?.();
        playerRef.current = new window.YT.Player("player-container", {
          videoId: bestVideo.videoId,
          height: "100%", width: "100%",
          playerVars: { autoplay: 1 },
          events: {
            onStateChange: (event) => {
              if (event.data === window.YT.PlayerState.PLAYING) {
                if (trackingTimer.current) clearInterval(trackingTimer.current);
                trackingTimer.current = setInterval(() => {
                  const p = playerRef.current;
                  if (p?.getCurrentTime && p?.getDuration) {
                    const percent = Math.round((p.getCurrentTime() / p.getDuration()) * 100);
                    let milestone = percent >= 90 ? 100 : percent >= 50 ? 50 : percent >= 5 ? 5 : 0;
                    if (milestone > lastProgress) {
                      setLastProgress(milestone);
                      saveProgress(bestVideo, milestone);
                    }
                  }
                }, 4000);
              } else if (event.data === window.YT.PlayerState.PAUSED) clearInterval(trackingTimer.current);
            }
          }
        });
      }, 400);
      return () => { clearTimeout(timeout); if (playerRef.current) playerRef.current.destroy?.(); };
    }
  }, [bestVideo]);

  const showSuggestions = !concept.trim();

  return (
    <div style={{ background: "var(--bg-color)", minHeight: "100vh", fontFamily: "'Inter', sans-serif", color: "var(--text-color)", cursor: "default", overflowX: "hidden", position: "relative" }}>
      
      {/* 📍 BACKGROUND SUGGESTIONS */}
      {/* {showSuggestions && EDUCATIONAL_SUGGESTIONS.map((s, i) => ( <div key={i}
      onClick={() => {
          setConcept(s.text);
          setActiveSuggestion(s.text);
      }} style={{ 
          position: "absolute", 
          left: `${s.x}%`, 
          top: `${s.y}%`, 
          fontSize: "14px", 
          fontWeight: "700", 
          color: activeSuggestion === s.text ? "var(--text-color)" : "var(--secondary-text)", 
          opacity: activeSuggestion === s.text ? 1 : 0.15,
          transition: "all 0.4s",
          pointerEvents: "none",
          transform: activeSuggestion === s.text ? "scale(1.2)" : "scale(1)"
        }}>
          {s.text}
        </div>
      ))} */}
      {showSuggestions &&
  EDUCATIONAL_SUGGESTIONS.map((s, i) => (
    <div
      key={i}
      onClick={() => {
        setConcept(s.text);
        setActiveSuggestion(s.text);
        searchInputRef.current?.focus();
      }}
      style={{
        position: "absolute",
        left: `${s.x}%`,
        top: `${s.y}%`,
        fontSize: "14px",
        fontWeight: "700",
        zIndex: 55,
        color:
          activeSuggestion === s.text
            ? "var(--text-color)"
            : "var(--secondary-text)",
        opacity: activeSuggestion === s.text ? 1 : 0.15,
        transition: "all 0.3s ease",
        transform:
          activeSuggestion === s.text
            ? "scale(1.1)"
            : "scale(1)",
        pointerEvents: "auto",
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      {s.text}
    </div>
  ))}

      {/* 📍 BLACK DOT CURSOR */}
      {/*<div style={{ position: "fixed", left: mousePos.x, top: mousePos.y, width: "10px", height: "10px", background: "black", borderRadius: "50%", pointerEvents: "none", zIndex: 10000, transform: "translate(-50%, -50%)" }} />*/}
      
      {/* 📍 SPIDER BOXES */}
      {/* {showSuggestions && [0, 1, 2].map((i) => {
        const angle = (i * 40) - 40; 
        const dist = 100 + (i * 10);
        return (
          <div key={i} style={{ position: "fixed", left: smoothPos.x, top: smoothPos.y, pointerEvents: "none", zIndex: 9999, transform: `rotate(${angle}deg) translateX(${dist}px)` }}>
            <div style={{ position: "absolute", left: -dist, top: 0, width: dist, height: "1px", background: "rgba(0,0,0,0.1)", transformOrigin: "left" }} />
            <div style={{ 
              transform: `rotate(${-angle}deg)`, 
              background: "var(--card-bg)", 
              backdropFilter: "blur(8px)", 
              padding: "8px 16px", 
              borderRadius: "12px", 
              border: "1px solid var(--border-color)", 
              fontSize: "12px", 
              fontWeight: "800", 
              color: "var(--text-color)", 
              boxShadow: "0 8px 24px rgba(0,0,0,0.06)", 
              whiteSpace: "nowrap"
            }}>
              {i === 0 ? activeSuggestion : EDUCATIONAL_SUGGESTIONS[(EDUCATIONAL_SUGGESTIONS.findIndex(s => s.text === activeSuggestion) + i) % EDUCATIONAL_SUGGESTIONS.length].text}
            </div>
          </div>
        );
      })} */}

      {/* NAVBAR */}
      <Navbar />

      <div style={{ textAlign: "center", marginTop: "20px", position: "relative", zIndex: 50 }}>
        <h1 style={{ fontSize: "20px", fontWeight: "900", letterSpacing: "3px", margin: 0, color: "var(--text-color)", opacity: 0.8 }}>{t.aiCourseCrafter.toUpperCase()}</h1>
      </div>

      {/* MAIN CRAFTING ZONE */}
      <div style={{ height: "55vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 40px", position: "relative", zIndex: 60, pointerEvents: "none" }}>
        
        <div style={{ width: "100%", maxWidth: "1000px", position: "relative", pointerEvents: "auto" }}>
          
          <div style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "30px" }}>
            {/* SEARCH BAR */}
            <div style={{ flex: 1, position: "relative" }}>
              <input
                ref={searchInputRef}
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                placeholder=""
                style={{
                  width: "100%",
<<<<<<< HEAD
                  padding: "24px 60px 24px 32px",
=======
                  padding: "24px 32px",
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                  borderRadius: "24px",
                  border: "none",
                  background: "var(--card-bg)",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.08)",
                  fontSize: "20px",
                  fontWeight: "700",
                  color: "var(--text-color)",
                  cursor: "text",
                  outline: "none"
                }}
<<<<<<< HEAD
                onKeyDown={(e) => e.key === "Enter" && concept.trim() && fetchVideos()}
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
              />
              {!concept && (
                <div style={{ position: "absolute", left: "32px", top: "50%", transform: "translateY(-50%)", pointerEvents: "auto", cursor:"pointer", color: "var(--secondary-text)", opacity: 0.5, fontSize: "20px", fontStyle: "italic", fontWeight: "500" }}>
                  I want to learn <span style={{ color: "black", fontWeight: "800" }}>{activeSuggestion}</span>...
                </div>
              )}
<<<<<<< HEAD
              <button
                onClick={startListening}
                className={`ai-craft-mic ${listening ? "listening" : ""}`}
                title="Voice input"
                style={{
                  position: "absolute",
                  right: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "40px",
                  height: "40px",
                  borderRadius: "12px",
                  border: "none",
                  background: listening ? "rgba(239,68,68,0.1)" : "var(--card-bg)",
                  color: listening ? "#ef4444" : "var(--secondary-text)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s",
                  zIndex: 2
                }}
              >
                {listening ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="2" width="6" height="11" rx="3" ry="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="2" width="6" height="11" rx="3" ry="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="2" x2="22" y2="22"/></svg>
                )}
              </button>
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            </div>

            {/* FILTER BUTTON */}
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className="premium-btn"
              style={{ padding: "24px 32px", background: "var(--card-bg)", border: "none", borderRadius: "24px", cursor: "pointer", fontSize: "14px", fontWeight: "900", color: "var(--text-color)", boxShadow: "0 20px 60px rgba(0,0,0,0.08)" }}>
              FILTER
            </button>
          </div>

          {/* AI ERROR CARD (PREMIUM) */}
          {error && (
            <div style={{
              marginTop: "20px",
              marginBottom: "10px",
              padding: "20px 24px",
              background: "rgba(239, 68, 68, 0.03)",
              border: "1px solid rgba(239, 68, 68, 0.15)",
              borderRadius: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              width: "100%",
              maxWidth: "800px",
              margin: "20px auto 10px",
              animation: "slideDown 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#ef4444" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                <span style={{ fontWeight: "900", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px" }}>{error.title}</span>
              </div>
              <p style={{ fontSize: "14px", color: "var(--text-color)", opacity: 0.8, margin: 0, fontWeight: "600", lineHeight: "1.5" }}>
                {error.message}
              </p>
            </div>
          )}

          {/* GENERATE BUTTON */}
          <div style={{ display: "flex", justifyContent: "center", width: "100%", marginTop: "30px" }}>
            <button 
              onClick={() => fetchVideos()}
              disabled={loading}
              className="glossy-button premium-btn"
              style={{ 
                padding: "24px 60px", 
                background: "linear-gradient(135deg, #0B3954, #1a6a8a)", 
                color: "white", 
                border: "none", 
                borderRadius: "24px", 
                cursor: "pointer", 
                fontSize: "15px", 
                fontWeight: "900", 
                boxShadow: "0 20px 60px rgba(11,57,84,0.3)",
                position: "relative",
                overflow: "hidden",
                whiteSpace: "nowrap",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                minWidth: "300px"
              }}>
              {loading ? (
                <>
                  <div className="bulb-loader white"></div>
                  <span style={{ position: "relative", zIndex: 2, opacity: 0.8 }}>CRAFTING...</span>
                </>
              ) : (
                <span style={{ position: "relative", zIndex: 2 }}>GENERATE MY LESSON</span>
              )}
              <div className="gloss-shine"></div>
            </button>
          </div>
        </div>

        {/* FILTERS */}
        {showFilters && (
          <div style={{ marginTop: "30px", display: "flex", gap: "16px", animation: "slideDown 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)", flexWrap: "wrap", justifyContent: "center" }}>
             <div style={{ background: "var(--card-bg)", padding: "10px 24px", borderRadius: "16px", border: "1px solid var(--border-color)", display: "flex", gap: "12px", alignItems: "center" }}>
               <span style={{ fontSize: "12px", fontWeight: "900", color: "var(--secondary-text)" }}>DURATION</span>
               <select value={duration} onChange={(e) => setDuration(e.target.value)} style={{ background: "none", border: "none", color: "var(--text-color)", fontWeight: "800", cursor: "none", outline: "none", fontSize: "14px" }}>
<<<<<<< HEAD
                  <option value="medium" selected>MEDIUM (4-20 MINS)</option>
                  <option value="long">LONG (20-40 MINS)</option>
                  <option value="xlarge">XLARGE (40+ MINS)</option>
=======
                 <option value="any">ANY</option>
                 <option value="short">SHORT (5-10 MINS)</option>
                 <option value="medium">MEDIUM (10-20 MINS)</option>
                 <option value="long">LONG (20-40 MINS)</option>
                 <option value="xlarge">XLARGE (40+ MINS)</option>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
               </select>
             </div>
             
             <div style={{ background: "var(--card-bg)", padding: "10px 24px", borderRadius: "16px", border: "1px solid var(--border-color)", display: "flex", gap: "12px", alignItems: "center" }}>
               <span style={{ fontSize: "12px", fontWeight: "900", color: "var(--secondary-text)" }}>CHANNEL</span>
               <input 
                 type="text" 
                 value={channel} 
                 onChange={(e) => setChannel(e.target.value)} 
                 placeholder="Any channel" 
                 style={{ background: "none", border: "none", color: "var(--text-color)", fontWeight: "800", outline: "none", fontSize: "14px", width: "120px", cursor: "none" }} 
               />
             </div>
          </div>
        )}
      </div>

      {/* PLAYER SECTION (Reduced Size) */}
      {bestVideo && (
        <div ref={playerSectionRef} style={{ padding: "60px 40px", background: "var(--card-bg)", borderRadius: "60px 60px 0 0", boxShadow: "0 -20px 60px rgba(0,0,0,0.05)", position: "relative", zIndex: 60 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "30px", maxWidth: "850px", margin: "0 auto", alignItems: "center" }}>
            
            <div style={{ width: "100%", minWidth: 0 }}>
              <div id="player-container" style={{ width: "100%", aspectRatio: "16/9", borderRadius: "32px", overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.25)" }} />
              <div style={{ marginTop: "40px", width: "100%" }}>
                <h2 style={{ fontSize: "28px", fontWeight: "900", color: "var(--text-color)" }}>{bestVideo.title}</h2>
              
              {/* AI RATIONALE SECTION */}
              {aiRationale && typeof aiRationale === 'object' ? (
                <div style={{ marginTop: "30px", padding: "24px", background: "rgba(11,57,84,0.03)", border: "1px solid rgba(11,57,84,0.1)", borderRadius: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                    <div style={{ background: "#0B3954", color: "white", padding: "4px 10px", borderRadius: "8px", fontSize: "12px", fontWeight: "800" }}>AI ANALYSIS</div>
                    <span style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-color)" }}>Why we chose this video</span>
                  </div>
                  <p style={{ fontSize: "15px", color: "var(--secondary-text)", lineHeight: "1.6", marginBottom: "20px", fontWeight: "500" }}>
                    {aiRationale.explanation}
                  </p>
                  
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "16px", marginBottom: "20px" }}>
                    <div style={{ background: "var(--card-bg)", padding: "16px", borderRadius: "16px", border: "1px solid var(--border-color)", textAlign: "center" }}>
                      <div style={{ fontSize: "20px", fontWeight: "900", color: "#0B3954" }}>{aiRationale.views}</div>
                      <div style={{ fontSize: "11px", fontWeight: "800", color: "var(--secondary-text)", marginTop: "4px" }}>VIEWS</div>
                    </div>
                    <div style={{ background: "var(--card-bg)", padding: "16px", borderRadius: "16px", border: "1px solid var(--border-color)", textAlign: "center" }}>
                      <div style={{ fontSize: "20px", fontWeight: "900", color: "#0B3954" }}>{aiRationale.likes}</div>
                      <div style={{ fontSize: "11px", fontWeight: "800", color: "var(--secondary-text)", marginTop: "4px" }}>LIKES</div>
                    </div>
                    <div style={{ background: "var(--card-bg)", padding: "16px", borderRadius: "16px", border: "1px solid var(--border-color)", textAlign: "center" }}>
                      <div style={{ fontSize: "20px", fontWeight: "900", color: "#0B3954" }}>{aiRationale.comments}</div>
                      <div style={{ fontSize: "11px", fontWeight: "800", color: "var(--secondary-text)", marginTop: "4px" }}>COMMENTS</div>
                    </div>
                    <div style={{ background: "var(--card-bg)", padding: "16px", borderRadius: "16px", border: "1px solid var(--border-color)", textAlign: "center" }}>
                      <div style={{ fontSize: "20px", fontWeight: "900", color: "#0B3954" }}>{aiRationale.aiScore}</div>
                      <div style={{ fontSize: "11px", fontWeight: "800", color: "var(--secondary-text)", marginTop: "4px" }}>AI SCORE</div>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                    <span style={{ fontSize: "12px", fontWeight: "800", color: "var(--secondary-text)", display: "flex", alignItems: "center", marginRight: "8px" }}>CHANNEL: {aiRationale.channel}</span>
                    {aiRationale.filtersSatisfied?.map((filter, i) => (
                       <span key={i} style={{ background: "rgba(74, 222, 128, 0.15)", color: "#16a34a", padding: "4px 10px", borderRadius: "8px", fontSize: "11px", fontWeight: "800", border: "1px solid rgba(74, 222, 128, 0.3)" }}>
                         ✓ {filter}
                       </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p style={{ fontSize: "16px", color: "var(--secondary-text)", lineHeight: "1.7", margin: "20px 0 40px" }}>
                  {typeof aiRationale === 'string' ? aiRationale : ""}
                </p>
              )}

              {/* FEEDBACK BOX - Conditional */}
              {feedbackRating === "thumbs_down" && (
                <div style={{ marginTop: "30px", animation: "slideDown 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)" }}>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder={t.tellUsWhy}
                    style={{
                      width: "100%",
                      minHeight: "100px",
                      padding: "20px",
                      borderRadius: "20px",
                      background: "rgba(11,57,84,0.03)",
                      border: "1px solid var(--border-color)",
                      color: "var(--text-color)",
                      fontSize: "14px",
                      fontWeight: "500",
                      resize: "none",
                      outline: "none",
                      fontFamily: "inherit",
                      cursor: "text"
                    }}
                  />
                </div>
              )}

              <div style={{ display: "flex", gap: "16px", marginTop: "20px", flexWrap: "wrap", alignItems: "center" }}>
                <button onClick={() => setFeedbackRating("thumbs_up")} className="premium-btn" style={{ padding: "10px 20px", borderRadius: "14px", border: `2px solid ${feedbackRating === "thumbs_up" ? "#22c55e" : "var(--border-color)"}`, background: feedbackRating === "thumbs_up" ? "rgba(74, 222, 128, 0.1)" : "none", fontWeight: "900", cursor: "pointer", color: feedbackRating === "thumbs_up" ? "#16a34a" : "var(--text-color)", fontSize: "13px" }}>GOOD</button>
                <button onClick={() => setFeedbackRating("thumbs_down")} className="premium-btn" style={{ padding: "10px 20px", borderRadius: "14px", border: `2px solid ${feedbackRating === "thumbs_down" ? "#ef4444" : "var(--border-color)"}`, background: feedbackRating === "thumbs_down" ? "rgba(248, 113, 113, 0.1)" : "none", fontWeight: "900", cursor: "pointer", color: feedbackRating === "thumbs_down" ? "#ef4444" : "var(--text-color)", fontSize: "13px" }}>NOT GOOD</button>
                <button onClick={regenerate} className="premium-btn" style={{ padding: "14px 28px", background: "#0B3954", color: "white", borderRadius: "14px", border: "none", fontWeight: "900", cursor: "pointer", fontSize: "13px", position: "relative", overflow: "hidden" }}>
                  <span style={{ position: "relative", zIndex: 2 }}>REGENERATE</span>
                  <div className="gloss-shine"></div>
                </button>

                <div style={{ width: "100%", height: "1px", background: "var(--border-color)", margin: "10px 0" }}></div>

                {/* GENERATE NOTES BUTTON */}
                <button 
                  onClick={async () => {
                    const userId = uid || auth.currentUser?.uid;
                    const targetCid = courseId || new URLSearchParams(window.location.search).get("courseId");
                    
                    if (!bestVideo) return;
                    
                    try {
                      const res = await axios.post("http://localhost:5001/api/users/save-video", {
                        uid: userId,
                        courseId: targetCid,
                        video: { ...bestVideo, progress: lastProgress }
                      });
                      
                      const id = res.data.contentId;
                      if (id) {
                        navigate(`/notes/${id}`, { 
                          state: { 
                            concept: bestVideo.title, 
                            videoId: bestVideo.videoId 
                          } 
                        });
                      } else {
                        alert("Could not initialize notes. Please try again.");
                      }
                    } catch (e) {
                      console.error("Notes Error:", e);
                      alert("Error generating notes: " + (e.response?.data?.error || e.message));
                    }
                  }}
                  className="glossy-button premium-btn"
                  style={{
                    position: "relative",
                    padding: "14px 32px",
                    background: "linear-gradient(135deg, #0B3954, #1a6a8a)",
                    color: "white",
                    border: "none",
                    borderRadius: "14px",
                    fontWeight: "900",
                    cursor: "none",
                    fontSize: "13px",
                    boxShadow: "0 10px 25px rgba(11, 57, 84, 0.25)",
                    overflow: "hidden",
                    transition: "transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                  }}
                  onMouseEnter={e => e.target.style.transform = "scale(1.05) translateY(-2px)"}
                  onMouseLeave={e => e.target.style.transform = "scale(1) translateY(0)"}
                >
                  <span style={{ position: "relative", zIndex: 2 }}>GENERATE NOTES</span>
                  <div className="gloss-shine"></div>
                </button>

                {/* NEXT VIDEO BUTTON */}
                {queue.length > 1 && currentQueueIndex < queue.length - 1 && (
                  <button 
                    onClick={() => {
                      const nextIdx = currentQueueIndex + 1;
                      setCurrentQueueIndex(nextIdx);
                      setBestVideo(queue[nextIdx]);
                      setLastProgress(0);
                      window.scrollTo({ top: playerSectionRef.current?.offsetTop, behavior: "smooth" });
                    }}
                    className="premium-btn"
                    style={{
                      padding: "14px 28px",
                      background: "#16a34a",
                      color: "white",
                      border: "none",
                      borderRadius: "14px",
                      fontWeight: "900",
                      cursor: "pointer",
                      fontSize: "13px",
                      boxShadow: "0 10px 25px rgba(22, 163, 74, 0.25)"
                    }}
                  >
                    NEXT PART ▶
                  </button>
                )}

              </div>
            </div>
          </div>

          {/* QUEUE BELOW */}
          {queue.length > 1 && (
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px", marginTop: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px", paddingBottom: "16px", borderBottom: "1px solid var(--border-color)" }}>
                <div style={{ background: "#0B3954", color: "white", padding: "6px 12px", borderRadius: "10px", fontSize: "12px", fontWeight: "900" }}>SERIES</div>
                <h3 style={{ fontSize: "18px", fontWeight: "900", margin: 0, color: "var(--text-color)" }}>Course Queue ({currentQueueIndex + 1}/{queue.length})</h3>
              </div>
              
              {queue.map((v, i) => (
                <div key={v.videoId} 
                  onClick={() => {
                    setCurrentQueueIndex(i);
                    setBestVideo(queue[i]);
                    setLastProgress(0);
                    window.scrollTo({ top: playerSectionRef.current?.offsetTop, behavior: "smooth" });
                  }}
                  style={{ 
                  display: "flex", gap: "16px", padding: "14px", 
                  borderRadius: "16px", 
                  background: i === currentQueueIndex ? "rgba(11,57,84,0.05)" : "var(--card-bg)",
                  border: `2px solid ${i === currentQueueIndex ? "#0B3954" : "var(--border-color)"}`,
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}>
                  <img src={v.thumbnail} alt="" style={{ width: "120px", height: "68px", objectFit: "cover", borderRadius: "8px" }} />
                  <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "14px", fontWeight: "800", color: "var(--text-color)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{v.title}</div>
                    {i < currentQueueIndex && <div style={{ fontSize: "11px", color: "#16a34a", fontWeight: "900", marginTop: "6px" }}>✓ COMPLETED</div>}
                    {i === currentQueueIndex && <div style={{ fontSize: "11px", color: "#0B3954", fontWeight: "900", marginTop: "6px" }}>▶ PLAYING</div>}
                  </div>
                  
                  <button 
                    onClick={(e) => removeFromQueue(i, e)}
                    style={{ 
                      background: "transparent", border: "none", color: "var(--secondary-text)", 
                      cursor: "pointer", fontSize: "16px", padding: "10px", 
                      alignSelf: "center", transition: "color 0.2s",
                      display: "flex", alignItems: "center", justifyContent: "center"
                    }}
                    onMouseEnter={(e) => e.target.style.color = "#ef4444"}
                    onMouseLeave={(e) => e.target.style.color = "var(--secondary-text)"}
                    title="Remove from queue"
                  >
                    ✖
                  </button>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>
      )}


      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-30px) scale(0.9); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .gloss-shine {
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transform: skewX(-25deg);
          animation: shine 6s infinite;
        }
        @keyframes shine {
          0% { left: -100%; }
          20% { left: 150%; }
          100% { left: 150%; }
        }
        .premium-btn {
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .premium-btn:hover {
          transform: scale(1.04) translateY(-2px);
          box-shadow: 0 15px 35px rgba(0,0,0,0.12);
        }
        .premium-btn:active {
          transform: scale(0.96) translateY(0px);
        }

        /* 💡 CUTE BULB LOADER */
        .bulb-loader {
          /* Inherits from global index.css */
        }
        input::placeholder {
          color: transparent;
        }
<<<<<<< HEAD
        .ai-craft-mic.listening {
          animation: craft-mic-pulse 1s ease-in-out infinite;
        }
        @keyframes craft-mic-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.3); }
          50% { box-shadow: 0 0 0 10px rgba(239,68,68,0); }
        }
        .ai-craft-mic:hover { color: var(--text-color) !important; }
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      `}</style>
    </div>
  );
}