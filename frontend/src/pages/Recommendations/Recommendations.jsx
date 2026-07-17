import React, { useState, useEffect } from "react";
import "./Recommendations.css";
import Navbar from "../../components/Common/Navbar";
import { useNavigate } from "react-router-dom";
import { auth } from "../../config/firebase";
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";
import axios from "axios";

const TOPICS_BY_EDU = {
  "High School":    ["Algebra Basics", "Biology Introduction", "Essay Writing", "Physics Motion"],
  "Undergraduate":  ["Data Structures", "Microeconomics", "Calculus", "Operating Systems"],
  "Postgraduate":   ["Machine Learning Theory", "Advanced Algorithms", "Research Methods", "Quantum Computing"],
  "Professional":   ["System Design", "Leadership in Tech", "Financial Modeling", "Advanced AI"],
};

const Recommendations = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courseCount, setCourseCount] = useState(0);

  const { language } = useTheme();
  const t = translations[language];

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (user) {
        fetchData(user.uid);
      } else {
        navigate("/welcome");
      }
    });
    return () => unsub();
  }, []);

  async function fetchData(uid) {
    try {
      setLoading(true);
      
      // 1. Fetch profile and course history instantly
      const [profileRes, coursesRes] = await Promise.all([
        axios.get(`http://localhost:5001/api/users/get-user/${uid}`),
        axios.get(`http://localhost:5001/api/users/watched-topics/${uid}`),
      ]);

      const profile = profileRes.data;
      const courses = coursesRes.data || [];

      setUserData(profile);
      setCourseCount(courses.length);

      // 2. Fetch AI recommendations (takes 2-4 seconds)
      const recsRes = await axios.get(`http://localhost:5001/api/users/personalized-recommendations/${uid}`);
      const aiRecs = recsRes.data;

      if (aiRecs && aiRecs.length > 0) {
        setCards(aiRecs.map((rec, i) => {
           let reason = rec.reason;
           if (language === 'hindi' && reason.includes("Because you watched")) {
             reason = reason.replace("Because you watched", t.becauseYouWatched);
           }
           return {
            title: rec.title,
            reason: reason,
            duration: `${3 + i} ${language === 'hindi' ? 'सप्ताह' : 'weeks'}`,
            label: courses.length === 0 ? "TRENDING" : "RECOMMENDED"
          };
        }));
      } else {
        const edu = profile.education_level || "Undergraduate";
        const topics = TOPICS_BY_EDU[edu] || TOPICS_BY_EDU["Undergraduate"];
        setCards(topics.map((topic, i) => ({
          title: topic,
          reason: t.matchesYourLevel,
          duration: `4 ${language === 'hindi' ? 'सप्ताह' : 'weeks'}`,
          label: "SUGGESTED"
        })));
      }
    } catch (e) {
      console.error("Fetch error:", e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-color)", fontFamily: "'Inter', sans-serif", transition: "all 0.3s" }}>
      
      {/* UNIFORM NAVBAR (Same as Dashboard) */}
      <Navbar activePage="recommendations" />

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 24px" }}>
        <div style={{ marginBottom: "40px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "800", color: "var(--text-color)", marginBottom: "8px" }}>{t.recommendedForYou}</h1>
          <p style={{ color: "var(--secondary-text)" }}>
            {courseCount === 0 ? t.recommendationTrendOnly : t.recommendationHistoryAndTrend}
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "100px", display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" }}>
            <div className="bulb-loader big"></div>
            <div style={{ fontSize: "18px", fontWeight: "600", color: "var(--secondary-text)", letterSpacing: "1px" }}>{t.analyzingHistory.toUpperCase()}</div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "24px" }}>
            {cards.map((card, i) => (
              <div key={i} style={{ background: "var(--card-bg)", padding: "32px", borderRadius: "24px", border: "1px solid var(--border-color)", transition: "transform 0.2s", cursor: "pointer" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-5px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
                <div style={{ background: "rgba(11,57,84,0.05)", padding: "6px 12px", borderRadius: "6px", display: "inline-block", fontSize: "10px", fontWeight: "800", color: "#0B3954", marginBottom: "16px", letterSpacing: "1px" }}>{card.label}</div>
                <h3 style={{ color: "var(--text-color)", fontSize: "18px", fontWeight: "700", marginBottom: "12px" }}>{card.title}</h3>
                <p style={{ color: "var(--secondary-text)", fontSize: "14px", marginBottom: "24px" }}>{card.reason}</p>
                <button 
                  onClick={() => navigate(`/ai-crafting?topic=${encodeURIComponent(card.title)}`)}
                  className="glossy-button premium-btn"
                  style={{ 
                    width: "100%", 
                    padding: "14px", 
                    background: "linear-gradient(135deg, #0B3954, #1a6a8a)", 
                    color: "white", 
                    border: "none", 
                    borderRadius: "12px", 
                    fontWeight: "700", 
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden"
                  }}>
                  <span style={{ position: "relative", zIndex: 2 }}>{t.startCourse.toUpperCase()}</span>
                  <div className="gloss-shine"></div>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>


      <style>{`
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
      `}</style>
    </div>
  );
};

export default Recommendations;