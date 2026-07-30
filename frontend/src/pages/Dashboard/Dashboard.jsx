import React, { useState, useEffect } from "react";
import "./Dashboard.css";
import Navbar from "../../components/Common/Navbar";
import { useNavigate } from "react-router-dom";
import { auth } from "../../config/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";
import { getRevisionStatus } from "../../utils/revisionScheduler";
import axios from "axios";


const Dashboard = () => {
  const [userData, setUserData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [celebratedCourseId, setCelebratedCourseId] = useState(null);
  const [activeBellCourseId, setActiveBellCourseId] = useState(null);
  const navigate = useNavigate();

  const { language } = useTheme();
  const t = translations[language];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchDashboardData(user.uid);
      } else {
        setUserData(null);
        setCourses([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (celebratedCourseId || loading || courses.length === 0) return;

    const completedCourse = courses.find((course) => {
      const videos = course.course_content || [];
      const primaryContent = videos[0] || null;
      const revisionStatus = getRevisionStatus(primaryContent || course);
      return revisionStatus.completed;
    });

    if (completedCourse) {
      setCelebratedCourseId(completedCourse.id);
    }
  }, [celebratedCourseId, courses, loading]);

  const fetchDashboardData = (uid) => {
    setLoading(true);

    axios.get(`http://localhost:5001/api/users/get-user/${uid}`)
      .then((res) => setUserData(res.data))
      .catch((err) => console.error("User fetch error:", err));

    axios.get(`http://localhost:5001/api/users/get-courses/${uid}`)
      .then((res) => { setCourses(res.data); setLoading(false); })
      .catch((err) => { console.error("Courses fetch error:", err); setLoading(false); });
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm("Are you sure you want to delete this entire course? This cannot be undone.")) return;
    try {
      await axios.post(`http://localhost:5001/api/users/delete-course/${courseId}`);
      if (auth.currentUser) fetchDashboardData(auth.currentUser.uid);
    } catch (e) {
      console.error(e);
      const msg = e.response?.data?.error || e.message;
      alert(`Failed to delete course: ${msg}`);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-color)", fontFamily: "'Inter', sans-serif", paddingBottom: "100px", transition: "background 0.3s" }}>

      {/* NAVBAR */}
      <Navbar activePage="dashboard" />

      {/* CONTENT */}
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 24px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "800", color: "var(--text-color)", marginBottom: "30px" }}>
          {t.hello}{userData ? `, ${userData.first_name}` : ""}
        </h1>

        {loading ? (
          <div style={{ textAlign: "center", padding: "100px", display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" }}>
            <div className="bulb-loader big"></div>
            <div style={{ fontSize: "16px", fontWeight: "600", color: "var(--secondary-text)", letterSpacing: "1px" }}>LOADING...</div>
          </div>
        ) : courses.length === 0 ? (
          <div style={{
            height: "60vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center"
          }}>
            <div style={{ width: "72px", height: "72px", background: "linear-gradient(135deg, #0B3954, #1a6a8a)", borderRadius: "20px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            </div>
            <h2 style={{ color: "var(--text-color)", fontWeight: "800", marginBottom: "12px", fontSize: "22px" }}>No courses yet</h2>
            <p style={{ color: "var(--secondary-text)", fontSize: "16px", marginBottom: "0" }}>
              Click <strong>Generate My Lesson</strong> below to create your first course.
            </p>
          </div>
        ) : (
          <div>

            {/* COURSES GRID */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "24px" }}>
            {courses.map((course) => {
              const videos = course.course_content || [];
              const revisionStatus = course.revision_status || getRevisionStatus(course);
              const isRevisionDue = revisionStatus.isDue && !revisionStatus.completed;
              const isCompleted = revisionStatus.completed;
              const accentColor = isCompleted ? "#0B3954" : isRevisionDue ? (revisionStatus.dayLabel === "Day 1" ? "#4F8FC0" : revisionStatus.dayLabel === "Day 3" ? "#2E79B7" : "#0B3954") : "#0B3954";
              const accentSoft = isCompleted ? "rgba(11,57,84,0.08)" : isRevisionDue ? "rgba(79,143,192,0.12)" : "rgba(11,57,84,0.08)";
              const accentBorder = isCompleted ? "rgba(11,57,84,0.24)" : isRevisionDue ? "rgba(79,143,192,0.24)" : "rgba(199,221,240,0.9)";
              const badgeText = isCompleted ? "MASTERED" : isRevisionDue ? (revisionStatus.dayLabel === "Day 1" ? "DAY 1" : revisionStatus.dayLabel === "Day 3" ? "DAY 3" : "DAY 7") : "LEARNING";
              let reminderText = "";
              if (isCompleted) {
                reminderText = "Congratulations! You have mastered this course.";
              } else if (isRevisionDue) {
                reminderText = `${revisionStatus.dayLabel} revision is due now.`;
              } else if (course.next_revision) {
                const dateStr = new Date(course.next_revision).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric"
                });
                reminderText = `Next revision: ${dateStr}`;
              } else {
                reminderText = "Complete all parts to start revision.";
              }
              const journeyFilled = isCompleted ? 3 : Math.max(0, revisionStatus.stage - 1);
              const buttonLabel = isCompleted ? "Completed" : "▶ Start Revision";
              const showConfetti = isCompleted && celebratedCourseId === course.id;

              return (
                <div
                  key={course.id}
                  onClick={() => navigate(`/course/${course.id}`)}
                  className={isRevisionDue ? "revision-card due" : isCompleted ? "revision-card complete" : "revision-card"}
                  style={{
                    background: "linear-gradient(145deg, #ffffff, #f8fbff)",
                    padding: "24px 24px 20px",
                    borderRadius: "20px",
                    cursor: "pointer",
                    transition: "transform 0.24s ease, box-shadow 0.24s ease",
                    border: isRevisionDue ? "2px solid #1F5F8B" : `1px solid ${accentBorder}`,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    position: "relative",
                    overflow: "hidden",
                    minHeight: "260px",
                    boxShadow: isCompleted ? "0 8px 25px rgba(11,57,84,0.08)" : isRevisionDue ? "0 10px 28px rgba(11,57,84,0.09)" : "0 8px 25px rgba(11,57,84,0.08)"
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = "translateY(-6px)";
                    e.currentTarget.style.boxShadow = "0 14px 32px rgba(11,57,84,0.12)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = "none";
                    e.currentTarget.style.boxShadow = isCompleted ? "0 8px 25px rgba(11,57,84,0.08)" : isRevisionDue ? "0 10px 28px rgba(11,57,84,0.09)" : "0 8px 25px rgba(11,57,84,0.08)";
                  }}
                >
                  {showConfetti && (
                    <div className="confetti-layer" aria-hidden="true">
                      <span>✦</span>
                      <span>✧</span>
                      <span>⬢</span>
                      <span>✺</span>
                    </div>
                  )}
                  {isRevisionDue && (
                    <div 
                      onMouseEnter={() => setActiveBellCourseId(course.id)}
                      onMouseLeave={() => setActiveBellCourseId(null)}
                      style={{
                        position: "absolute",
                        top: "15px",
                        left: "15px",
                        zIndex: 100
                      }}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveBellCourseId(activeBellCourseId === course.id ? null : course.id);
                        }}
                        style={{
                           background: "#0B3954",
                           color: "#ffffff",
                           border: "none",
                           borderRadius: "8px",
                           width: "32px",
                           height: "32px",
                           display: "flex",
                           alignItems: "center",
                           justifyContent: "center",
                           cursor: "pointer",
                           zIndex: 10,
                           boxShadow: "0 2px 8px rgba(11, 57, 84, 0.3)"
                        }}
                        title="Revision Due Reminder"
                      >
                        🔔
                      </button>
                      
                      {/* Bell Dropdown notification overlay */}
                      {activeBellCourseId === course.id && (
                        <div 
                          style={{
                            position: "absolute",
                            top: "38px",
                            left: "0",
                            background: "#ffffff",
                            border: "1px solid #C7DDF0",
                            borderRadius: "10px",
                            padding: "10px 14px",
                            boxShadow: "0 8px 24px rgba(11,57,84,0.15)",
                            whiteSpace: "nowrap",
                            fontSize: "12px",
                            color: "#0B3954",
                            fontWeight: "700",
                            zIndex: 1000,
                            display: "flex",
                            flexDirection: "column",
                            gap: "4px"
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <span style={{ color: "#ef4444" }}>●</span>
                            {revisionStatus.stage === 1 ? "1st day review pending" : revisionStatus.stage === 2 ? "3rd day review pending" : "7th day review pending"}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteCourse(course.id); }}
                    style={{ position: "absolute", top: "15px", right: "15px", background: "rgba(11, 57, 84, 0.08)", color: "#0B3954", border: "none", borderRadius: "8px", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", zIndex: 10 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18"></path>
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                    </svg>
                  </button>
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px", height: "100%", marginTop: "16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: 0, color: "#0B3954", fontSize: "22px", fontWeight: "700", textTransform: "capitalize", lineHeight: 1.2 }}>{course.concept}</h3>
<<<<<<< HEAD
                        {course.created_at && <div style={{ fontSize: "12px", color: "#94a3b8", fontWeight: 500, marginTop: 4 }}>{new Date(course.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</div>}
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                      </div>
                      <div style={{ padding: "6px 10px", borderRadius: "999px", background: "#DCEFFD", color: "#0B3954", fontSize: "11px", fontWeight: "800", border: "1px solid #C7DDF0", whiteSpace: "nowrap" }}>
                        {badgeText}
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <div style={{ fontSize: "14px", color: "#0B3954", fontWeight: "600", lineHeight: 1.45 }}>
                        {reminderText}
                      </div>
                    </div>
                    <div style={{ marginTop: "4px", paddingTop: "12px", borderTop: "1px solid #EAF4FC" }}>
                      <div style={{ fontSize: "13px", color: "#5F7285", fontWeight: "600", marginBottom: "12px" }}>{videos.length} {t.videosGenerated}</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                          <div style={{ fontSize: "12px", color: "#5F7285", fontWeight: "700", letterSpacing: "0.04em", textTransform: "uppercase" }}>Learning Journey</div>
                          <div style={{ position: "relative", width: "100%", marginTop: "6px", marginBottom: "6px" }}>
                            {/* Progress Line Background */}
                            <div style={{
                              position: "absolute",
                              top: "4px",
                              left: "12%",
                              right: "12%",
                              height: "2px",
                              background: "#DCEFFD",
                              zIndex: 1
                            }} />
                            {/* Active Progress Line */}
                            <div style={{
                              position: "absolute",
                              top: "4px",
                              left: "12%",
                              width: isCompleted || revisionStatus.stage >= 4 ? "76%" : revisionStatus.stage === 3 ? "38%" : "0%",
                              height: "2px",
                              background: "#1F5F8B",
                              zIndex: 2,
                              transition: "width 0.3s ease"
                            }} />

                            {/* Circles and Labels */}
                            <div style={{
                              display: "flex",
                              justifyContent: "space-between",
                              position: "relative",
                              zIndex: 3,
                              padding: "0 10%"
                            }}>
                              {[1, 2, 3].map((step) => {
                                const filled = isCompleted || revisionStatus.stage > step;
                                return (
                                  <div key={step} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                    <div style={{
                                      width: "8px",
                                      height: "8px",
                                      borderRadius: "50%",
                                      background: filled ? "#1F5F8B" : "#DCEFFD",
                                      boxShadow: filled ? "0 0 0 3px rgba(79,143,192,0.18)" : "none",
                                      marginBottom: "6px",
                                      transition: "background-color 0.3s ease"
                                    }} />
                                    <span style={{ fontSize: "11px", color: "#5F7285", fontWeight: "600" }}>
                                      {step === 1 ? "d1" : step === 2 ? "d3" : "d7"}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                        <button
                          disabled={!isRevisionDue && !isCompleted}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isCompleted) {
                              navigate(`/course/${course.id}`);
                              return;
                            }
                            const firstVideo = course.course_content?.[0];
                            if (!firstVideo) return;
                            navigate(`/revision/${course.id}/${firstVideo.id}`, {
                              state: {
                                courseId: course.id,
                                concept: course.concept,
                                revisionMode: true,
                                revisionStage: revisionStatus.stage
                              }
                            });
                          }}
                          style={{
                            marginTop: "12px",
                            width: "100%",
                            border: "none",
                            borderRadius: "12px",
                            padding: "12px 16px",
                            background: isCompleted 
                              ? "#0B3954" 
                              : isRevisionDue 
                                ? "linear-gradient(135deg, #0B3954, #1F5F8B)" 
                                : "#DCEFFD",
                            color: (!isRevisionDue && !isCompleted) ? "#5F7285" : "white",
                            fontWeight: "700",
                            fontSize: "13px",
                            cursor: (!isRevisionDue && !isCompleted) ? "not-allowed" : "pointer",
                            transition: "all 0.2s ease"
                          }}
                        >
                          {isCompleted ? "Completed" : buttonLabel}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        )}
      </div>

      {/* FLOATING ACTION BUTTONS */}
      <div style={{ position: "fixed", bottom: "40px", left: "50%", transform: "translateX(-50%)", zIndex: 50, display: "flex", gap: "16px", justifyContent: "center", alignItems: "center" }}>
        {/* GENERATE LESSON */}
        <button
          onClick={() => navigate("/ai-crafting")}
          className="glossy-button premium-btn"
          style={{
            padding: "16px 40px",
            background: "linear-gradient(135deg, #0B3954, #1a6a8a)",
            color: "white",
            border: "none",
            borderRadius: "50px",
            fontSize: "18px",
            fontWeight: "800",
            cursor: "pointer",
            boxShadow: "0 15px 35px rgba(11,57,84,0.4)",
            transition: "transform 0.2s",
            overflow: "hidden",
            position: "relative"
          }}
          onMouseEnter={e => e.target.style.transform = "scale(1.05)"}
          onMouseLeave={e => e.target.style.transform = "scale(1)"}
        >
          <span style={{ position: "relative", zIndex: 2 }}>{t.generateLesson.toUpperCase()}</span>
          <div className="gloss-shine"></div>
        </button>

      </div>


      <style>{`
        .revision-card.due {
          animation: revisionPulse 6s ease-in-out infinite;
          box-shadow: 0 8px 25px rgba(11, 57, 84, 0.08);
        }
        .revision-card.complete {
          box-shadow: 0 8px 25px rgba(11, 57, 84, 0.08);
        }
        .confetti-layer {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          z-index: 1;
        }
        .confetti-layer span {
          position: absolute;
          top: -10px;
          font-size: 14px;
          color: #4F8FC0;
          animation: confettiFall 1.8s ease-out forwards;
        }
        .confetti-layer span:nth-child(1) { left: 12%; animation-delay: 0.05s; }
        .confetti-layer span:nth-child(2) { left: 40%; animation-delay: 0.15s; color: #1F5F8B; }
        .confetti-layer span:nth-child(3) { left: 64%; animation-delay: 0.25s; color: #0B3954; }
        .confetti-layer span:nth-child(4) { left: 84%; animation-delay: 0.08s; color: #4F8FC0; }
        @keyframes revisionPulse {
          0%, 88% { transform: translateY(0px) rotate(0deg) scale(1); }
          90% { transform: translateY(-4px) rotate(-0.8deg) scale(1.01); }
          92% { transform: translateY(-2px) rotate(0.8deg) scale(1.008); }
          94% { transform: translateY(-3px) rotate(-0.4deg) scale(1.004); }
          96%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
        }
        @keyframes confettiFall {
          0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translate3d(0, 120px, 0) rotate(180deg); opacity: 0; }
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
      `}</style>

    </div>
  );
};

export default Dashboard;