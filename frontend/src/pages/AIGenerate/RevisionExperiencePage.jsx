import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import axios from "axios";
import { auth } from "../../config/firebase";
import Navbar from "../../components/Common/Navbar";
import { getRevisionStatus } from "../../utils/revisionScheduler";

export default function RevisionExperiencePage() {
  const { courseId, contentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [course, setCourse] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initializingCourse, setInitializingCourse] = useState(false);
  const [initializingError, setInitializingError] = useState("");
  
  // Tabs: "notes", "previous_quiz", "new_quiz"
  const [activeTab, setActiveTab] = useState("notes");
  
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [newQuiz, setNewQuiz] = useState(null);
  
  // Interactive Quiz State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [feedbackSummary, setFeedbackSummary] = useState(null);
  const [revisionFinalized, setRevisionFinalized] = useState(false);
  const [finalStatus, setFinalStatus] = useState(null);
  const [submittingResults, setSubmittingResults] = useState(false);

  useEffect(() => {
    fetchRevisionContent();
  }, [courseId, contentId]);

  const fetchRevisionContent = async () => {
    try {
      const user = auth.currentUser;
      if (!user?.uid) {
        setLoading(false);
        return;
      }
      const res = await axios.get(`http://localhost:5001/api/users/get-courses/${user.uid}`);
      let foundCourse = res.data.find(c => c.id === courseId);
      
      if (foundCourse) {
        setCourse(foundCourse);
        const videos = foundCourse.course_content || [];
        if (videos.length > 0) {
          const targetVideo = videos.find(v => String(v.id) === String(contentId));
          setActiveVideo(targetVideo || videos[0]);
        }

        // Lazy initialize revision notes/quiz if not present
        if (!foundCourse.revision_notes) {
          setInitializingCourse(true);
          try {
            console.log("🛠️ Revision notes missing. Lazy initializing course-level revision...");
            const initRes = await axios.post(`http://localhost:5001/api/users/course/${courseId}/revision/initialize`);
            foundCourse = { ...foundCourse, ...initRes.data.course };
            setCourse(foundCourse);
          } catch (initErr) {
            console.error("Failed to initialize course-level revision notes:", initErr);
            setInitializingError("Failed to consolidate notes. Make sure all parts are completed.");
          } finally {
            setInitializingCourse(false);
          }
        }
      }
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  const handleGenerateFreshQuiz = async () => {
    setGeneratingQuiz(true);
    setNewQuiz(null);
    setCurrentQuestionIndex(0);
    setScore(0);
    setQuizCompleted(false);
    setIsAnswered(false);
    setSelectedOption(null);
    setRevisionFinalized(false);
    
    try {
      const res = await axios.post("http://localhost:5001/api/quiz/generate", {
        courseId: courseId,
        concept: course.concept,
        duration_sec: 600,
        forceNew: true
      });
      setNewQuiz(res.data.quiz);
    } catch (err) {
      alert("Failed to generate a fresh quiz. Please try again.");
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const handleOptionClick = (index) => {
    if (isAnswered || !newQuiz) return;
    setSelectedOption(index);
    setIsAnswered(true);
    const currentQ = newQuiz[currentQuestionIndex];
    if (index === currentQ.correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = async () => {
    if (currentQuestionIndex < newQuiz.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setQuizCompleted(true);
      await submitRevisionResults();
    }
  };

  const submitRevisionResults = async () => {
    if (submittingResults) return;
    setSubmittingResults(true);
    try {
      const finalScore = score + (selectedOption === newQuiz[currentQuestionIndex].correctAnswer ? 1 : 0);
      const percent = Math.round((finalScore / newQuiz.length) * 100);
      
      const representativeVideoId = course.course_content?.[0]?.id || activeVideo.id;

      // 1. Save new results
      await axios.post("http://localhost:5001/api/quiz/save-results", {
        contentId: representativeVideoId,
        score: finalScore,
        total: newQuiz.length,
        feedback: "Revision session completed.",
        quiz: newQuiz,
        type: "Revision"
      });

      // 2. Complete revision stage
      const revRes = await axios.post(`http://localhost:5001/api/users/course/${courseId}/revision/complete`, {
        score: finalScore,
        total: newQuiz.length
      });

      const repVideo = course.course_content?.[0] || activeVideo;
      let prevScorePercent = 0;
      if (repVideo?.quiz_history) {
        try {
          const history = typeof repVideo.quiz_history === 'string' 
            ? JSON.parse(repVideo.quiz_history) 
            : repVideo.quiz_history;
          const revAttempts = (history || []).filter(h => h.type === "Revision");
          if (revAttempts.length > 0) {
            prevScorePercent = Math.round(revAttempts[revAttempts.length - 1].score);
          } else {
            prevScorePercent = repVideo.last_score ? Math.round((repVideo.last_score / (repVideo.quiz ? JSON.parse(repVideo.quiz).length : 10)) * 100) : 0;
          }
        } catch (e) {
          console.warn(e);
          prevScorePercent = repVideo.last_score ? Math.round((repVideo.last_score / (repVideo.quiz ? JSON.parse(repVideo.quiz).length : 10)) * 100) : 0;
        }
      }

      setFeedbackSummary({
        percent,
        previousScore: prevScorePercent
      });
      
      setFinalStatus(revRes.data.course.revision_status);
      setRevisionFinalized(true);

      // Refresh course data to reflect new schedules locally in sidebar
      fetchRevisionContent();

    } catch (err) {
      console.error(err);
      alert("Error saving revision results.");
    } finally {
      setSubmittingResults(false);
    }
  };

  const parseQuiz = (quizData) => {
    if (!quizData) return [];
    try {
      return typeof quizData === 'string' ? JSON.parse(quizData) : quizData;
    } catch(e) {
      return [];
    }
  };

  if (loading || initializingCourse) {
    return (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100vh", background: "#f8faff" }}>
        <div className="bulb-loader big"></div>
        <div style={{ color: "#0B3954", fontWeight: "700", marginTop: "20px", textTransform: "uppercase", textAlign: "center", padding: "0 20px" }}>
          {initializingCourse ? "CONSOLIDATING STUDY NOTES & GENERATING REVISION QUIZ..." : "LOADING REVISION ENVIRONMENT..."}
        </div>
      </div>
    );
  }

  if (!course || !activeVideo) {
    return (
      <div style={{ textAlign: "center", padding: "100px" }}>
        Course or content not found.
        <br/><br/>
        <button onClick={() => navigate("/dashboard")} style={{ padding: "10px 20px", background: "#0B3954", color: "white", borderRadius: "10px", cursor: "pointer" }}>Return to Dashboard</button>
      </div>
    );
  }

  const allVideos = course.course_content || [];
  
  let previousQuiz = [];
  const representativeVideo = course.course_content?.[0] || activeVideo;
  if (representativeVideo?.quiz_history) {
    try {
      const history = typeof representativeVideo.quiz_history === 'string' 
        ? JSON.parse(representativeVideo.quiz_history) 
        : representativeVideo.quiz_history;
      
      const revAttempts = (history || []).filter(h => h.type === "Revision" && h.quiz);
      if (revAttempts.length > 0) {
        const lastAttempt = revAttempts[revAttempts.length - 1];
        previousQuiz = typeof lastAttempt.quiz === 'string' 
          ? JSON.parse(lastAttempt.quiz) 
          : lastAttempt.quiz;
      }
    } catch(e) {
      console.warn("Error parsing quiz history for previous quiz:", e);
    }
  }

  if (previousQuiz.length === 0 && course.revision_quiz) {
    previousQuiz = parseQuiz(course.revision_quiz);
  }

  if (previousQuiz.length === 0) {
    previousQuiz = parseQuiz(course.course_content?.[0]?.quiz || activeVideo.quiz);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Inter', sans-serif" }}>
      <Navbar />

      <div
  style={{
    maxWidth: "1400px",
    margin: "24px auto",
    display: "grid",
    gridTemplateColumns: "1fr 340px",
    gap: "24px",
    height: "calc(100vh - 120px)",
    padding: "0 24px"
  }}
>
        
        {/* ===================== LEFT PANEL (70%) ===================== */}
        <div style={{ background: "white", display: "flex", flexDirection: "column", height: "100%" }}>
          
          <div style={{ padding: "32px", borderBottom: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "12px", fontWeight: "800", color: "#3b82f6", letterSpacing: "0.1em", textTransform: "uppercase" }}>Revision Mode</div>
            <h1 style={{ margin: "8px 0 0", fontSize: "28px", fontWeight: "800", color: "#0f172a" }}>{activeVideo.title}</h1>
          </div>

          <div
  style={{
    flex: 1,
    overflowY: "auto",
    padding: "32px",
    paddingBottom: "120px"
  }}
>
            
            {/* NOTES VIEW */}
            {activeTab === "notes" && (
              <div>
                {course?.revision_notes ? (
                  <div className="notes-markdown" style={{ color: "#334155", lineHeight: "1.8", fontSize: "16px" }}>
                    <ReactMarkdown>{course.revision_notes}</ReactMarkdown>
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "60px", color: "#64748b" }}>
                    No revision notes available for this course. Make sure all parts are completed.
                  </div>
                )}
              </div>
            )}

            {/* PREVIOUS QUIZ VIEW */}
            {activeTab === "previous_quiz" && (
              <div>
                <h2 style={{ fontSize: "24px", fontWeight: "800", color: "#0f172a", marginBottom: "8px" }}>Previous Quiz Attempt</h2>
                <p style={{ color: "#64748b", marginBottom: "32px" }}>Review your mistakes from the first time you completed this module.</p>
                
                {previousQuiz.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                    {previousQuiz.map((q, idx) => {
                      const userAnswer = q.userAnswer !== undefined ? q.userAnswer : null;
                      const isCorrect = userAnswer === q.correctAnswer;
                      
                      return (
                        <div key={idx} style={{ padding: "24px", borderRadius: "16px", background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                          <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0f172a", marginBottom: "16px" }}>{idx + 1}. {q.question}</h3>
                          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            {q.options.map((opt, oIdx) => {
                              const isThisCorrect = oIdx === q.correctAnswer;
                              const isThisSelected = oIdx === userAnswer;
                              
                              let bg = "white";
                              let border = "1px solid #cbd5e1";
                              let label = "";

                              if (isThisCorrect) {
                                bg = "#dcfce7";
                                border = "1px solid #22c55e";
                                label = "CORRECT ANSWER";
                              } else if (isThisSelected && !isThisCorrect) {
                                bg = "#fee2e2";
                                border = "1px solid #ef4444";
                                label = "YOUR ANSWER";
                              }

                              return (
                                <div key={oIdx} style={{ padding: "16px", borderRadius: "12px", background: bg, border, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                  <span style={{ color: "#0f172a", fontWeight: "600" }}>{opt}</span>
                                  {label && <span style={{ fontSize: "11px", fontWeight: "800", color: isThisCorrect ? "#16a34a" : "#dc2626", background: "white", padding: "4px 8px", borderRadius: "4px" }}>{label}</span>}
                                </div>
                              );
                            })}
                          </div>
                          <div style={{ marginTop: "20px", padding: "16px", background: "white", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                            <div style={{ fontSize: "12px", fontWeight: "800", color: "#3b82f6", marginBottom: "8px" }}>EXPLANATION</div>
                            <div style={{ color: "#475569", lineHeight: "1.6" }}>{q.explanation}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "60px", color: "#64748b" }}>
                    No previous quiz found.
                  </div>
                )}
              </div>
            )}

            {/* GENERATE NEW QUIZ VIEW */}
            {activeTab === "new_quiz" && (
              <div>
                {revisionFinalized ? (
                  /* COMPLETION SCREEN */
                  <div style={{ textAlign: "center", padding: "60px 20px" }}>
                    {feedbackSummary?.percent < 60 ? (
                      <>
                        <div style={{ width: "80px", height: "80px", borderRadius: "40px", background: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
                          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </div>
                        <h2 style={{ fontSize: "36px", fontWeight: "800", color: "#ef4444", marginBottom: "8px" }}>Try Again</h2>
                        <p style={{ color: "#64748b", fontSize: "18px", marginBottom: "40px" }}>To complete, take up the quiz again as it's less than 60%.</p>
                      </>
                    ) : (
                      <>
                        <div style={{ width: "80px", height: "80px", borderRadius: "40px", background: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
                          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                        </div>
                        <h2 style={{ fontSize: "36px", fontWeight: "800", color: "#10b981", marginBottom: "8px" }}>Revision Complete</h2>
                        <p style={{ color: "#64748b", fontSize: "18px", marginBottom: "40px" }}>
                          {activeVideo.revision_stage === 2 
                            ? "Your Day 7 revision is done!" 
                            : activeVideo.revision_stage === 1 
                              ? "Your Day 3 revision is done!" 
                              : "Your revision is done!"}
                        </p>
                      </>
                    )}
                    
                    <div style={{ display: "flex", justifyContent: "center", gap: "24px", marginBottom: "48px" }}>
                      <div style={{ padding: "24px", background: "#f8fafc", borderRadius: "16px", border: "1px solid #e2e8f0", width: "160px" }}>
                        <div style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Previous Score</div>
                        <div style={{ fontSize: "32px", fontWeight: "800", color: "#0f172a", marginTop: "8px" }}>{feedbackSummary?.previousScore}%</div>
                      </div>
                      <div style={{ padding: "24px", background: feedbackSummary?.percent < 60 ? "#fef2f2" : "#dcfce7", borderRadius: "16px", border: feedbackSummary?.percent < 60 ? "1px solid #fca5a5" : "1px solid #22c55e", width: "160px" }}>
                        <div style={{ fontSize: "12px", fontWeight: "700", color: feedbackSummary?.percent < 60 ? "#ef4444" : "#16a34a", textTransform: "uppercase" }}>New Score</div>
                        <div style={{ fontSize: "32px", fontWeight: "800", color: feedbackSummary?.percent < 60 ? "#ef4444" : "#16a34a", marginTop: "8px" }}>{feedbackSummary?.percent}%</div>
                      </div>
                    </div>

                    <div style={{ padding: "24px", background: "#eff6ff", borderRadius: "16px", border: "1px solid #bfdbfe", maxWidth: "500px", margin: "0 auto 40px", textAlign: "left" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                        <span style={{ fontSize: "14px", fontWeight: "700", color: "#1e3a8a" }}>Retention Stage</span>
                        <span style={{ fontSize: "14px", fontWeight: "800", color: "#1d4ed8" }}>{finalStatus?.dayLabel || "Advanced"}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontSize: "14px", fontWeight: "700", color: "#1e3a8a" }}>Next Revision Date</span>
                        <span style={{ fontSize: "14px", fontWeight: "800", color: "#1d4ed8" }}>{finalStatus?.nextRevisionDate ? new Date(finalStatus.nextRevisionDate).toLocaleDateString() : "Complete"}</span>
                      </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "center", gap: "16px" }}>
                      <button onClick={() => navigate("/dashboard")} style={{ padding: "16px 32px", background: "white", color: "#0f172a", border: "1px solid #cbd5e1", borderRadius: "12px", fontWeight: "700", cursor: "pointer", fontSize: "16px" }}>
                        Return to Dashboard
                      </button>
                      {feedbackSummary?.percent < 60 ? (
                        <button onClick={handleGenerateFreshQuiz} style={{ padding: "16px 32px", background: "#ef4444", color: "white", border: "none", borderRadius: "12px", fontWeight: "700", cursor: "pointer", fontSize: "16px" }}>
                          Retake Quiz
                        </button>
                      ) : (
                        <button onClick={() => { setRevisionFinalized(false); setActiveTab("notes"); }} style={{ padding: "16px 32px", background: "#3b82f6", color: "white", border: "none", borderRadius: "12px", fontWeight: "700", cursor: "pointer", fontSize: "16px" }}>
                          Continue Learning
                        </button>
                      )}
                    </div>
                  </div>
                ) : newQuiz ? (
                  /* INTERACTIVE NEW QUIZ */
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                      <div style={{ fontSize: "14px", fontWeight: "800", color: "#3b82f6", textTransform: "uppercase" }}>Question {currentQuestionIndex + 1} of {newQuiz.length}</div>
                    </div>

                    <h3 style={{ fontSize: "24px", fontWeight: "700", color: "#0f172a", lineHeight: 1.5, marginBottom: "40px" }}>
                      {newQuiz[currentQuestionIndex]?.question}
                    </h3>

                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                      {newQuiz[currentQuestionIndex]?.options.map((opt, index) => {
                        const isSelected = selectedOption === index;
                        const isCorrect = index === newQuiz[currentQuestionIndex].correctAnswer;
                        const showCorrect = isAnswered && isCorrect;
                        const showWrong = isAnswered && isSelected && !isCorrect;

                        let bg = "#f8fafc";
                        let border = "1px solid #e2e8f0";
                        let textColor = "#0f172a";

                        if (showCorrect) {
                          bg = "#dcfce7"; border = "2px solid #22c55e"; textColor = "#16a34a";
                        } else if (showWrong) {
                          bg = "#fee2e2"; border = "2px solid #ef4444"; textColor = "#dc2626";
                        }

                        return (
                          <button
                            key={index}
                            onClick={() => handleOptionClick(index)}
                            style={{
                              textAlign: "left", padding: "20px 24px", borderRadius: "16px",
                              background: bg, border, color: textColor,
                              fontSize: "16px", fontWeight: "600",
                              cursor: isAnswered ? "default" : "pointer",
                              transition: "all 0.2s"
                            }}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div style={{ marginTop: "32px" }}>
                        <div style={{ padding: "24px", background: "#f8fafc", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                          <div style={{ fontSize: "12px", fontWeight: "800", color: "#3b82f6", marginBottom: "8px" }}>EXPLANATION</div>
                          <div style={{ color: "#475569", lineHeight: "1.6" }}>{newQuiz[currentQuestionIndex].explanation}</div>
                        </div>
                        <button 
                          onClick={handleNextQuestion}
                          disabled={submittingResults}
                          style={{ width: "100%", padding: "18px", marginTop: "24px", background: submittingResults ? "#cbd5e1" : "#0f172a", color: "white", border: "none", borderRadius: "12px", fontSize: "16px", fontWeight: "700", cursor: submittingResults ? "not-allowed" : "pointer" }}
                        >
                          {submittingResults ? "SUBMITTING..." : (currentQuestionIndex < newQuiz.length - 1 ? "Next Question" : "Submit Revision")}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  /* GENERATE BUTTON VIEW */
                  <div style={{ textAlign: "center", padding: "80px 20px" }}>
                    <h2 style={{ fontSize: "28px", fontWeight: "800", color: "#0f172a", marginBottom: "16px" }}>Generate Fresh Quiz</h2>
                    <p style={{ color: "#64748b", fontSize: "16px", maxWidth: "400px", margin: "0 auto 40px", lineHeight: 1.6 }}>
                      Ready to test your memory? This will generate a completely new quiz using AI to challenge what you've reviewed today.
                    </p>
                    <button
                      onClick={handleGenerateFreshQuiz}
                      disabled={generatingQuiz}
                      style={{
                        padding: "16px 40px",
                        background: generatingQuiz ? "#94a3b8" : "#3b82f6",
                        color: "white",
                        border: "none",
                        borderRadius: "14px",
                        fontWeight: "800",
                        fontSize: "16px",
                        cursor: generatingQuiz ? "not-allowed" : "pointer",
                        boxShadow: "0 10px 20px rgba(59, 130, 246, 0.2)",
                        transition: "all 0.2s"
                      }}
                    >
                      {generatingQuiz ? "GENERATING..." : "GENERATE QUIZ"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* BOTTOM NAVIGATION */}
          <div style={{
    position: "sticky",
    bottom: 0,
    zIndex: 100,

    background: "white",

    borderTop: "1px solid #e2e8f0",

    padding: "18px 28px",

    display: "flex",

    gap: "16px",

    boxShadow: "0 -8px 24px rgba(0,0,0,.06)"
}}>
            {[
              { id: "notes", label: "Revision Notes" },
              { id: "previous_quiz", label: "Previous Quiz" },
              { id: "new_quiz", label: "Generate New Quiz" }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  flex: 1,
                  padding: "14px",
                  borderRadius: "12px",
                  border: activeTab === tab.id ? "2px solid #3b82f6" : "1px solid #cbd5e1",
                  background: activeTab === tab.id ? "#eff6ff" : "white",
                  color: activeTab === tab.id ? "#1d4ed8" : "#64748b",
                  fontWeight: "700",
                  fontSize: "15px",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

        </div>

        {/* ===================== RIGHT PANEL (30%) ===================== */}
        <div style={{ background: "white", borderLeft: "1px solid #e2e8f0", display: "flex", flexDirection: "column", height: "100%" }}>
          <div style={{ padding: "24px", borderBottom: "1px solid #e2e8f0" }}>
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "800", color: "#0f172a" }}>Course Lessons</h3>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>{allVideos.length} videos in this series</p>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
            {allVideos.map((v) => {
              const isActive = activeVideo?.id === v.id;
              return (
                <div
                  key={v.id}
                  onClick={() => { setActiveVideo(v); setActiveTab("notes"); }}
                  style={{
                    display: "flex",
                    gap: "12px",
                    padding: "12px",
                    borderRadius: "12px",
                    background: isActive ? "white" : "transparent",
                    border: isActive ? "1px solid #3b82f6" : "1px solid transparent",
                    boxShadow: isActive ? "0 4px 6px -1px rgba(0, 0, 0, 0.05)" : "none",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                  onMouseOver={(e) => { if (!isActive) e.currentTarget.style.background = "#f1f5f9"; }}
                  onMouseOut={(e) => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
                >
                  <div style={{ flex: "0 0 90px", height: "50px", borderRadius: "8px", overflow: "hidden", background: "#e2e8f0" }}>
                    <img src={`https://img.youtube.com/vi/${v.video_id}/mqdefault.jpg`} alt="thumbnail" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    <div style={{ fontSize: "13px", fontWeight: "700", color: isActive ? "#0f172a" : "#475569", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.3 }}>
                      {v.title}
                    </div>
                    <div style={{ marginTop: "4px", fontSize: "11px", fontWeight: "700", color: (v.progress || 0) > 0 ? "#16a34a" : "#94a3b8" }}>
                      {(v.progress || 0) > 0 ? "REVIEWED" : "TO REVIEW"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ padding: "24px", borderTop: "1px solid #e2e8f0", background: "white" }}>
            <button
              onClick={() => navigate(`/ai-crafting?courseId=${courseId}&topic=${encodeURIComponent(course.concept)}`)}
              style={{ width: "100%", padding: "14px", background: "#f1f5f9", color: "#0f172a", border: "1px solid #cbd5e1", borderRadius: "10px", fontWeight: "700", cursor: "pointer", fontSize: "14px" }}
            >
              + Add More Lessons
            </button>
          </div>
        </div>

      </div>

      <style>{`
        .notes-markdown h1, .notes-markdown h2, .notes-markdown h3 { color: #0f172a; margin-top: 24px; margin-bottom: 12px; }
        .notes-markdown h1 { font-size: 24px; font-weight: 800; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
        .notes-markdown h2 { font-size: 20px; font-weight: 700; }
        .notes-markdown h3 { font-size: 18px; font-weight: 700; }
        .notes-markdown p { margin-bottom: 16px; font-size: 16px; color: #334155; }
        .notes-markdown ul, .notes-markdown ol { padding-left: 24px; margin-bottom: 16px; }
        .notes-markdown li { margin-bottom: 8px; font-size: 16px; color: #334155; }
        .notes-markdown strong { color: #0f172a; font-weight: 700; }
        .notes-markdown code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 14px; border: 1px solid #e2e8f0; }
      `}</style>
    </div>
  );
}
