<<<<<<< HEAD
import React, { useState, useEffect, useRef, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import axios from "axios";
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";

const API = "http://localhost:5001";

const IcTrash = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
);
const IcPaperclip = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
);
const IcSend = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
);
const IcCopy = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
);
const IcCheck = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
);
const IcPdf = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
);
const IcClose = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);
const IcSearch = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
);
const IcEdit = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
);
const IcVideo = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
);
const IcMic = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="2" width="6" height="11" rx="3" ry="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
);
const IcMicOff = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="2" width="6" height="11" rx="3" ry="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="2" x2="22" y2="22"/></svg>
);

const TYPE_WRITER_SPEED = 12;

function TypeWriterText({ text }) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!text) { setDisplayed(""); setDone(true); return; }
    setDisplayed("");
    setDone(false);
    let idx = 0;
    const t = setInterval(() => {
      idx++;
      setDisplayed(text.slice(0, idx));
      if (idx >= text.length) { clearInterval(t); setDone(true); }
    }, TYPE_WRITER_SPEED);
    return () => clearInterval(t);
  }, [text]);

  return (
    <span>
      <ReactMarkdown>{displayed}</ReactMarkdown>
      {!done && <span className="mentor-cursor">|</span>}
    </span>
  );
}

function CodeBlock({ language, value, t }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="mentor-code-block">
      <div className="mentor-code-header">
        <span>{language || t.code}</span>
        <button onClick={handleCopy}>{copied ? t.copied : t.copy}</button>
      </div>
      <pre><code>{value}</code></pre>
    </div>
  );
}

