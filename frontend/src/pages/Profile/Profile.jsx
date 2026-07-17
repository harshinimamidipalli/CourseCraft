import React, { useState, useEffect } from "react";
import "./Profile.css";
import Navbar from "../../components/Common/Navbar";
import { useNavigate } from "react-router-dom";
import { auth } from "../../config/firebase";
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";
import axios from "axios";

const Profile = () => {
  const navigate = useNavigate();
  const { language } = useTheme();
  const t = translations[language];

  const [userData, setUserData] = useState(null);
  const [saved, setSaved] = useState(false);
  const [languages, setLanguages] = useState([]);
  const [videoTypes, setVideoTypes] = useState([]);

  const toggleSelection = (value, state, setState) => {
    if (state.includes(value)) {
      setState(state.filter(item => item !== value));
    } else {
      setState([...state, value]);
    }
  };

  const handleSavePreferences = () => {
    if (!auth.currentUser) return;
    axios.post("http://localhost:5001/api/users/update-preferences", {
      uid: auth.currentUser.uid,
      languages,
      videoTypes
    })
    .then(() => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    })
    .catch((err) => {
      console.error("Error saving preferences:", err);
    });
  };

  const [stats, setStats] = useState({ completed: 0, inProgress: 0, hours: 0 });

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        axios.get(`http://localhost:5001/api/users/get-user/${user.uid}`)
          .then((res) => {
            const data = res.data;
            setUserData(data);
            
            if (data.language) {
              try {
                const parsed = JSON.parse(data.language);
                setLanguages(Array.isArray(parsed) ? parsed : [data.language]);
              } catch (e) {
                setLanguages(data.language.split(",").map(s => s.trim()));
              }
            }
            if (data.video_type) {
              try {
                const parsed = JSON.parse(data.video_type);
                setVideoTypes(Array.isArray(parsed) ? parsed : [data.video_type]);
              } catch (e) {
                setVideoTypes(data.video_type.split(",").map(s => s.trim()));
              }
            }
          })
          .catch((err) => console.error("Error fetching user data:", err));

        axios.get(`http://localhost:5001/api/users/get-courses/${user.uid}`)
          .then((res) => {
            const courses = res.data;
            let completed = 0;
            let inProgress = 0;
            let totalSec = 0;

            courses.forEach(c => {
              const videos = c.course_content || [];
              const isCompleted = videos.length > 0 && videos.every(v => v.notes && v.quiz);

              if (isCompleted) {
                completed++;
              } else {
                inProgress++;
              }

              videos.forEach(v => {
                const dur = v.duration_sec || 600;
                totalSec += dur;
              });
            });

            setStats({ completed, inProgress, hours: Math.round(totalSec / 3600) });
          })
          .catch((err) => console.error("Error fetching courses:", err));
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="profile-wrapper" style={{ background: "var(--bg-color)", color: "var(--text-color)", minHeight: "100vh", transition: "all 0.3s" }}>

      <Navbar />

      {/* HEADER */}
      <div className="profile-header">
        <h1 style={{color: "var(--text-color)"}}>{t.profile}</h1>
        <p style={{color: "var(--secondary-text)"}}>Manage your account and preferences</p>
      </div>

      {/* MAIN */}
      <div className="profile-grid">
        <div className="profile-card glass" style={{ background: "var(--card-bg)", border: "1px solid var(--border-color)" }}>
          <div className="avatar large" style={{ background: "#0B3954", color: "white" }}>
            {userData ? userData.first_name?.[0]?.toUpperCase() : "U"}
          </div>
          <h2 style={{color: "var(--text-color)"}}>{userData ? `${userData.first_name} ${userData.last_name}` : "Loading..."}</h2>
          <p className="email" style={{color: "var(--secondary-text)"}}>{userData?.email}</p>
          <button className="edit-btn" onClick={() => navigate("/edit-profile")} style={{ background: "#0B3954", color: "white" }}>Edit Profile</button>
        </div>

        <div className="details-section">
          {/* PERSONAL INFO */}
          <div className="details-card glass" style={{ background: "var(--card-bg)", border: "1px solid var(--border-color)" }}>
            <h3 style={{color: "var(--text-color)"}}>Personal Information</h3>
            <div className="info-row" style={{ borderBottom: "1px solid var(--border-color)" }}>
              <span style={{color: "var(--secondary-text)"}}>Name</span>
              <span style={{color: "var(--text-color)"}}>{userData ? `${userData.first_name} ${userData.last_name}` : ""}</span>
            </div>
            <div className="info-row" style={{ borderBottom: "1px solid var(--border-color)" }}>
              <span style={{color: "var(--secondary-text)"}}>Email</span>
              <span style={{color: "var(--text-color)"}}>{userData?.email}</span>
            </div>
            <div className="info-row">
              <span style={{color: "var(--secondary-text)"}}>Education Level</span>
              <span style={{color: "var(--text-color)"}}>{userData?.education_level || "Not specified"}</span>
            </div>
          </div>

          {/* LEARNING STATS */}
          <div className="details-card glass" style={{ background: "var(--card-bg)", border: "1px solid var(--border-color)" }}>
            <h3 style={{color: "var(--text-color)"}}>{t.learningStats}</h3>
            <div className="info-row" style={{ borderBottom: "1px solid var(--border-color)" }}>
              <span style={{color: "var(--secondary-text)"}}>{t.coursesCompleted}</span>
              <span style={{color: "var(--text-color)", fontWeight: "700"}}>{stats.completed}</span>
            </div>
            <div className="info-row" style={{ borderBottom: "1px solid var(--border-color)" }}>
              <span style={{color: "var(--secondary-text)"}}>{t.inProgress}</span>
              <span style={{color: "var(--text-color)", fontWeight: "700"}}>{stats.inProgress}</span>
            </div>
            <div className="info-row">
              <span style={{color: "var(--secondary-text)"}}>{t.totalHours}</span>
              <span style={{color: "var(--text-color)", fontWeight: "700"}}>{stats.hours} hrs</span>
            </div>
          </div>

          {/* PREFERENCES */}
          <div className="details-card glass" style={{ background: "var(--card-bg)", border: "1px solid var(--border-color)" }}>
            <h3 style={{color: "var(--text-color)"}}>{t.preferences}</h3>
            <div className="pref-section">
              <p style={{color: "var(--text-color)"}}>{t.language}</p>
              <div className="options">
                {["English", "Hindi"].map((lang) => (
                  <div key={lang} className={`option ${languages.includes(lang) ? "active" : ""}`} onClick={() => toggleSelection(lang, languages, setLanguages)} style={{ color: "var(--text-color)", border: "1px solid var(--border-color)", background: languages.includes(lang) ? "rgba(11,57,84,0.1)" : "none" }}>
                    {lang}
                  </div>
                ))}
              </div>
            </div>
            <div className="pref-section">
              <p style={{color: "var(--text-color)"}}>{t.videoType}</p>
              <div className="options">
                {["Whiteboard", "Animated", "Digital Screen"].map((type) => (
                  <div key={type} className={`option ${videoTypes.includes(type) ? "active" : ""}`} onClick={() => toggleSelection(type, videoTypes, setVideoTypes)} style={{ color: "var(--text-color)", border: "1px solid var(--border-color)", background: videoTypes.includes(type) ? "rgba(11,57,84,0.1)" : "none" }}>
                    {type}
                  </div>
                ))}
              </div>
            </div>
            <div className="save-section">
              <button className="save-btn" onClick={handleSavePreferences} style={{ background: "#0B3954", color: "white" }}>{t.saveChanges}</button>
              {saved && <p className="save-msg" style={{color: "#10b981", fontWeight: "600"}}>Preferences saved</p>}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Profile;