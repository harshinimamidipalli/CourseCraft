import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import html2pdf from "html2pdf.js";
import Navbar from "../../components/Common/Navbar";
import { auth } from "../../config/firebase";
<<<<<<< HEAD
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";
import { getRevisionStatus } from "../../utils/revisionScheduler";
import axios from "axios";
import MentorChat from "../../components/Common/MentorChat";
import FlashcardPanel from "../../components/Common/FlashcardPanel";
=======
import { getRevisionStatus } from "../../utils/revisionScheduler";
import axios from "axios";
import MentorChat from "../../components/Common/MentorChat";
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

const CourseDetailPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
<<<<<<< HEAD
  const { language } = useTheme();
  const t = translations[language];
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  const [course, setCourse] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);
  const [activeTab, setActiveTab] = useState("videos");
  const [generatingNotes, setGeneratingNotes] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [videoTimestamp, setVideoTimestamp] = useState(null);

  useEffect(() => {
    if (auth.currentUser) {
      fetchCourseDetails(auth.currentUser.uid);
      fetchUserStatus(auth.currentUser.uid);
    }
    const onFocus = () => {
      if (auth.currentUser) {
        fetchCourseDetails(auth.currentUser.uid);
        fetchUserStatus(auth.currentUser.uid);
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [courseId]);

  useEffect(() => {
    if (course?.revision_status?.isDue && !course?.revision_status?.completed) {
      setActiveTab("notes");
    }
  }, [course?.revision_status?.isDue, course?.revision_status?.completed]);

  const fetchUserStatus = async (uid) => {
    try {
      const res = await axios.get(`http://localhost:5001/api/users/get-user/${uid}`);
      setUserData(res.data);
    } catch (e) {
      console.error("Failed to fetch user status", e);
    }
  };

  const fetchCourseDetails = async (uid) => {
    try {
      const res = await axios.get(`http://127.0.0.1:5001/api/users/get-courses/${uid}`);
      const found = res.data.find(c => c.id === courseId);
      if (found) {
        setCourse(found);
        const videos = found.course_content || [];
        if (videos.length > 0) {
          setActiveVideo(prev => {
            const refreshed = videos.find(v => v.video_id === prev?.video_id);
            return refreshed || videos[0];
          });
        }
      }
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  const handleDeleteVideo = async (videoId) => {
<<<<<<< HEAD
    if (!window.confirm(t.deleteVideoConfirm)) return;
=======
    if (!window.confirm("Are you sure you want to remove this video from your course?")) return;
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    try {
      await axios.post(`http://localhost:5001/api/users/delete-video/${courseId}/${videoId}`);
      fetchCourseDetails(auth.currentUser.uid);
      if (activeVideo?.video_id === videoId) setActiveVideo(null);
    } catch (e) {
      const msg = e.response?.data?.error || e.message;
<<<<<<< HEAD
      alert(`${t.failedDeleteVideo} ${msg}`);
=======
      alert(`Failed to delete video: ${msg}`);
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    }
  };

  const handleGenerateNotes = async () => {
    if (!activeVideo) return;
    setGeneratingNotes(true);
    try {
      const res = await axios.post("http://localhost:5001/api/youtube/notes", {
        contentId: activeVideo.id,
        concept: activeVideo.title,
        videoId: activeVideo.video_id
      });
      const updatedNotes = res.data.notes;
      setActiveVideo(prev => ({ ...prev, notes: updatedNotes }));
      setCourse(prev => ({
        ...prev,
        course_content: (prev.course_content || []).map(v =>
          v.video_id === activeVideo.video_id ? { ...v, notes: updatedNotes } : v
        )
      }));
    } catch (err) {
<<<<<<< HEAD
      alert(t.failedGenerateNotes);
=======
      alert("Failed to generate notes. Please try again.");
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    } finally {
      setGeneratingNotes(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!activeVideo) return;
    setGeneratingSummary(true);
    try {
      const res = await axios.post("http://localhost:5001/api/youtube/summary", {
        contentId: activeVideo.id,
        concept: activeVideo.title,
        videoId: activeVideo.video_id
      });
      const updatedSummary = res.data.summary;
      setActiveVideo(prev => ({ ...prev, summary: updatedSummary }));
      setCourse(prev => ({
        ...prev,
        course_content: (prev.course_content || []).map(v =>
          v.video_id === activeVideo.video_id ? { ...v, summary: updatedSummary } : v
        )
      }));
    } catch (err) {
<<<<<<< HEAD
      alert(t.failedGenerateSummary);
=======
      alert("Failed to generate summary. Please try again.");
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    } finally {
      setGeneratingSummary(false);
    }
  };

  const handleGenerateQuiz = async () => {
    const revisionMode = Boolean(location.state?.revisionMode || course?.revision_status?.isDue);
    const revisionStage = Number(location.state?.revisionStage || course?.revision_status?.stage || 1);

    if (revisionMode) {
      const firstVideo = course?.course_content?.[0] || activeVideo;
      if (!firstVideo) return;
      navigate(`/revision/${courseId}/${firstVideo.id}`, {
        state: {
          concept: course.concept || firstVideo.title,
          duration_sec: 600,
          courseId,
          revisionMode,
          revisionStage
        }
      });
      return;
    }

    if (!activeVideo) return;
    
    if (!activeVideo.notes) {
      alert("Please generate study notes first! The quiz is created based ONLY on your notes.");
      setActiveTab("notes");
      return;
    }

    navigate(`/quiz/${activeVideo.id}`, { 
      state: { 
        concept: activeVideo.title, 
        duration_sec: activeVideo.duration_sec || 0,
        courseId: courseId,
        revisionMode,
        revisionStage
      } 
    });
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById("notes-pdf-content");
    if (!element) return;

    const pdfWrapper = document.createElement("div");
    pdfWrapper.style.padding = "40px";
    pdfWrapper.style.fontFamily = "'Inter', sans-serif";
    pdfWrapper.style.color = "#333";

    const header = document.createElement("div");
    header.innerHTML = `
<<<<<<< HEAD
      <h1 style="color: #0B3954; font-size: 26px; font-weight: 900; margin-bottom: 4px;">CourseCraft AI ${t.notes}</h1>
=======
      <h1 style="color: #0B3954; font-size: 26px; font-weight: 900; margin-bottom: 4px;">CourseCraft AI Notes</h1>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      <h2 style="color: #555; font-size: 16px; font-weight: 600; margin-bottom: 24px;">${activeVideo?.title || ""}</h2>
      <hr style="border: 1px solid #e2e8f0; margin-bottom: 24px;" />
    `;
    pdfWrapper.appendChild(header);
    pdfWrapper.appendChild(element.cloneNode(true));

    const opt = {
      margin: 15,
      filename: `CourseCraft_Notes_${(activeVideo?.title || "Notes").replace(/[^a-z0-9]/gi, "_").substring(0, 30)}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
    };

    html2pdf().set(opt).from(pdfWrapper).save();
  };

  if (loading) return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100vh", background: "var(--bg-color)", gap: "20px" }}>
      <div className="bulb-loader big"></div>
<<<<<<< HEAD
      <div style={{ color: "var(--text-color)", fontWeight: "700", letterSpacing: "1px" }}>{t.loadingCourse}</div>
=======
      <div style={{ color: "var(--text-color)", fontWeight: "700", letterSpacing: "1px" }}>LOADING COURSE...</div>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    </div>
  );
  if (!course) return (
    <div style={{ textAlign: "center", padding: "100px" }}>
<<<<<<< HEAD
      {t.courseNotFound}{" "}
      <button onClick={() => navigate("/dashboard")} style={{ padding: "10px 20px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700" }}>
        {t.backToDashboard}
=======
      Course not found.{" "}
      <button onClick={() => navigate("/dashboard")} style={{ padding: "10px 20px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700" }}>
        Back to Dashboard
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      </button>
    </div>
  );

  const allVideos = course.course_content || [];
  const revisionStatus = course.revision_status || getRevisionStatus(course);
  const isRevisionMode = Boolean(location.state?.revisionMode || revisionStatus.isDue);

  // Identify videos that are explicitly part of a series (Part 1, Episode 2, etc.)
  const seriesRegex = /(part|episode|ep|day|lesson|lecture|session|class|chapter)\s*#?\d+/i;
  const numberRegex = /(?:#\d+|\(\d+\/\d+\)|\[\d+\/\d+\]|\d+\/\d+)/;
  const seriesVideos = allVideos.filter(v => seriesRegex.test(v.title) || numberRegex.test(v.title));

  return (
    <div style={{ minHeight: "100vh", background: "#f8faff", fontFamily: "'Inter', sans-serif" }}>
      <Navbar />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 350px", height: "calc(100vh - 68px)" }}>
        
        {/* MAIN CONTENT AREA */}
        <div style={{ padding: "32px", overflowY: "auto" }}>
          {activeVideo ? (
            <div style={{ maxWidth: "900px", margin: "0 auto" }}>
              <div style={{ width: "100%", aspectRatio: "16/9", background: "#000", borderRadius: "24px", overflow: "hidden", boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}>
                <iframe 
                  key={`${activeVideo.video_id}-${videoTimestamp}`}
                  width="100%" 
                  height="100%" 
                  src={`https://www.youtube.com/embed/${activeVideo.video_id}${videoTimestamp !== null ? `?start=${videoTimestamp}&autoplay=1` : ""}`} 
                  allowFullScreen 
                  style={{ border: "none" }} 
                />
              </div>
              <h2 style={{ marginTop: "24px", color: "#0B3954", fontSize: "22px", fontWeight: "800" }}>{activeVideo.title}</h2>

              {isRevisionMode && !revisionStatus.completed && (
                <div style={{ marginTop: "20px", padding: "20px 22px", borderRadius: "20px", background: "linear-gradient(135deg, rgba(245,158,11,0.12), rgba(251,191,36,0.08))", border: "1px solid rgba(245,158,11,0.16)" }}>
<<<<<<< HEAD
                  <div style={{ fontSize: "12px", fontWeight: "800", color: "#b45309", letterSpacing: "0.08em", marginBottom: "8px" }}>{t.revisionDue}</div>
=======
                  <div style={{ fontSize: "12px", fontWeight: "800", color: "#b45309", letterSpacing: "0.08em", marginBottom: "8px" }}>📚 REVISION DUE</div>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                  <div style={{ fontSize: "20px", fontWeight: "800", color: "#0B3954", marginBottom: "6px" }}>{revisionStatus.dayLabel}</div>
                  <div style={{ fontSize: "14px", fontWeight: "600", color: "#475569", lineHeight: "1.6", whiteSpace: "pre-line" }}>{revisionStatus.description}</div>
                  <button
                    onClick={handleGenerateQuiz}
                    style={{ marginTop: "16px", padding: "12px 18px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", fontWeight: "800", cursor: "pointer" }}
                  >
<<<<<<< HEAD
                    {t.reviseNow}
=======
                    REVISE NOW
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                  </button>
                </div>
              )}

              {/* TABS */}
<<<<<<< HEAD
              {(() => {
                const tabs = [
                  { key: "notes", label: t.notes },
                  { key: "quiz", label: t.quiz },
                  { key: "flashcards", label: t.flashcards || "Flashcards" },
                  { key: "summary", label: t.summary },
                  { key: "ai mentor", label: t.aiMentor },
                ];
                return (
                  <div style={{ display: "flex", gap: "8px", marginTop: "28px", borderBottom: "2px solid #e2e8f0" }}>
                    {tabs.map(({ key, label }) => (
                      <button
                        key={key}
                        onClick={() => setActiveTab(key)}
                        style={{
                          padding: "10px 24px",
                          borderRadius: "10px 10px 0 0",
                          border: "none",
                          background: activeTab === key ? "linear-gradient(135deg, #0B3954, #1a6a8a)" : "transparent",
                          color: activeTab === key ? "white" : "#64748b",
                          fontWeight: "700",
                          cursor: "pointer",
                          fontSize: "13px",
                          transition: "all 0.2s"
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                );
              })()}
=======
              <div style={{ display: "flex", gap: "8px", marginTop: "28px", borderBottom: "2px solid #e2e8f0" }}>
                {["Notes", "Quiz", "Summary", "AI Mentor"].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab.toLowerCase())}
                    style={{
                      padding: "10px 24px",
                      borderRadius: "10px 10px 0 0",
                      border: "none",
                      background: activeTab === tab.toLowerCase() ? "linear-gradient(135deg, #0B3954, #1a6a8a)" : "transparent",
                      color: activeTab === tab.toLowerCase() ? "white" : "#64748b",
                      fontWeight: "700",
                      cursor: "pointer",
                      fontSize: "13px",
                      transition: "all 0.2s"
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

              {/* TAB CONTENT */}
              <div style={{ padding: "32px", background: "white", borderRadius: "0 20px 20px 20px", border: "1px solid #e2e8f0", minHeight: "200px" }}>

                {/* NOTES TAB */}
                {activeTab === "notes" && (
                  <div>
                    {activeVideo.notes ? (
                      <div>
                        {/* Notes header row */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "10px" }}>
<<<<<<< HEAD
                          <span style={{ fontSize: "12px", fontWeight: "800", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", padding: "4px 12px", borderRadius: "8px" }}>{t.aiNotes}</span>
=======
                          <span style={{ fontSize: "12px", fontWeight: "800", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", padding: "4px 12px", borderRadius: "8px" }}>AI NOTES</span>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                          <div style={{ display: "flex", gap: "10px" }}>
                            <button
                              onClick={handleDownloadPDF}
                              style={{ padding: "8px 18px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", border: "none", borderRadius: "10px", fontWeight: "700", cursor: "pointer", fontSize: "12px" }}
                            >
<<<<<<< HEAD
                              {t.downloadPdf}
=======
                              DOWNLOAD PDF
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                            </button>
                            <button
                              onClick={handleGenerateNotes}
                              disabled={generatingNotes}
                              style={{ padding: "8px 18px", background: "white", color: "#0B3954", border: "2px solid #0B3954", borderRadius: "10px", fontWeight: "700", cursor: generatingNotes ? "not-allowed" : "pointer", fontSize: "12px", opacity: generatingNotes ? 0.7 : 1 }}
                            >
<<<<<<< HEAD
                              {generatingNotes ? t.regenerating : t.regenerate}
=======
                              {generatingNotes ? "REGENERATING..." : "REGENERATE"}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                            </button>
                          </div>
                        </div>

                        {/* Notes content */}
                        <div id="notes-pdf-content" className="notes-markdown" style={{ color: "#1e293b", lineHeight: "1.8" }}>
                          <ReactMarkdown>{activeVideo.notes}</ReactMarkdown>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "20px", textAlign: "center" }}>
                        <div style={{ width: "60px", height: "60px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                        </div>
<<<<<<< HEAD
                        <h3 style={{ color: "#0B3954", fontWeight: "800", margin: 0, fontSize: "20px" }}>{t.noNotesYet}</h3>
                        <p style={{ color: "#94a3b8", margin: 0, maxWidth: "320px", lineHeight: "1.6" }}>
                          {t.noNotesDesc}
=======
                        <h3 style={{ color: "#0B3954", fontWeight: "800", margin: 0, fontSize: "20px" }}>No Notes Yet</h3>
                        <p style={{ color: "#94a3b8", margin: 0, maxWidth: "320px", lineHeight: "1.6" }}>
                          Let AI generate detailed study notes based on what is being taught in this video.
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                        </p>
                        <button
                          onClick={handleGenerateNotes}
                          disabled={generatingNotes}
                          style={{
                            padding: "16px 40px",
                            background: generatingNotes ? "#94a3b8" : "linear-gradient(135deg, #0B3954, #1a6a8a)",
                            color: "white",
                            border: "none",
                            borderRadius: "14px",
                            fontWeight: "900",
                            cursor: generatingNotes ? "not-allowed" : "pointer",
                            fontSize: "15px",
                            boxShadow: generatingNotes ? "none" : "0 10px 30px rgba(11,57,84,0.25)",
                            transition: "all 0.3s",
                            display: "flex",
                            alignItems: "center",
                            gap: "10px"
                          }}
                        >
                          {generatingNotes ? (
<<<<<<< HEAD
                            <><div className="bulb-loader white small"></div><span>{t.craftingNotes}</span></>
                          ) : t.generateNotes}
                        </button>
                        {generatingNotes && (
                          <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>{t.notesEta}</p>
=======
                            <><div className="bulb-loader white small"></div><span>CRAFTING NOTES...</span></>
                          ) : "GENERATE NOTES"}
                        </button>
                        {generatingNotes && (
                          <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>This takes about 15 to 20 seconds...</p>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* QUIZ TAB */}
                {activeTab === "quiz" && (
                  <div style={{ color: "#0B3954" }}>
                    {activeVideo.quiz ? (() => {
                      try {
                        const questions = typeof activeVideo.quiz === "string" ? JSON.parse(activeVideo.quiz) : activeVideo.quiz;
                        return (
                          <div>
<<<<<<< HEAD
                            <h4 style={{ marginBottom: "24px", fontSize: "20px", fontWeight: "800" }}>{t.quickKnowledgeCheck}</h4>
=======
                            <h4 style={{ marginBottom: "24px", fontSize: "20px", fontWeight: "800" }}>Quick Knowledge Check</h4>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                            <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
                              {questions.map((q, qIdx) => (
                                <div key={q.id || qIdx} style={{ padding: "24px", background: "#f8faff", borderRadius: "20px", border: "1px solid #e2e8f0" }}>
                                  <p style={{ fontWeight: "700", fontSize: "16px", marginBottom: "20px", lineHeight: "1.5" }}>{qIdx + 1}. {q.question}</p>
                                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "10px" }}>
                                    {q.options.map((opt, oIdx) => {
                                      const isCorrect = q.correctAnswer === oIdx;
                                      return (
                                        <div key={oIdx} style={{ padding: "14px 20px", borderRadius: "12px", border: `2px solid ${isCorrect ? "#4ade80" : "#e2e8f0"}`, background: isCorrect ? "rgba(74,222,128,0.1)" : "white", fontSize: "14px", fontWeight: "600", color: "#0B3954", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                          {opt}
<<<<<<< HEAD
                                          {isCorrect && <span style={{ color: "#16a34a", fontWeight: "800", fontSize: "13px" }}>{t.correct}</span>}
=======
                                          {isCorrect && <span style={{ color: "#16a34a", fontWeight: "800", fontSize: "13px" }}>CORRECT</span>}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                                        </div>
                                      );
                                    })}
                                  </div>
                                  <div style={{ marginTop: "20px", padding: "16px", background: "white", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
<<<<<<< HEAD
                                    <span style={{ fontSize: "11px", fontWeight: "800", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", padding: "3px 8px", borderRadius: "6px", marginBottom: "8px", display: "inline-block" }}>{t.aiAnalysis}</span>
=======
                                    <span style={{ fontSize: "11px", fontWeight: "800", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", padding: "3px 8px", borderRadius: "6px", marginBottom: "8px", display: "inline-block" }}>AI ANALYSIS</span>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                                    <p style={{ fontSize: "14px", color: "#64748b", margin: "8px 0 0", lineHeight: "1.6" }}>{q.explanation}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      } catch {
<<<<<<< HEAD
                        return <p style={{ color: "#ef4444" }}>{t.errorLoadingQuiz}</p>;
=======
                        return <p style={{ color: "#ef4444" }}>Error loading quiz content.</p>;
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                      }
                    })() : (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "16px", textAlign: "center" }}>
                        <div style={{ width: "60px", height: "60px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                        </div>
<<<<<<< HEAD
                        <h3 style={{ color: "#0B3954", fontWeight: "800", margin: 0, fontSize: "20px" }}>{t.noQuizYet}</h3>
                        <p style={{ color: "#94a3b8", margin: 0, maxWidth: "320px", lineHeight: "1.6" }}>
                          {t.noQuizDesc}
=======
                        <h3 style={{ color: "#0B3954", fontWeight: "800", margin: 0, fontSize: "20px" }}>No Quiz Yet</h3>
                        <p style={{ color: "#94a3b8", margin: 0, maxWidth: "320px", lineHeight: "1.6" }}>
                          Test your knowledge with a quiz generated specifically from your study notes.
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                        </p>
                        <button
                          onClick={handleGenerateQuiz}
                          disabled={generatingQuiz}
                          style={{
                            padding: "16px 40px",
                            background: generatingQuiz ? "#94a3b8" : "linear-gradient(135deg, #0B3954, #1a6a8a)",
                            color: "white",
                            border: "none",
                            borderRadius: "14px",
                            fontWeight: "900",
                            cursor: generatingQuiz ? "not-allowed" : "pointer",
                            fontSize: "15px",
                            boxShadow: generatingQuiz ? "none" : "0 10px 30px rgba(11,57,84,0.25)",
                            transition: "all 0.3s",
                            display: "flex",
                            alignItems: "center",
                            gap: "10px"
                          }}
                        >
                          {generatingQuiz ? (
<<<<<<< HEAD
                            <><div className="bulb-loader white small"></div><span>{t.preparingQuiz}</span></>
                          ) : t.generateQuiz}
=======
                            <><div className="bulb-loader white small"></div><span>PREPARING QUIZ...</span></>
                          ) : "GENERATE QUIZ"}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                        </button>
                      </div>
                    )}
                  </div>
                )}

<<<<<<< HEAD
                {/* FLASHCARDS TAB */}
                {activeTab === "flashcards" && (
                  <div>
                    <FlashcardPanel
                      contentId={activeVideo.id}
                      concept={activeVideo.title}
                      videoId={activeVideo.video_id}
                      t={t}
                    />
                  </div>
                )}

=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                {/* SUMMARY TAB */}
                {activeTab === "summary" && (
                  <div>
                    {activeVideo.summary ? (
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
<<<<<<< HEAD
                          <span style={{ fontSize: "12px", fontWeight: "800", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", padding: "4px 12px", borderRadius: "8px" }}>{t.aiSummary}</span>
=======
                          <span style={{ fontSize: "12px", fontWeight: "800", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", padding: "4px 12px", borderRadius: "8px" }}>AI SUMMARY</span>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                          <button
                            onClick={handleGenerateSummary}
                            disabled={generatingSummary}
                            style={{ padding: "8px 18px", background: "white", color: "#0B3954", border: "2px solid #0B3954", borderRadius: "10px", fontWeight: "700", cursor: generatingSummary ? "not-allowed" : "pointer", fontSize: "12px", opacity: generatingSummary ? 0.7 : 1 }}
                          >
<<<<<<< HEAD
                            {generatingSummary ? t.regenerating : t.regenerate}
=======
                            {generatingSummary ? "REGENERATING..." : "REGENERATE"}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                          </button>
                        </div>
                        <div className="notes-markdown" style={{ color: "#1e293b", lineHeight: "1.8" }}>
                          <ReactMarkdown>{activeVideo.summary}</ReactMarkdown>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "20px", textAlign: "center" }}>
                        <div style={{ width: "60px", height: "60px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
                        </div>
<<<<<<< HEAD
                        <h3 style={{ color: "#0B3954", fontWeight: "800", margin: 0, fontSize: "20px" }}>{t.noSummaryYet}</h3>
                        <p style={{ color: "#94a3b8", margin: 0, maxWidth: "320px", lineHeight: "1.6" }}>
                          {t.noSummaryDesc}
=======
                        <h3 style={{ color: "#0B3954", fontWeight: "800", margin: 0, fontSize: "20px" }}>No Summary Yet</h3>
                        <p style={{ color: "#94a3b8", margin: 0, maxWidth: "320px", lineHeight: "1.6" }}>
                          Get a quick overview of what this video covers using AI.
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                        </p>
                        <button
                          onClick={handleGenerateSummary}
                          disabled={generatingSummary}
                          style={{
                            padding: "16px 40px",
                            background: generatingSummary ? "#94a3b8" : "linear-gradient(135deg, #0B3954, #1a6a8a)",
                            color: "white",
                            border: "none",
                            borderRadius: "14px",
                            fontWeight: "900",
                            cursor: generatingSummary ? "not-allowed" : "pointer",
                            fontSize: "15px",
                            boxShadow: generatingSummary ? "none" : "0 10px 30px rgba(11,57,84,0.25)",
                            transition: "all 0.3s",
                            display: "flex",
                            alignItems: "center",
                            gap: "10px"
                          }}
                        >
                          {generatingSummary ? (
<<<<<<< HEAD
                            <><div className="bulb-loader white small"></div><span>{t.fetchingSummary}</span></>
                          ) : t.generateSummary}
=======
                            <><div className="bulb-loader white small"></div><span>FETCHING SUMMARY...</span></>
                          ) : "GENERATE SUMMARY"}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* AI MENTOR TAB */}
                {activeTab === "ai mentor" && (
                  <div style={{ height: "600px" }}>
                    <MentorChat
                      courseId={courseId}
                      userId={auth.currentUser?.uid}
                      activeVideo={activeVideo}
                      setActiveVideo={setActiveVideo}
                      setActiveTab={setActiveTab}
                      setVideoTimestamp={setVideoTimestamp}
                    />
                  </div>
                )}
              </div>
              {/* QUEUE BELOW CONTENT (Only shown for multi-part series) */}
              {seriesVideos.length > 1 && (
                <div style={{ marginTop: "60px", paddingTop: "40px", borderTop: "2px solid #e2e8f0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px" }}>
<<<<<<< HEAD
                    <div style={{ background: "#0B3954", color: "white", padding: "6px 12px", borderRadius: "10px", fontSize: "12px", fontWeight: "900" }}>{t.series}</div>
                    <h3 style={{ margin: 0, color: "#0B3954", fontSize: "20px", fontWeight: "800" }}>{t.courseQueue} ({seriesVideos.length} {t.parts})</h3>
=======
                    <div style={{ background: "#0B3954", color: "white", padding: "6px 12px", borderRadius: "10px", fontSize: "12px", fontWeight: "900" }}>SERIES</div>
                    <h3 style={{ margin: 0, color: "#0B3954", fontSize: "20px", fontWeight: "800" }}>Course Queue ({seriesVideos.length} Parts)</h3>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {seriesVideos.map((v) => (
                      <div
                        key={v.video_id}
                      onClick={() => {
                        setActiveVideo(v);
                        setVideoTimestamp(null);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      style={{ 
                        padding: "16px", 
                        borderRadius: "20px", 
                        background: activeVideo?.video_id === v.video_id ? "rgba(11,57,84,0.05)" : "white", 
                        border: `2px solid ${activeVideo?.video_id === v.video_id ? "#0B3954" : "#f1f5f9"}`, 
                        cursor: "pointer", 
                        transition: "all 0.2s",
                        display: "flex",
                        alignItems: "center",
                        gap: "20px",
                        position: "relative"
                      }}
                    >
                      <div style={{ flex: "0 0 120px", height: "68px", borderRadius: "12px", overflow: "hidden", background: "#eee" }}>
                        <img src={`https://img.youtube.com/vi/${v.video_id}/mqdefault.jpg`} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" />
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: "15px", fontWeight: "700", color: "#0B3954", lineHeight: "1.4" }}>{v.title}</p>
                        <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                          {activeVideo?.video_id === v.video_id ? (
<<<<<<< HEAD
                            <span style={{ fontSize: "11px", color: "#0B3954", fontWeight: "900" }}>{t.nowPlaying}</span>
                          ) : (
                            <span style={{ fontSize: "11px", color: (v.progress || 0) > 0 ? "#22c55e" : "#94a3b8", fontWeight: "700" }}>
                              {(v.progress || 0) > 0 ? `\u2713 ${t.completed}` : t.toWatch2}
                            </span>
                          )}
                          {v.notes && <span style={{ fontSize: "11px", color: "#0B3954", fontWeight: "700", background: "rgba(11,57,84,0.08)", padding: "1px 8px", borderRadius: "6px" }}>{t.notesSaved}</span>}
=======
                            <span style={{ fontSize: "11px", color: "#0B3954", fontWeight: "900" }}>▶ NOW PLAYING</span>
                          ) : (
                            <span style={{ fontSize: "11px", color: (v.progress || 0) > 0 ? "#22c55e" : "#94a3b8", fontWeight: "700" }}>
                              {(v.progress || 0) > 0 ? "✓ COMPLETED" : "TO WATCH"}
                            </span>
                          )}
                          {v.notes && <span style={{ fontSize: "11px", color: "#0B3954", fontWeight: "700", background: "rgba(11,57,84,0.08)", padding: "1px 8px", borderRadius: "6px" }}>NOTES SAVED</span>}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                        </div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteVideo(v.video_id); }}
                        style={{ background: "rgba(11,57,84,0.08)", color: "#0B3954", border: "none", borderRadius: "8px", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: "40px", display: "flex", justifyContent: "center" }}>
                  <button
                    onClick={() => navigate(`/ai-crafting?courseId=${courseId}&topic=${encodeURIComponent(course.concept)}`)}
                    style={{ padding: "16px 40px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", border: "none", borderRadius: "14px", cursor: "pointer", fontWeight: "800", fontSize: "15px", boxShadow: "0 10px 25px rgba(11,57,84,0.2)" }}
                  >
<<<<<<< HEAD
                    {t.addMoreToSeries}
=======
                    + ADD MORE LESSONS TO THIS SERIES
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                  </button>
                </div>
              </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "100px" }}>
              <div style={{ width: "64px", height: "64px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", borderRadius: "18px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17,2 12,7 7,2"/></svg>
              </div>
<<<<<<< HEAD
              <p style={{ color: "#64748b" }}>{t.selectVideoSidebar}</p>
=======
              <p style={{ color: "#64748b" }}>Select a video from the sidebar to start learning.</p>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            </div>
          )}
        </div>

        {/* SIDEBAR (Series Navigation) */}
        <div style={{ background: "white", borderLeft: "1px solid #e2e8f0", padding: "24px", display: "flex", flexDirection: "column", height: "100%" }}>
<<<<<<< HEAD
          <h3 style={{ margin: "0 0 20px", color: "#0B3954", fontSize: "16px", fontWeight: "700" }}>{t.seriesLessons}</h3>
=======
          <h3 style={{ margin: "0 0 20px", color: "#0B3954", fontSize: "16px", fontWeight: "700" }}>Series Lessons</h3>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px" }}>
            {allVideos.map((v) => (
              <div
                key={v.video_id}
                onClick={() => { setActiveVideo(v); setVideoTimestamp(null); }}
                style={{ 
                  padding: "12px", 
                  borderRadius: "16px", 
                  background: activeVideo?.video_id === v.video_id ? "#f0f4ff" : "white", 
                  border: `2px solid ${activeVideo?.video_id === v.video_id ? "#0B3954" : "#f1f5f9"}`, 
                  cursor: "pointer", 
                  transition: "all 0.2s", 
                  position: "relative" 
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <div style={{ flex: "0 0 80px", height: "45px", borderRadius: "8px", overflow: "hidden", background: "#eee" }}>
                    <img src={`https://img.youtube.com/vi/${v.video_id}/mqdefault.jpg`} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: "12px", fontWeight: "600", color: "#0B3954", lineHeight: "1.4", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{v.title}</p>
                    <div style={{ display: "flex", gap: "6px", marginTop: "6px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "10px", color: (v.progress || 0) > 0 ? "#22c55e" : "#94a3b8", fontWeight: "700" }}>
<<<<<<< HEAD
                        {(v.progress || 0) > 0 ? t.watched : t.toWatch}
                      </span>
                      {v.notes && <span style={{ fontSize: "10px", color: "#0B3954", fontWeight: "700", background: "rgba(11,57,84,0.08)", padding: "1px 6px", borderRadius: "4px" }}>{t.notes}</span>}
=======
                        {(v.progress || 0) > 0 ? "Watched" : "To Watch"}
                      </span>
                      {v.notes && <span style={{ fontSize: "10px", color: "#0B3954", fontWeight: "700", background: "rgba(11,57,84,0.08)", padding: "1px 6px", borderRadius: "4px" }}>Notes</span>}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteVideo(v.video_id); }}
                    style={{ position: "absolute", top: "8px", right: "8px", background: "rgba(11,57,84,0.08)", color: "#0B3954", border: "none", borderRadius: "6px", width: "24px", height: "24px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: "20px", paddingTop: "20px", borderTop: "1px solid #e2e8f0" }}>
            <button
              onClick={() => navigate(`/ai-crafting?courseId=${courseId}&topic=${encodeURIComponent(course.concept)}`)}
              style={{ width: "100%", padding: "14px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", color: "white", border: "none", borderRadius: "12px", cursor: "pointer", fontWeight: "700", fontSize: "14px" }}
            >
<<<<<<< HEAD
              {t.addMoreLessons}
=======
              Add More Lessons
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            </button>
          </div>
        </div>
      </div>
      <style>{`
        .notes-markdown h1, .notes-markdown h2, .notes-markdown h3 {
          color: #0B3954; margin-top: 24px; margin-bottom: 12px;
        }
        .notes-markdown h1 { font-size: 22px; font-weight: 900; }
        .notes-markdown h2 { font-size: 18px; font-weight: 800; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
        .notes-markdown h3 { font-size: 16px; font-weight: 700; }
        .notes-markdown p { margin-bottom: 12px; font-size: 15px; color: #334155; }
        .notes-markdown ul, .notes-markdown ol { padding-left: 22px; margin-bottom: 14px; }
        .notes-markdown li { margin-bottom: 6px; font-size: 15px; color: #334155; }
        .notes-markdown strong { color: #0B3954; font-weight: 700; }
        .notes-markdown code { background: rgba(11,57,84,0.07); padding: 2px 6px; border-radius: 4px; font-family: monospace; }
      `}</style>
    </div>
  );
};

export default CourseDetailPage;
