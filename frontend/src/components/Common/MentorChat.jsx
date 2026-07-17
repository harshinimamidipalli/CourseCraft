import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import axios from "axios";

// Icons (Simple inline SVGs to avoid dependency problems)
const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
);
const PaperclipIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
);
const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
);
const CopyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
);
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
);
const PdfIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
);
const CloseIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);

const SUGGESTED_PROMPTS = [
  "How much of the course have I completed?",
  "Which topic am I struggling with?",
  "Which quiz did I score lowest on?",
  "What should I revise?",
  "Am I ready for the final assessment?"
];

const MentorChat = ({ courseId, userId, activeVideo, setActiveVideo, setActiveTab, setVideoTimestamp }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [attachment, setAttachment] = useState(null); // { name, base64 }
  const [copiedId, setCopiedId] = useState(null);
  const [learningAnalytics, setLearningAnalytics] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  // Fetch chat history and initial analytics
  useEffect(() => {
    if (!courseId || !userId) return;
    
    const loadHistory = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5001/api/mentor/history/${courseId}/${userId}`);
        setMessages(res.data.chats || []);
        setLearningAnalytics(res.data.analytics || null);
        setSearchResults([]);
      } catch (err) {
        console.error("Error loading chat history:", err);
        alert("Failed to load mentor chat history");
      } finally {
        setLoading(false);
      }
    };
    
    loadHistory();
  }, [courseId, userId]);

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend, fileToSend = null) => {
    const messageText = textToSend || input;
    const finalFile = fileToSend || attachment;

    if (!messageText.trim() && !finalFile) return;

    setInput("");
    setAttachment(null);
    setLoading(true);

    // Optimistically add user message to UI
    const tempUserMsg = {
      id: Date.now(),
      sender: "user",
      message: messageText,
      created_at: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const payload = {
        courseId,
        userId,
        message: messageText,
        assignmentFile: finalFile
      };

      const res = await axios.post("http://localhost:5001/api/mentor/chat", payload);
      
      // Update with server responses
      setMessages(res.data.chats || []);
      
      // Reload analytics to get updated weak concepts/progress
      const historyRes = await axios.get(`http://localhost:5001/api/mentor/history/${courseId}/${userId}`);
      setLearningAnalytics(historyRes.data.analytics || null);

    } catch (err) {
      console.error("Chat error:", err);
      alert("Mentor failed to respond. Please try again.");
      // Remove the user's message since it failed to get a response
      setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id));
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm("Are you sure you want to clear this course's chat history?")) return;
    try {
      setLoading(true);
      await axios.post("http://localhost:5001/api/mentor/clear", { courseId, userId });
      setMessages([]);
      setSearchResults([]);
      alert("Chat history cleared");
    } catch (err) {
      console.error(err);
      alert("Failed to clear chat history");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearchLoading(true);
    try {
      const res = await axios.post("http://localhost:5001/api/mentor/search", {
        courseId,
        query: searchQuery,
        limit: 6
      });
      setSearchResults(res.data.results || []);
      if ((res.data.results || []).length === 0) {
        alert("No relevant course source was found for that search.");
      }
    } catch (err) {
      console.error("Search failed:", err);
      alert("Course search failed. Please try again.");
    } finally {
      setSearchLoading(false);
    }
  };

  const renderAnalyticsCard = () => {
    if (!learningAnalytics) return null;
    const { completionPercentage, watchedVideosCount, totalVideosCount, lowestQuiz, weakConcepts, strongConcepts, learningPace } = learningAnalytics;
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px', marginBottom: '14px' }}>
        <div style={{ padding: '14px', borderRadius: '18px', background: 'linear-gradient(135deg, rgba(11,57,84,0.08), rgba(59,130,246,0.08))', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '11px', fontWeight: '800', color: '#0B3954', marginBottom: '8px' }}>COURSE PROGRESS</div>
          <div style={{ fontSize: '24px', fontWeight: '900', color: '#0B3954' }}>{completionPercentage}%</div>
          <div style={{ fontSize: '12px', color: '#64748b' }}>{watchedVideosCount}/{totalVideosCount} lessons completed</div>
        </div>
        <div style={{ padding: '14px', borderRadius: '18px', background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(6,95,70,0.08))', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '11px', fontWeight: '800', color: '#064e3b', marginBottom: '8px' }}>WEAK SPOTS</div>
          <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>{weakConcepts?.length || 0} concepts</div>
          <div style={{ fontSize: '12px', color: '#475569' }}>{weakConcepts?.slice(0, 2).join(', ') || 'None yet'}</div>
        </div>
        <div style={{ padding: '14px', borderRadius: '18px', background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(59,130,246,0.15))', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '11px', fontWeight: '800', color: '#0B3954', marginBottom: '8px' }}>LOWEST QUIZ SCORE</div>
          <div style={{ fontSize: '16px', fontWeight: '900', color: '#0B3954' }}>{lowestQuiz ? `${lowestQuiz.score}%` : 'N/A'}</div>
          <div style={{ fontSize: '12px', color: '#475569' }}>{lowestQuiz ? lowestQuiz.title : 'No quiz data available'}</div>
        </div>
        <div style={{ padding: '14px', borderRadius: '18px', background: 'linear-gradient(135deg, rgba(234,179,8,0.08), rgba(245,158,11,0.08))', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '11px', fontWeight: '800', color: '#92400e', marginBottom: '8px' }}>LEARNING PACE</div>
          <div style={{ fontSize: '16px', fontWeight: '900', color: '#92400e' }}>{learningPace || 'Regular'}</div>
          <div style={{ fontSize: '12px', color: '#7c2d12' }}>Personalized by your quiz history</div>
        </div>
      </div>
    );
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Only PDF files are supported for assignment helpers.");
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result.split(",")[1];
      setAttachment({
        name: file.name,
        base64: base64String
      });
      alert(`Attached: ${file.name}`);
    };
    reader.onerror = () => {
      alert("Failed to read file.");
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeAttachment = () => {
    setAttachment(null);
  };

  // Handles clicking on citations
  const handleCitationClick = (citation) => {
    if (citation.type === "video") {
      // Find matching lecture title in parent and play it
      setActiveVideo({
        title: citation.lecture_title,
        video_id: citation.video_id,
        id: citation.content_id
      });
      
      // Parse timestamp to seconds and jump
      const parts = citation.timestamp.split(":");
      let seconds = 0;
      if (parts.length === 2) {
        seconds = parseInt(parts[0]) * 60 + parseInt(parts[1]);
      } else if (parts.length === 3) {
        seconds = parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
      }
      
      // Send timestamp signal to parent player
      setVideoTimestamp(seconds);
      setActiveTab("videos");
      alert(`Playing ${citation.lecture_title} at ${citation.timestamp}`);
    } else if (citation.type === "notes") {
      setActiveTab("notes");
    } else if (citation.type === "quiz") {
      setActiveTab("quiz");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#f8faff", borderRadius: "20px", border: "1px solid #e2e8f0", overflow: "hidden", fontFamily: "'Inter', sans-serif" }}>
      
      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: "white", borderBottom: "1px solid #e2e8f0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "10px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "900", fontSize: "16px" }}>
            M
          </div>
          <div>
            <h4 style={{ margin: 0, color: "#0B3954", fontSize: "14px", fontWeight: "800" }}>AI Mentor</h4>
            <span style={{ fontSize: "10px", color: "#22c55e", fontWeight: "700" }}>● ONLINE</span>
          </div>
        </div>
        <button
          onClick={handleClear}
          disabled={messages.length === 0 || loading}
          style={{ display: "flex", alignItems: "center", gap: "6px", padding: "6px 12px", background: "rgba(239, 68, 68, 0.08)", color: "#ef4444", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "11px", fontWeight: "700", opacity: messages.length === 0 ? 0.5 : 1 }}
        >
          <TrashIcon /> Clear Chat
        </button>
      </div>

      {/* CHAT BUBBLES AREA */}
      <div style={{ flex: 1, padding: "20px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "16px" }}>
        {renderAnalyticsCard()}

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search inside this course..."
            style={{ flex: 1, padding: '10px 14px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '13px', color: '#0B3954' }}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button
            onClick={handleSearch}
            disabled={searchLoading}
            style={{ padding: '10px 18px', borderRadius: '12px', background: 'linear-gradient(135deg, #0B3954, #1a6a8a)', color: 'white', border: 'none', cursor: 'pointer', fontWeight: '700' }}
          >
            {searchLoading ? 'Searching...' : 'Search'}
          </button>
        </div>

        {searchResults.length > 0 && (
          <div style={{ padding: '14px', borderRadius: '18px', border: '1px solid #e2e8f0', background: 'white', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ fontSize: '12px', fontWeight: '800', color: '#0B3954' }}>Course Search Results</div>
            {searchResults.map((result, index) => (
              <div key={index} style={{ padding: '12px', borderRadius: '14px', background: '#f8fafc', cursor: 'pointer', border: '1px solid #e2e8f0' }} onClick={() => {
                  if (result.type === 'video') {
                    setActiveVideo({ title: result.lectureName, video_id: result.video_id, id: result.content_id });
                    if (result.timestamp) {
                      const parts = result.timestamp.split(":");
                      let seconds = 0;
                      if (parts.length === 2) seconds = parseInt(parts[0]) * 60 + parseInt(parts[1]);
                      if (parts.length === 3) seconds = parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
                      setVideoTimestamp(seconds);
                    }
                    setActiveTab('videos');
                  } else if (result.type === 'notes') {
                    setActiveTab('notes');
                  } else if (result.type === 'quiz') {
                    setActiveTab('quiz');
                  }
                }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '800', color: '#0B3954' }}>{result.lectureName}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{result.type === 'video' ? `Video · ${result.timestamp || 'No timestamp'}` : result.type}</div>
                  </div>
                  <div style={{ fontSize: '11px', color: '#0B3954', fontWeight: '700' }}>{Math.round((result.similarity || 0) * 100)}%</div>
                </div>
                <div style={{ marginTop: '8px', fontSize: '12px', color: '#475569', whiteSpace: 'pre-wrap' }}>{result.snippet}</div>
              </div>
            ))}
          </div>
        )}

        {messages.length === 0 && !loading && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", textAlign: "center", padding: "40px 20px" }}>
            <div style={{ width: "54px", height: "54px", background: "rgba(11, 57, 84, 0.05)", color: "#0B3954", borderRadius: "18px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </div>
            <h4 style={{ margin: "0 0 8px", color: "#0B3954", fontWeight: "800" }}>Intelligent Course Mentor</h4>
            <p style={{ margin: "0 0 24px", color: "#64748b", fontSize: "12px", maxWidth: "260px", lineHeight: "1.6" }}>
              Ask anything about the lecture, view citations, check learning progress, or upload assignments!
            </p>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%", maxWidth: "320px" }}>
              <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: "800", textAlign: "left", paddingLeft: "4px" }}>SUGGESTED PROMPTS</span>
              {SUGGESTED_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(prompt)}
                  style={{ width: "100%", padding: "10px 14px", background: "white", border: "1px solid #e2e8f0", borderRadius: "10px", color: "#0B3954", fontSize: "12px", fontWeight: "600", cursor: "pointer", textAlign: "left", transition: "all 0.2s" }}
                  onMouseOver={(e) => e.target.style.background = "#f1f5f9"}
                  onMouseOut={(e) => e.target.style.background = "white"}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
              maxWidth: "85%",
              display: "flex",
              flexDirection: "column",
              gap: "4px"
            }}
          >
            {/* Sender header */}
            <span style={{ fontSize: "10px", color: "#94a3b8", fontWeight: "700", alignSelf: msg.sender === "user" ? "flex-end" : "flex-start", paddingLeft: "4px" }}>
              {msg.sender === "user" ? "YOU" : "AI MENTOR"}
            </span>

            {/* Bubble */}
            <div
              style={{
                padding: "14px 18px",
                borderRadius: msg.sender === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                background: msg.sender === "user" ? "linear-gradient(135deg, #0B3954, #1a6a8a)" : "white",
                color: msg.sender === "user" ? "white" : "#1e293b",
                border: msg.sender === "user" ? "none" : "1px solid #e2e8f0",
                boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
                fontSize: "13.5px",
                lineHeight: "1.6",
                position: "relative"
              }}
            >
              {/* Message text rendered as markdown */}
              <div className="chat-markdown" style={{ color: msg.sender === "user" ? "white" : "#1e293b" }}>
                <ReactMarkdown>{msg.message}</ReactMarkdown>
              </div>

              {/* Copy action for assistant response */}
              {msg.sender === "mentor" && (
                <button
                  onClick={() => handleCopy(msg.message, msg.id)}
                  style={{
                    position: "absolute",
                    top: "8px",
                    right: "8px",
                    background: "rgba(11, 57, 84, 0.05)",
                    border: "none",
                    borderRadius: "6px",
                    width: "24px",
                    height: "24px",
                    display: "flex",
                    alignItems: "center",
                    justify: "center",
                    cursor: "pointer",
                    opacity: 0.7
                  }}
                >
                  {copiedId === msg.id ? <CheckIcon /> : <CopyIcon />}
                </button>
              )}
            </div>

            {/* Citations section */}
            {msg.sender === "mentor" && msg.citations && msg.citations.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "8px" }}>
                <span style={{ fontSize: "10px", color: "#94a3b8", fontWeight: "800" }}>GENERATED CITATIONS</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {msg.citations.map((cite, cIdx) => (
                    <button
                      key={cIdx}
                      onClick={() => handleCitationClick(cite)}
                      style={{
                        padding: "6px 12px",
                        background: "white",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "11px",
                        color: "#0B3954",
                        fontWeight: "700",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        boxShadow: "0 1px 4px rgba(0,0,0,0.01)"
                      }}
                      onMouseOver={(e) => e.currentTarget.style.borderColor = "#0B3954"}
                      onMouseOut={(e) => e.currentTarget.style.borderColor = "#e2e8f0"}
                    >
                      {cite.type === "video" && (
                        <>
                          <span style={{ color: "#d97706" }}>🎬 Video</span>
                          <span>{cite.lecture_title} [{cite.timestamp}]</span>
                        </>
                      )}
                      {cite.type === "notes" && (
                        <>
                          <span style={{ color: "#059669" }}>📝 Notes</span>
                          <span>{cite.lecture_title}</span>
                        </>
                      )}
                      {cite.type === "quiz" && (
                        <>
                          <span style={{ color: "#2563eb" }}>❓ Quiz</span>
                          <span>{cite.lecture_title}</span>
                        </>
                      )}
                      {cite.type === "pdf" && (
                        <>
                          <span style={{ color: "#dc2626" }}>📄 Document</span>
                          <span>{cite.pdf_name}</span>
                        </>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ alignSelf: "flex-start", display: "flex", flexDirection: "column", gap: "4px" }}>
            <span style={{ fontSize: "10px", color: "#94a3b8", fontWeight: "700" }}>AI MENTOR</span>
            <div style={{ padding: "12px 18px", borderRadius: "18px 18px 18px 4px", background: "white", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "6px" }}>
              <div className="mentor-dot animate-bounce" style={{ width: "6px", height: "6px", background: "#0B3954", borderRadius: "50%", animationDelay: "0ms" }}></div>
              <div className="mentor-dot animate-bounce" style={{ width: "6px", height: "6px", background: "#0B3954", borderRadius: "50%", animationDelay: "150ms" }}></div>
              <div className="mentor-dot animate-bounce" style={{ width: "6px", height: "6px", background: "#0B3954", borderRadius: "50%", animationDelay: "300ms" }}></div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* FOOTER INPUT CONTAINER */}
      <div style={{ padding: "16px", background: "white", borderTop: "1px solid #e2e8f0", display: "flex", flexDirection: "column", gap: "10px" }}>
        
        {/* Attachment Chip */}
        {attachment && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 12px", background: "rgba(11, 57, 84, 0.05)", border: "1px solid rgba(11, 57, 84, 0.15)", borderRadius: "8px", width: "fit-content", maxWidth: "100%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#0B3954", fontSize: "11px", fontWeight: "700" }}>
              <PdfIcon />
              <span style={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", maxWidth: "200px" }}>{attachment.name}</span>
            </div>
            <button
              onClick={removeAttachment}
              style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", padding: "0 0 0 8px", display: "flex", alignItems: "center" }}
            >
              <CloseIcon />
            </button>
          </div>
        )}

        {/* Input Bar */}
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <button
            onClick={triggerFileInput}
            style={{ width: "38px", height: "38px", borderRadius: "10px", border: "1px solid #e2e8f0", background: "white", color: "#64748b", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.2s" }}
            onMouseOver={(e) => e.currentTarget.style.borderColor = "#0B3954"}
            onMouseOut={(e) => e.currentTarget.style.borderColor = "#e2e8f0"}
            title="Attach assignment PDF"
          >
            <PaperclipIcon />
          </button>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="application/pdf"
            style={{ display: "none" }}
          />

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={attachment ? "Ask a question about the assignment..." : "Ask a question related to this course..."}
            style={{ flex: 1, padding: "10px 16px", borderRadius: "10px", border: "1px solid #e2e8f0", outline: "none", fontSize: "13px", color: "#0B3954" }}
          />

          <button
            onClick={() => handleSend()}
            disabled={loading}
            style={{ width: "38px", height: "38px", borderRadius: "10px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", border: "none", color: "white", display: "flex", alignItems: "center", justifyContent: "center", cursor: loading ? "not-allowed" : "pointer", boxShadow: "0 4px 10px rgba(11,57,84,0.15)" }}
          >
            <SendIcon />
          </button>
        </div>
      </div>
      
      {/* Styles */}
      <style>{`
        .chat-markdown p { margin-bottom: 8px; margin-top: 0; }
        .chat-markdown p:last-child { margin-bottom: 0; }
        .chat-markdown pre { background: rgba(0,0,0,0.04); padding: 10px; border-radius: 8px; overflow-x: auto; margin: 8px 0; }
        .chat-markdown code { font-family: monospace; font-size: 12px; background: rgba(0,0,0,0.03); padding: 2px 4px; border-radius: 4px; }
        .chat-markdown strong { font-weight: 700; color: inherit; }
        .chat-markdown ul, .chat-markdown ol { padding-left: 18px; margin-bottom: 8px; margin-top: 4px; }
        .chat-markdown li { margin-bottom: 4px; }
        
        .mentor-dot {
          animation: mentor-bounce 1.4s infinite ease-in-out both;
        }
        @keyframes mentor-bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1.0); }
        }
      `}</style>
    </div>
  );
};

export default MentorChat;
