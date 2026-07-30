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

    setInput("");
    setAttachment(null);
    setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(cleanText(text));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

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
        </div>
      </div>
    );
  };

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
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="mentor-msg msg-mentor">
            <div className="msg-sender">{t.aiMentorLabel}</div>
            <div className="msg-bubble bubble-mentor">
              <div className="typing-dots">
                <span className="dot" /><span className="dot" /><span className="dot" />
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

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
      `}</style>
    </div>
  );
};

export default MentorChat;