const MentorChat = ({ courseId, userId, activeVideo, setActiveVideo, setActiveTab, setVideoTimestamp }) => {
  const { language } = useTheme();
  const t = translations[language];
  const SUGGESTED_PROMPTS = [
    t.promptHowMuchCompleted,
    t.promptWhichTopicStruggling,
    t.promptLowestQuiz,
    t.promptWhatToRevise,
    t.promptReadyForFinal
  ];
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [streamMsg, setStreamMsg] = useState(null);
  const [streamText, setStreamText] = useState("");
  const [streamTimer, setStreamTimer] = useState(null);

  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const startListening = useCallback((target) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { alert("Speech recognition not supported in this browser."); return; }
    if (recognitionRef.current) recognitionRef.current.stop();
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript;
      if (target === "input") setInput(prev => prev + text);
      else if (target === "search") setSearchQuery(prev => prev + text);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  }, []);

  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (!courseId || !userId) return;
    (async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API}/api/mentor/history/${courseId}/${userId}`);
        setMessages(res.data.chats || []);
        setAnalytics(res.data.analytics || null);
      } catch (e) {
        console.error("Load history error:", e);
      } finally {
        setLoading(false);
      }
    })();
  }, [courseId, userId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, streamText]);

  const handleEdit = (msg) => {
    setInput(msg.message);
  };

  const handleSend = useCallback(async (textToSend, fileToSend) => {
    const msg = textToSend || input;
    const f = fileToSend || attachment;
    if (!msg.trim() && !f) return;
=======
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
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

    setInput("");
    setAttachment(null);
    setLoading(true);
<<<<<<< HEAD
    setStreamMsg(null);
    setStreamText("");

    const tempId = Date.now();
    setMessages(prev => [...prev, {
      id: tempId, sender: "user", message: msg, created_at: new Date().toISOString()
    }]);

    try {
      const res = await axios.post(`${API}/api/mentor/chat`, {
        courseId, userId, message: msg, assignmentFile: f
      });
      setMessages(res.data.chats || []);
      const h = await axios.get(`${API}/api/mentor/history/${courseId}/${userId}`);
      setAnalytics(h.data.analytics || null);

      const lastMsg = (res.data.chats || []).filter(c => c.sender === "mentor").pop();
      if (lastMsg) {
        setStreamMsg(lastMsg);
        setStreamText(lastMsg.message);
        const timer = setTimeout(() => setStreamText(""), 4000);
      }
    } catch (e) {
      console.error("Chat error:", e);
      setMessages(prev => prev.filter(m => m.id !== tempId));
      alert(t.mentorFailed);
    } finally {
      setLoading(false);
    }
  }, [courseId, userId, input, attachment]);

  const handleClear = async () => {
    if (!window.confirm(t.clearHistoryConfirm)) return;
    try {
      setLoading(true);
      await axios.post(`${API}/api/mentor/clear`, { courseId, userId });
      setMessages([]);
    } catch (e) {
      console.error(e);
      alert(t.clearFailed);
=======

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
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, id) => {
<<<<<<< HEAD
    navigator.clipboard.writeText(cleanText(text));
=======
    navigator.clipboard.writeText(text);
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

<<<<<<< HEAD
  const cleanText = (text) => (text || "").replace(/\[citation:\d+\]/g, "").replace(/\$/g, "").replace(/\s{2,}/g, " ").trim();

  const filteredMessages = showSearch && searchQuery.trim()
    ? messages.filter(m => m.message.toLowerCase().includes(searchQuery.toLowerCase()))
    : messages;

  const displayMessages = showSearch && searchQuery.trim() ? filteredMessages : messages;

  const handleCitationClick = (citation) => {
    if (citation.type === "video") {
      setActiveVideo({ title: citation.lecture_title, video_id: citation.video_id, id: citation.content_id });
      if (citation.timestamp) {
        const parts = citation.timestamp.split(":");
        let secs = 0;
        if (parts.length === 2) secs = parseInt(parts[0]) * 60 + parseInt(parts[1]);
        else if (parts.length === 3) secs = parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
        setVideoTimestamp(secs);
      }
      setActiveTab("videos");
    } else if (citation.type === "notes") setActiveTab("notes");
    else if (citation.type === "quiz") setActiveTab("quiz");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") { alert(t.onlyPdf); return; }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachment({ name: file.name, base64: reader.result.split(",")[1] });
    };
    reader.onerror = () => alert(t.failedReadFile);
    reader.readAsDataURL(file);
  };

  const renderAnalytics = () => {
    if (!analytics) return null;
    const { completionPercentage, watchedVideosCount, totalVideosCount, lowestQuiz, weakConcepts, strongConcepts, learningPace } = analytics;
    return (
      <div className="mentor-analytics-grid">
        <div className="mentor-stat-card stat-progress">
          <div className="stat-label">{t.progress}</div>
          <div className="stat-value">{completionPercentage}%</div>
          <div className="stat-sub">{watchedVideosCount}/{totalVideosCount} {t.lessons}</div>
        </div>
        <div className="mentor-stat-card stat-weak">
          <div className="stat-label">{t.weakSpots}</div>
          <div className="stat-value">{weakConcepts?.length || 0}</div>
          <div className="stat-sub">{(weakConcepts || []).slice(0, 2).join(", ") || t.none}</div>
        </div>
        <div className="mentor-stat-card stat-quiz">
          <div className="stat-label">{t.lowestQuiz}</div>
          <div className="stat-value">{lowestQuiz ? `${lowestQuiz.score}%` : t.na}</div>
          <div className="stat-sub">{lowestQuiz ? lowestQuiz.title : t.noData}</div>
        </div>
        <div className="mentor-stat-card stat-pace">
          <div className="stat-label">{t.pace}</div>
          <div className="stat-value">{learningPace || t.regular}</div>
          <div className="stat-sub">{t.basedOnQuizHistory}</div>
=======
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
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
        </div>
      </div>
    );
  };

<<<<<<< HEAD
  return (
    <div className="mentor-wrapper">
      {/* Header */}
      <div className="mentor-header">
        <div className="mentor-header-left">
          <div className="mentor-avatar">M</div>
          <div>
            <div className="mentor-name">{t.aiMentor2}</div>
            <div className="mentor-status">
              <span className="status-dot" />
              <span>{loading ? t.thinking : t.online}</span>
            </div>
          </div>
        </div>
        <div className="mentor-header-actions">
          <button
            className="mentor-icon-btn"
            onClick={() => {
              setShowSearch(!showSearch);
              if (!showSearch) chatContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
            }}
            title={t.searchHistory}
          >
            <IcSearch />
          </button>
          <button
            className="mentor-icon-btn mentor-icon-btn-danger"
            onClick={handleClear}
            disabled={messages.length === 0 || loading}
            title={t.clearChat}
          >
            <IcTrash />
          </button>
        </div>
      </div>

      {/* Chat area */}
      <div className="mentor-chat" ref={chatContainerRef}>
        {/* Analytics */}
        {renderAnalytics()}

        {/* Search bar */}
        {showSearch && (
          <div className="mentor-search-bar">
            <IcSearch />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t.searchHistoryPlaceholder}
              autoFocus
            />
            {searchQuery && (
              <button className="mentor-search-clear" onClick={() => setSearchQuery("")}>
                <IcClose />
              </button>
            )}
            <button
              className={`mentor-mic-btn ${listening ? "listening" : ""}`}
              onClick={() => startListening("search")}
              title="Voice search"
            >
              {listening ? <IcMic /> : <IcMicOff />}
            </button>
          </div>
        )}

        {/* Messages */}
        {messages.length === 0 && !loading && !showSearch && (
          <div className="mentor-empty">
            <div className="mentor-empty-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </div>
            <h4>{t.intelligentMentor}</h4>
            <p>{t.mentorDescription}</p>
            <div className="mentor-suggestions">
              <div className="mentor-sug-title">{t.suggestedPrompts}</div>
              {SUGGESTED_PROMPTS.map((p, i) => (
                <button key={i} className="mentor-sug-btn" onClick={() => handleSend(p)}>
                  {p}
                </button>
              ))}
            </div>
            <div className="mentor-search-presets" style={{ marginTop: 14 }}>
              <button className="mentor-preset-btn" onClick={() => setShowSearch(true)}>
                {t.searchCourseContent}
              </button>
              <button className="mentor-preset-btn" onClick={() => document.getElementById("mentor-file-input").click()}>
                {t.uploadAssignment}
              </button>
            </div>
          </div>
        )}

        {showSearch && messages.length === 0 && (
          <div className="mentor-sr-empty">No chat history yet</div>
        )}
        {showSearch && searchQuery && messages.length > 0 && filteredMessages.length === 0 && (
          <div className="mentor-sr-empty">{t.noResults} "{searchQuery}"</div>
        )}
        {displayMessages.map((msg) => (
          <div key={msg.id} className={`mentor-msg ${msg.sender === "user" ? "msg-user" : "msg-mentor"}`}>
            <div className="msg-sender">{msg.sender === "user" ? t.youLabel : t.aiMentorLabel}</div>
            <div className="msg-row">
              {msg.sender === "user" && (
                <button className="msg-edit-btn" onClick={() => handleEdit(msg)} title={t.editMessage || "Edit"}>
                  <IcEdit />
                </button>
              )}
              <div className={`msg-bubble ${msg.sender === "user" ? "bubble-user" : "bubble-mentor"}`}>
                <div className="msg-content">
                  <ReactMarkdown
                    components={{
                      code({ node, inline, className, children, ...props }) {
                        const match = /language-(\w+)/.exec(className || "");
                        return !inline && match ? (
                          <CodeBlock language={match[1]} value={String(children).replace(/\n$/, "")} t={t} />
                        ) : (
                          <code className={className} {...props}>{children}</code>
                        );
                      }
                    }}
                  >
                    {cleanText(msg.message)}
                  </ReactMarkdown>
                </div>
                {msg.sender === "mentor" && (
                  <button className="msg-copy-btn" onClick={() => handleCopy(msg.message, msg.id)}>
                    {copiedId === msg.id ? <IcCheck /> : <IcCopy />}
                  </button>
                )}
              </div>
            </div>
            {msg.sender === "mentor" && msg.citations && msg.citations.length > 0 && (
              <div className="msg-citations">
                <div className="cit-title">{t.sources}</div>
                <div className="cit-list">
                  {msg.citations.map((cite, ci) => (
                    <button key={ci} className="cit-chip" onClick={() => handleCitationClick(cite)}>
                      {cite.type === "video" && <><IcVideo /> {cite.lecture_title} [{cite.timestamp}]</>}
                      {cite.type === "notes" && <>📝 {cite.lecture_title}</>}
                      {cite.type === "quiz" && <>❓ {cite.lecture_title}</>}
                      {cite.type === "pdf" && <>📄 {cite.pdf_name}</>}
=======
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
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
<<<<<<< HEAD
          <div className="mentor-msg msg-mentor">
            <div className="msg-sender">{t.aiMentorLabel}</div>
            <div className="msg-bubble bubble-mentor">
              <div className="typing-dots">
                <span className="dot" /><span className="dot" /><span className="dot" />
              </div>
=======
          <div style={{ alignSelf: "flex-start", display: "flex", flexDirection: "column", gap: "4px" }}>
            <span style={{ fontSize: "10px", color: "#94a3b8", fontWeight: "700" }}>AI MENTOR</span>
            <div style={{ padding: "12px 18px", borderRadius: "18px 18px 18px 4px", background: "white", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "6px" }}>
              <div className="mentor-dot animate-bounce" style={{ width: "6px", height: "6px", background: "#0B3954", borderRadius: "50%", animationDelay: "0ms" }}></div>
              <div className="mentor-dot animate-bounce" style={{ width: "6px", height: "6px", background: "#0B3954", borderRadius: "50%", animationDelay: "150ms" }}></div>
              <div className="mentor-dot animate-bounce" style={{ width: "6px", height: "6px", background: "#0B3954", borderRadius: "50%", animationDelay: "300ms" }}></div>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

<<<<<<< HEAD
      {/* Footer */}
      <div className="mentor-footer">
        {attachment && (
          <div className="mentor-attachment">
            <IcPdf /> <span>{attachment.name}</span>
            <button onClick={() => setAttachment(null)}><IcClose /></button>
          </div>
        )}
        <div className="mentor-input-row">
          <button className="mentor-attach-btn" onClick={() => fileInputRef.current?.click()} title={t.attachPdf}>
            <IcPaperclip />
          </button>
          <input
            type="file" ref={fileInputRef} onChange={handleFileChange} accept="application/pdf"
            style={{ display: "none" }}
          />
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !loading && handleSend()}
            placeholder={attachment ? t.askAboutAssignment : t.askAboutCourse}
            className="mentor-input"
          />
          <button
            className={`mentor-mic-btn ${listening ? "listening" : ""}`}
            onClick={() => startListening("input")}
            title="Voice input"
          >
            {listening ? <IcMic /> : <IcMicOff />}
          </button>
          <button className="mentor-send-btn" onClick={() => handleSend()} disabled={loading || (!input.trim() && !attachment)}>
            <IcSend />
          </button>
        </div>
      </div>

      <style>{`
        .mentor-wrapper {
          display: flex; flex-direction: column; height: 100%;
          background: #f8faff; border-radius: 20px;
          border: 1px solid #e2e8f0; overflow: hidden;
          font-family: 'Inter', 'Segoe UI', sans-serif;
        }

        /* HEADER */
        .mentor-header {
          display: flex; justify-content: space-between; align-items: center;
          padding: 14px 18px; background: #fff;
          border-bottom: 1px solid #eef2f6;
        }
        .mentor-header-left { display: flex; align-items: center; gap: 10px; }
        .mentor-avatar {
          width: 34px; height: 34px; border-radius: 10px;
          background: linear-gradient(135deg, #0B3954, #1a6a8a);
          display: flex; align-items: center; justify-content: center;
          color: #fff; font-weight: 900; font-size: 15px;
        }
        .mentor-name { font-size: 14px; font-weight: 800; color: #0B3954; line-height: 1.2; }
        .mentor-status { font-size: 10px; color: #94a3b8; font-weight: 600; display: flex; align-items: center; gap: 4px; }
        .status-dot { width: 6px; height: 6px; border-radius: 50%; background: #22c55e; display: inline-block; }
        .mentor-header-actions { display: flex; gap: 6px; }
        .mentor-icon-btn {
          width: 32px; height: 32px; border-radius: 8px; border: 1px solid #eef2f6;
          background: #fff; color: #64748b; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s;
        }
        .mentor-icon-btn:hover { border-color: #0B3954; color: #0B3954; background: #f0f4ff; }
        .mentor-icon-btn-danger:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
        .mentor-icon-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        /* CHAT AREA */
        .mentor-chat {
          flex: 1; padding: 16px; overflow-y: auto;
          display: flex; flex-direction: column; gap: 14px;
        }

        /* ANALYTICS */
        .mentor-analytics-grid {
          display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;
          margin-bottom: 4px;
        }
        .mentor-stat-card {
          padding: 12px 14px; border-radius: 14px;
          border: 1px solid #e2e8f0; background: #fff;
        }
        .stat-progress { background: linear-gradient(135deg, rgba(11,57,84,0.06), rgba(59,130,246,0.06)); }
        .stat-weak { background: linear-gradient(135deg, rgba(239,68,68,0.06), rgba(251,146,60,0.06)); }
        .stat-quiz { background: linear-gradient(135deg, rgba(59,130,246,0.06), rgba(99,102,241,0.06)); }
        .stat-pace { background: linear-gradient(135deg, rgba(234,179,8,0.06), rgba(245,158,11,0.06)); }
        .stat-label { font-size: 10px; font-weight: 800; color: #64748b; margin-bottom: 4px; letter-spacing: 0.04em; }
        .stat-value { font-size: 18px; font-weight: 900; color: #0f172a; }
        .stat-sub { font-size: 11px; color: #64748b; margin-top: 2px; }

        /* SEARCH */
        .mentor-search-panel {
          padding: 12px; background: #fff; border-radius: 14px;
          border: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 10px;
        }
        .mentor-search-bar {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 12px; border-radius: 10px;
          border: 1px solid #e2e8f0; background: #fff;
          margin-bottom: 4px;
        }
        .mentor-search-bar input {
          flex: 1; border: none; outline: none; font-size: 13px;
          background: transparent; color: #0B3954;
        }
        .mentor-search-clear {
          background: none; border: none; color: #94a3b8;
          cursor: pointer; padding: 2px; display: flex;
        }
        .mentor-search-clear:hover { color: #0B3954; }
        .mentor-sr-empty { font-size: 12px; color: #94a3b8; text-align: center; padding: 20px; }
        .mentor-sr-snippet { font-size: 11px; color: #475569; margin-top: 4px; line-height: 1.4; }
        .mentor-sr-empty { font-size: 12px; color: #94a3b8; text-align: center; padding: 20px; }

        /* SEARCH HIGHLIGHT */
        .mentor-msg.search-match { background: rgba(59,130,246,0.04); border-radius: 12px; padding: 6px 8px; margin: -6px -8px; }

        /* EMPTY STATE */
        .mentor-empty {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; text-align: center; padding: 30px 20px;
          flex: 1;
        }
        .mentor-empty-icon {
          width: 48px; height: 48px; border-radius: 14px;
          background: rgba(11,57,84,0.06); color: #0B3954;
          display: flex; align-items: center; justify-content: center; margin-bottom: 14px;
        }
        .mentor-empty h4 { margin: 0 0 6px; color: #0B3954; font-size: 16px; font-weight: 800; }
        .mentor-empty p { margin: 0 0 20px; color: #94a3b8; font-size: 12px; max-width: 280px; line-height: 1.5; }
        .mentor-suggestions { display: flex; flex-direction: column; gap: 6px; width: 100%; max-width: 300px; }
        .mentor-sug-title { font-size: 10px; color: #94a3b8; font-weight: 800; text-align: left; padding-left: 4px; letter-spacing: 0.04em; }
        .mentor-sug-btn {
          width: 100%; padding: 9px 14px; border-radius: 10px;
          border: 1px solid #e2e8f0; background: #fff; color: #0B3954;
          font-size: 12px; font-weight: 600; cursor: pointer; text-align: left;
          transition: all 0.15s;
        }
        .mentor-sug-btn:hover { background: #f1f5f9; border-color: #cbd5e1; }

        /* MESSAGES */
        .mentor-msg {
          display: flex; flex-direction: column; gap: 3px;
          max-width: 88%;
        }
        .msg-user { align-self: flex-end; }
        .msg-mentor { align-self: flex-start; }
        .msg-sender { font-size: 10px; color: #94a3b8; font-weight: 700; padding-left: 4px; }
        .msg-row {
          display: flex; align-items: flex-start; gap: 6px;
        }
        .msg-user .msg-row { flex-direction: row-reverse; }
        .msg-bubble {
          padding: 12px 16px; font-size: 13.5px; line-height: 1.6;
          position: relative; word-wrap: break-word;
        }
        .bubble-user {
          border-radius: 16px 16px 4px 16px;
          background: linear-gradient(135deg, #0B3954, #1a6a8a);
          color: #fff;
        }
        .bubble-mentor {
          border-radius: 16px 16px 16px 4px;
          background: #fff; color: #1e293b;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        }
        .msg-content p { margin: 0 0 8px; }
        .msg-content p:last-child { margin-bottom: 0; }
        .msg-content ul, .msg-content ol { padding-left: 18px; margin: 6px 0; }
        .msg-content li { margin-bottom: 3px; }
        .msg-content strong { font-weight: 700; color: inherit; }
        .msg-copy-btn {
          position: absolute; top: 6px; right: 6px; width: 24px; height: 24px; border-radius: 6px;
          border: none; background: rgba(0,0,0,0.04);
          cursor: pointer; display: flex; align-items: center;
          justify-content: center; opacity: 0; transition: opacity 0.15s;
        }
        .bubble-mentor:hover .msg-copy-btn { opacity: 0.7; }
        .msg-copy-btn:hover { opacity: 1 !important; background: rgba(0,0,0,0.08); }
        .msg-edit-btn {
          width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0;
          border: 1px solid #e2e8f0; background: #fff;
          cursor: pointer; display: flex; align-items: center;
          justify-content: center; color: #94a3b8; margin-top: 4px;
          transition: all 0.15s;
        }
        .msg-edit-btn:hover { border-color: #0B3954; color: #0B3954; background: #f0f4ff; }

        /* CODE BLOCKS */
        .mentor-code-block {
          margin: 10px 0; border-radius: 10px; overflow: hidden;
          border: 1px solid #e2e8f0;
        }
        .mentor-code-header {
          display: flex; justify-content: space-between; align-items: center;
          padding: 6px 12px; background: #f1f5f9; font-size: 11px;
          font-weight: 600; color: #64748b;
        }
        .mentor-code-header button {
          background: none; border: none; color: #0B3954;
          font-weight: 700; cursor: pointer; font-size: 11px;
        }
        .mentor-code-block pre {
          margin: 0; padding: 14px; overflow-x: auto;
          background: #0f172a; color: #e2e8f0;
          font-size: 12px; line-height: 1.5;
        }
        .mentor-code-block code { font-family: 'JetBrains Mono', 'Fira Code', monospace; }

        /* CITATIONS */
        .msg-citations { margin-top: 6px; display: flex; flex-direction: column; gap: 4px; }
        .cit-title { font-size: 10px; color: #94a3b8; font-weight: 800; letter-spacing: 0.04em; }
        .cit-list { display: flex; flex-wrap: wrap; gap: 5px; }
        .cit-chip {
          padding: 5px 10px; border-radius: 7px; border: 1px solid #e2e8f0;
          background: #fff; font-size: 10px; color: #0B3954;
          font-weight: 700; cursor: pointer; display: flex; align-items: center;
          gap: 4px; transition: all 0.15s;
        }
        .cit-chip:hover { border-color: #0B3954; background: #f0f4ff; }

        /* TYPING DOTS */
        .typing-dots { display: flex; gap: 4px; padding: 2px 0; }
        .typing-dots .dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #0B3954; animation: dot-bounce 1.4s infinite ease-in-out both;
        }
        .typing-dots .dot:nth-child(1) { animation-delay: 0ms; }
        .typing-dots .dot:nth-child(2) { animation-delay: 160ms; }
        .typing-dots .dot:nth-child(3) { animation-delay: 320ms; }
        @keyframes dot-bounce {
          0%, 80%, 100% { transform: scale(0.4); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }

        .mentor-cursor { animation: blink 1s step-end infinite; color: #0B3954; font-weight: 100; }
        @keyframes blink { 50% { opacity: 0; } }

        /* FOOTER */
        .mentor-footer {
          padding: 12px 16px; background: #fff;
          border-top: 1px solid #eef2f6;
          display: flex; flex-direction: column; gap: 8px;
        }
        .mentor-attachment {
          display: flex; align-items: center; gap: 6px;
          padding: 6px 10px; border-radius: 8px;
          background: rgba(11,57,84,0.05); border: 1px solid rgba(11,57,84,0.12);
          width: fit-content; max-width: 100%; font-size: 11px; color: #0B3954; font-weight: 700;
        }
        .mentor-attachment button {
          background: none; border: none; color: #94a3b8;
          cursor: pointer; padding: 0 0 0 6px;
        }
        .mentor-input-row {
          display: flex; gap: 8px; align-items: center;
        }
        .mentor-attach-btn {
          width: 38px; height: 38px; border-radius: 10px;
          border: 1px solid #e2e8f0; background: #fff;
          color: #64748b; cursor: pointer; display: flex;
          align-items: center; justify-content: center;
          transition: all 0.15s; flex-shrink: 0;
        }
        .mentor-attach-btn:hover { border-color: #0B3954; color: #0B3954; }
        .mentor-mic-btn {
          width: 38px; height: 38px; border-radius: 10px;
          border: 1px solid #e2e8f0; background: #fff;
          color: #64748b; cursor: pointer; display: flex;
          align-items: center; justify-content: center;
          transition: all 0.15s; flex-shrink: 0;
        }
        .mentor-mic-btn:hover { border-color: #0B3954; color: #0B3954; }
        .mentor-mic-btn.listening { border-color: #ef4444; color: #ef4444; background: #fef2f2; animation: mic-pulse 1s ease-in-out infinite; }
        @keyframes mic-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.3); } 50% { box-shadow: 0 0 0 8px rgba(239,68,68,0); } }
        .mentor-input {
          flex: 1; padding: 10px 14px; border-radius: 10px;
          border: 1px solid #e2e8f0; outline: none;
          font-size: 13px; color: #0B3954; background: #fafcff;
        }
        .mentor-input:focus { border-color: #0B3954; }
        .mentor-send-btn {
          width: 38px; height: 38px; border-radius: 10px;
          border: none;
          background: linear-gradient(135deg, #0B3954, #1a6a8a);
          color: #fff; cursor: pointer; display: flex;
          align-items: center; justify-content: center;
          box-shadow: 0 4px 10px rgba(11,57,84,0.15);
          transition: all 0.15s; flex-shrink: 0;
        }
        .mentor-send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .mentor-send-btn:not(:disabled):hover {
          box-shadow: 0 6px 16px rgba(11,57,84,0.25);
        }

        /* Scrollbar */
        .mentor-chat::-webkit-scrollbar { width: 4px; }
        .mentor-chat::-webkit-scrollbar-track { background: transparent; }
        .mentor-chat::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        .mentor-chat::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

        /* Dark mode adjustments via CSS vars */
        [data-theme="dark"] .mentor-wrapper { background: #0f172a; border-color: #1e293b; }
        [data-theme="dark"] .mentor-header { background: #1e293b; border-color: #334155; }
        [data-theme="dark"] .mentor-name { color: #e2e8f0; }
        [data-theme="dark"] .mentor-avatar { background: linear-gradient(135deg, #1a6a8a, #0B3954); }
        [data-theme="dark"] .mentor-stat-card { background: #1e293b; border-color: #334155; }
        [data-theme="dark"] .stat-value { color: #f1f5f9; }
        [data-theme="dark"] .bubble-mentor { background: #1e293b; border-color: #334155; color: #e2e8f0; }
        [data-theme="dark"] .mentor-chat { background: #0f172a; }
        [data-theme="dark"] .mentor-footer { background: #1e293b; border-color: #334155; }
        [data-theme="dark"] .mentor-input { background: #0f172a; border-color: #334155; color: #e2e8f0; }
        [data-theme="dark"] .mentor-attach-btn { background: #0f172a; border-color: #334155; color: #94a3b8; }
        [data-theme="dark"] .mentor-mic-btn { background: #0f172a; border-color: #334155; color: #94a3b8; }
        [data-theme="dark"] .mentor-mic-btn:hover { border-color: #1a6a8a; color: #e2e8f0; }
        [data-theme="dark"] .mentor-mic-btn.listening { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,0.15); }
        [data-theme="dark"] .mentor-search-bar { background: #1e293b; border-color: #334155; }
        [data-theme="dark"] .mentor-search-bar input { color: #e2e8f0; }
        [data-theme="dark"] .mentor-code-header { background: #334155; color: #94a3b8; }
        [data-theme="dark"] .mentor-code-block pre { background: #020617; }
        [data-theme="dark"] .cit-chip { background: #1e293b; border-color: #334155; color: #e2e8f0; }
        [data-theme="dark"] .mentor-sug-btn { background: #1e293b; border-color: #334155; color: #e2e8f0; }
        [data-theme="dark"] .mentor-sug-btn:hover { background: #334155; }
        [data-theme="dark"] .mentor-icon-btn { background: #0f172a; border-color: #334155; color: #94a3b8; }
        [data-theme="dark"] .mentor-icon-btn:hover { border-color: #1a6a8a; color: #e2e8f0; }
        [data-theme="dark"] .msg-edit-btn { background: #1e293b; border-color: #334155; color: #94a3b8; }
        [data-theme="dark"] .msg-edit-btn:hover { border-color: #1a6a8a; color: #e2e8f0; background: #0f172a; }
        [data-theme="dark"] .mentor-empty-icon { background: rgba(255,255,255,0.06); }
        [data-theme="dark"] .mentor-empty h4 { color: #e2e8f0; }
        [data-theme="dark"] .mentor-attachment { background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.12); }
=======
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
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      `}</style>
    </div>
  );
};

export default MentorChat;
