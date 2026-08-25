import React, { useState, useEffect } from "react";
import "./Rewards.css";
import Navbar from "../../components/Common/Navbar";
import { useNavigate } from "react-router-dom";
import { auth } from "../../config/firebase";
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";
import axios from "axios";

const Rewards = () => {
  const navigate = useNavigate();
  const { language } = useTheme();
  const t = translations[language];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState({
    points: 0,
    rank: 0,
    totalUsers: 0,
    leaderboard: [],
    skills: []
  });

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (user) {
        fetchRewardsData(user.uid);
      } else {
        navigate("/welcome");
      }
    });
    return () => unsub();
  }, []);

  const fetchRewardsData = async (uid) => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`http://localhost:5001/api/users/rewards/${uid}`);
      setData(res.data);
    } catch (err) {
      console.error("Error fetching rewards:", err);
      setError("Unable to load rewards data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="rewards-page-container">
      <Navbar activePage="rewards" />

      <div className="rewards-content">
        <div className="rewards-header">
          <h1>{t.rewards || "Rewards Hub"}</h1>
          <p>{t.howPointsWork || "Each fully mastered course is worth 100 points. Keep learning to rise to the top!"}</p>
        </div>

        {loading ? (
          <div className="rewards-loading">
            <div className="shimmer-card points-shimmer"></div>
            <div className="shimmer-card leaderboard-shimmer"></div>
            <div className="shimmer-card skills-shimmer"></div>
          </div>
        ) : error ? (
          <div className="rewards-error-card">
            <p>{error}</p>
            <button onClick={() => auth.currentUser && fetchRewardsData(auth.currentUser.uid)}>
              Retry
            </button>
          </div>
        ) : (
          <div className="rewards-layout">
            <div className="rewards-left-column">
              {/* POINTS CARD */}
              <div className="reward-card points-card">
                <div className="card-header" style={{ width: "100%", display: "flex", alignItems: "center" }}>
                  <h2 style={{ display: "flex", alignItems: "center" }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "8px", color: "#0B3954" }}>
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                    {t.myPoints || "My Points"}
                  </h2>
                </div>
                <div className="points-display">
                  <span className="points-number">{data.points}</span>
                  <span className="points-suffix">PTS</span>
                </div>
                <p className="points-desc">
                  {t.pointsLabel || "Points earned from mastering courses"}
                </p>
                <div className="mastery-summary">
                  <div className="summary-stat">
                    <span className="stat-value">{data.points / 100}</span>
                    <span className="stat-label">{t.coursesMastered || "Courses Mastered"}</span>
                  </div>
                </div>
              </div>

              {/* SKILLS CARD */}
              <div className="reward-card skills-card">
                <div className="card-header" style={{ width: "100%", display: "flex", alignItems: "center" }}>
                  <h2 style={{ display: "flex", alignItems: "center" }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "8px", color: "#0B3954" }}>
                      <path d="M12 14.5c.828 0 1.5-.672 1.5-1.5s-.672-1.5-1.5-1.5-1.5.672-1.5 1.5.672 1.5 1.5 1.5z"/>
                      <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                      <path d="M2 17l10 5 10-5"/>
                      <path d="M2 12l10 5 10-5"/>
                    </svg>
                    {t.boomingSkills || "Mastered Skills"}
                  </h2>
                </div>

                <div className="skills-content-area">
                  {data.skills && data.skills.length > 0 ? (
                    data.skills.map((item, idx) => (
                      <div className="concept-skills-group" key={idx}>
                        <h3>{item.concept}</h3>
                        <div className="skills-tags-container">
                          {item.skills.map((skill, sIdx) => (
                            <span className="skill-tag" key={sIdx}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-skills-state">
                      <div className="no-skills-icon">🎯</div>
                      <p>
                        {t.noMasteredSkills || "No courses mastered yet. Complete all revisions to unlock skills!"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="rewards-right-column">
              {/* LEADERBOARD CARD */}
              <div className="reward-card leaderboard-card">
                <div className="card-header">
                  <h2 style={{ display: "flex", alignItems: "center" }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "8px", color: "#0B3954" }}>
                      <line x1="18" y1="20" x2="18" y2="10"/>
                      <line x1="12" y1="20" x2="12" y2="4"/>
                      <line x1="6" y1="20" x2="6" y2="14"/>
                    </svg>
                    {t.globalRanking || "Leaderboard & Rank"}
                  </h2>
                  <span className="user-rank-badge">
                    My Rank: {data.rank} of {data.totalUsers}
                  </span>
                </div>
                
                <div className="leaderboard-container">
                  {/* Header Row */}
                  <div className="leaderboard-header-row">
                    <div className="col-rank">{t.rankTitle || "Rank"}</div>
                    <div className="col-name">{t.nameTitle || "Name"}</div>
                    <div className="col-points" style={{ textAlign: "right" }}>{t.pointsTitle || "Points"}</div>
                  </div>

                  {/* List Rows */}
                  <div className="leaderboard-list">
                    {data.leaderboard.map((entry, idx) => {
                      const isCurrentUser = entry.firebase_uid === auth.currentUser?.uid;
                      return (
                        <div 
                          key={entry.firebase_uid || idx} 
                          className={`leaderboard-row ${isCurrentUser ? "current-user-row" : ""}`}
                        >
                          <div className="col-rank">
                            <div className={`rank-badge rank-${entry.rank <= 3 ? entry.rank : "default"}`}>
                              {entry.rank}
                            </div>
                          </div>
                          <div className="col-name">
                            <div className="avatar-initial">
                              {entry.name[0]?.toUpperCase() || "U"}
                            </div>
                            <span className="user-name">
                              {entry.name} {isCurrentUser && <span className="you-pill">YOU</span>}
                            </span>
                          </div>
                          <div className="col-points" style={{ textAlign: "right" }}>
                            {entry.points} pts
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Rewards;
