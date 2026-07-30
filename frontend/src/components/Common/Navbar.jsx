import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { auth } from "../../config/firebase";
import { useTheme } from "../../context/ThemeContext";
<<<<<<< HEAD
import { translations, SUPPORTED_LANGUAGES } from "../../utils/translations";
=======
import { translations } from "../../utils/translations";
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
import axios from "axios";
import Logo from "./Logo";

const Navbar = ({ activePage = "" }) => {
  const [open, setOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
<<<<<<< HEAD
  const { language, setLanguage } = useTheme();
=======
  const { language } = useTheme();
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  const t = translations[language];

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        axios.get(`http://localhost:5001/api/users/get-user/${user.uid}`)
          .then((res) => setUserData(res.data))
          .catch((err) => console.error("Navbar user fetch error:", err));
      }
    });
    return () => unsubscribe();
  }, []);

  const navLinks = [
    { label: t.dashboard, path: "/dashboard", id: "dashboard" },
    { label: t.recommendations, path: "/recommendations", id: "recommendations" },
    { label: t.myPlan, path: "/plan", id: "plan" },
  ];

  return (
    <>
      <div style={{ 
        background: "var(--nav-bg)", 
        backdropFilter: "blur(12px)", 
        borderBottom: "1px solid var(--border-color)", 
        padding: "0 40px", 
        height: "68px", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "space-between", 
        position: "sticky", 
        top: 0, 
        zIndex: 1000,
        transition: "all 0.3s"
      }}>
        <Logo />

        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path || activePage === link.id;
            return (
              <button 
                key={link.path} 
                onClick={() => navigate(link.path)}
                style={{ 
                  background: isActive ? "var(--bg-color)" : "none", 
                  border: isActive ? "1px solid var(--border-color)" : "1px solid transparent", 
                  cursor: "pointer", 
                  padding: "8px 16px", 
                  borderRadius: "10px", 
                  fontSize: "13px", 
                  fontWeight: isActive ? "800" : "600", 
                  color: "var(--text-color)",
                  transition: "all 0.2s"
                }}
              >
                {link.label}
              </button>
            );
          })}

<<<<<<< HEAD
          {/* LANGUAGE SELECTOR */}
          <div style={{ position: "relative" }}>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              style={{
                padding: "8px 28px 8px 12px",
                borderRadius: "10px",
                border: "1px solid var(--border-color)",
                background: "var(--bg-color)",
                color: "var(--text-color)",
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
                outline: "none",
                appearance: "none",
                WebkitAppearance: "none",
                backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23647 48b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E\")",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 8px center",
                backgroundSize: "12px",
                transition: "all 0.2s"
              }}
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>{lang.native}</option>
              ))}
            </select>
          </div>

=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
          <div style={{ position: "relative", marginLeft: "12px" }}>
            <div 
              onClick={() => setOpen(!open)} 
              style={{ 
                width: "38px", 
                height: "38px", 
                borderRadius: "50%", 
                background: "linear-gradient(135deg, #0B3954, #1a6a8a)", 
                color: "white", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center", 
                fontWeight: "800", 
                cursor: "pointer", 
                fontSize: "14px",
                boxShadow: "0 4px 12px rgba(11,57,84,0.2)"
              }}
            >
              {userData ? userData.first_name?.[0]?.toUpperCase() : "U"}
            </div>
            
            {open && (
              <div style={{ 
                position: "absolute", 
                right: 0, 
                top: "48px", 
                background: "var(--card-bg)", 
                borderRadius: "16px", 
                boxShadow: "0 15px 40px rgba(0,0,0,0.15)", 
                padding: "8px", 
                minWidth: "160px", 
                zIndex: 2000, 
                border: "1px solid var(--border-color)",
                animation: "slideDown 0.2s ease-out"
              }}>
                <p onClick={() => { navigate("/profile"); setOpen(false); }} style={{ margin: 0, padding: "12px 16px", borderRadius: "10px", cursor: "pointer", fontSize: "14px", color: "var(--text-color)", fontWeight: "600" }}>{t.profile}</p>
                <p onClick={() => { navigate("/settings"); setOpen(false); }} style={{ margin: 0, padding: "12px 16px", borderRadius: "10px", cursor: "pointer", fontSize: "14px", color: "var(--text-color)", fontWeight: "600" }}>{t.settings}</p>
                <div style={{ height: "1px", background: "var(--border-color)", margin: "4px 0" }} />
                <p onClick={() => setShowLogoutModal(true)} style={{ margin: 0, padding: "12px 16px", borderRadius: "10px", cursor: "pointer", fontSize: "14px", color: "#ef4444", fontWeight: "800" }}>{t.logout}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* LOGOUT MODAL */}
      {showLogoutModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10000 }}>
          <div style={{ background: "var(--card-bg)", borderRadius: "24px", padding: "32px", width: "340px", textAlign: "center", border: "1px solid var(--border-color)", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <h3 style={{ color: "var(--text-color)", marginBottom: "8px", fontSize: "20px", fontWeight: "900" }}>{t.logout}</h3>
            <p style={{ color: "var(--secondary-text)", marginBottom: "24px", fontSize: "15px", fontWeight: "500" }}>Are you sure you want to sign out?</p>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => setShowLogoutModal(false)} style={{ flex: 1, padding: "14px", border: "1.5px solid var(--border-color)", borderRadius: "14px", cursor: "pointer", fontWeight: "700", color: "var(--text-color)", background: "none" }}>Cancel</button>
              <button onClick={() => { auth.signOut(); navigate("/welcome", { replace: true }); }} style={{ flex: 1, padding: "14px", background: "#0B3954", color: "white", border: "none", borderRadius: "14px", cursor: "pointer", fontWeight: "700" }}>Logout</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
