import React, { useState } from "react";
import "./Settings.css";
import Navbar from "../../components/Common/Navbar";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";

const Settings = () => {
  const navigate = useNavigate();
  const { theme, setTheme, language, setLanguage } = useTheme();
  const t = translations[language];

  const [emailNotif, setEmailNotif] = useState(true);
  const [reminders, setReminders] = useState(true);

  return (
    <div className="settings-wrapper">
      {/* NAVBAR */}
      <Navbar />

      {/* HEADER */}
      <div className="settings-header">
        <h1>{t.settings}</h1>
        <p>Customize your experience</p>
      </div>

      {/* GRID */}
      <div className="settings-grid">
        {/* APPEARANCE */}
        <div className="settings-card">
          <h3>{t.appearance}</h3>
          <div className="options">
            {["light", "dark", "system"].map((mode) => (
              <div
                key={mode}
                className={`option ${theme === mode ? "active" : ""}`}
                onClick={() => setTheme(mode)}
              >
                {t[mode]}
              </div>
            ))}
          </div>
        </div>

        {/* LANGUAGE */}
        <div className="settings-card">
          <h3>{t.appLanguage}</h3>
          <div className="options">
            {["english", "hindi"].map((lang) => (
              <div
                key={lang}
                className={`option ${language === lang ? "active" : ""}`}
                onClick={() => setLanguage(lang)}
              >
                {lang === "english" ? "English" : "हिन्दी"}
              </div>
            ))}
          </div>
        </div>

        {/* NOTIFICATIONS */}
        <div className="settings-card">
          <h3>Notifications</h3>
          <div className="toggle-row">
            <span>Email Notifications</span>
            <input type="checkbox" checked={emailNotif} onChange={() => setEmailNotif(!emailNotif)} />
          </div>
          <div className="toggle-row">
            <span>Reminders</span>
            <input type="checkbox" checked={reminders} onChange={() => setReminders(!reminders)} />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;