import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import html2pdf from "html2pdf.js";
import logo from "../../assets/final.png";
<<<<<<< HEAD
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

export default function NotesPage() {
  const { contentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
<<<<<<< HEAD
  const { language } = useTheme();
  const t = translations[language];
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  const { concept, videoId } = location.state || { concept: "Topic", videoId: null };

  const [notes, setNotes] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const res = await axios.post("http://localhost:5001/api/youtube/notes", {
          contentId,
          concept,
          videoId
        });
        setNotes(res.data.notes);
      } catch (err) {
        console.error("Failed to fetch notes:", err);
      } finally {
        setLoading(false);
      }
    };
    if (videoId || contentId) {
      fetchNotes();
    } else {
      setLoading(false);
<<<<<<< HEAD
      setNotes(`# Error\n${t.errorMissingVideo}`);
=======
      setNotes("# Error\nMissing video ID.");
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
    }
  }, [contentId, concept, videoId]);

  const handleDownloadPDF = () => {
    const element = document.getElementById("notes-pdf-container");
    if (!element) return;

    // Create a wrapper to add a title and some styling specifically for the PDF
    const pdfContent = document.createElement("div");
    pdfContent.style.padding = "40px";
    pdfContent.style.fontFamily = "'Inter', sans-serif";
    pdfContent.style.color = "#333";
    
    // Add branding
    const header = document.createElement("div");
    header.innerHTML = `
<<<<<<< HEAD
      <h1 style="color: #0B3954; font-size: 28px; font-weight: 900; margin-bottom: 5px;">CourseCraft AI ${t.notes}</h1>
      <h2 style="color: #666; font-size: 18px; margin-bottom: 30px; font-weight: 600;">${t.topic} ${concept}</h2>
=======
      <h1 style="color: #0B3954; font-size: 28px; font-weight: 900; margin-bottom: 5px;">CourseCraft AI Notes</h1>
      <h2 style="color: #666; font-size: 18px; margin-bottom: 30px; font-weight: 600;">Topic: ${concept}</h2>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      <hr style="border: 1px solid #eee; margin-bottom: 30px;"/>
    `;
    pdfContent.appendChild(header);

    // Clone the markdown content
    const clone = element.cloneNode(true);
    pdfContent.appendChild(clone);

    const opt = {
      margin:       15,
      filename:     `CourseCraft_Notes_${concept.replace(/[^a-z0-9]/gi, '_').substring(0, 30)}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(pdfContent).save();
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-color)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div className="bulb-loader"></div>
<<<<<<< HEAD
        <h2 style={{ marginTop: "24px", fontWeight: "800", color: "var(--text-color)" }}>{t.craftingNotes2}</h2>
=======
        <h2 style={{ marginTop: "24px", fontWeight: "800", color: "var(--text-color)" }}>CRAFTING YOUR NOTES...</h2>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-color)", color: "var(--text-color)", fontFamily: "'Inter', sans-serif" }}>
      {/* HEADER */}
      <div style={{ padding: "30px 60px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 50, background: "rgba(255, 255, 255, 0.8)", backdropFilter: "blur(10px)", borderBottom: "1px solid var(--border-color)" }}>
        <img src={logo} alt="logo" style={{ height: "40px", cursor: "pointer" }} onClick={() => navigate("/dashboard")} />
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
<<<<<<< HEAD
          <div style={{ fontSize: "14px", fontWeight: "800", color: "var(--secondary-text)" }}>{t.notesFor}</div>
=======
          <div style={{ fontSize: "14px", fontWeight: "800", color: "var(--secondary-text)" }}>NOTES FOR</div>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
          <div style={{ padding: "8px 16px", background: "var(--card-bg)", borderRadius: "12px", border: "1px solid var(--border-color)", fontWeight: "900" }}>
            {concept}
          </div>
        </div>
      </div>

      {/* NOTES CONTENT */}
      <div style={{ maxWidth: "800px", margin: "40px auto", padding: "0 20px" }}>
        <AnimatePresence mode="wait">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div style={{ background: "var(--card-bg)", padding: "40px", borderRadius: "24px", boxShadow: "0 20px 60px rgba(0,0,0,0.08)", border: "1px solid var(--border-color)", lineHeight: "1.7" }}>
              {notes ? (
                <div id="notes-pdf-container" className="markdown-content">
                  <ReactMarkdown>{notes}</ReactMarkdown>
                </div>
              ) : (
<<<<<<< HEAD
                <p>{t.noNotesGenerated}</p>
=======
                <p>No notes could be generated.</p>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginTop: "40px", marginBottom: "40px" }}>
              <button 
                onClick={handleDownloadPDF}
                className="premium-btn"
                style={{ padding: "16px 32px", background: "linear-gradient(135deg, #10B981, #059669)", color: "white", border: "none", borderRadius: "16px", fontWeight: "900", cursor: "pointer", fontSize: "15px", display: "flex", alignItems: "center", gap: "8px" }}
              >
<<<<<<< HEAD
                <span>📄</span> {t.downloadPdf2}
=======
                <span>📄</span> DOWNLOAD PDF
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
              </button>
              
              <button 
                onClick={() => navigate("/dashboard")}
                className="premium-btn"
                style={{ padding: "16px 32px", background: "#0B3954", color: "white", border: "none", borderRadius: "16px", fontWeight: "900", cursor: "pointer", fontSize: "15px" }}
              >
<<<<<<< HEAD
                {t.backToDashboard2}
=======
                BACK TO DASHBOARD
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <style>{`
        .premium-btn {
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .premium-btn:hover {
          transform: scale(1.05) translateY(-2px);
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
        }
        .premium-btn:active {
          transform: scale(0.98);
        }
        .markdown-content h1 {
          font-size: 32px;
          font-weight: 900;
          margin-bottom: 24px;
          color: #0B3954;
        }
        .markdown-content h2 {
          font-size: 24px;
          font-weight: 800;
          margin-top: 32px;
          margin-bottom: 16px;
          border-bottom: 2px solid var(--border-color);
          padding-bottom: 8px;
        }
        .markdown-content h3 {
          font-size: 20px;
          font-weight: 700;
          margin-top: 24px;
          margin-bottom: 12px;
        }
        .markdown-content p {
          margin-bottom: 16px;
          font-size: 16px;
        }
        .markdown-content ul, .markdown-content ol {
          margin-bottom: 20px;
          padding-left: 24px;
        }
        .markdown-content li {
          margin-bottom: 8px;
          font-size: 16px;
        }
        .markdown-content strong {
          color: #1a6a8a;
          font-weight: 700;
        }
        .markdown-content code {
          background: rgba(0,0,0,0.05);
          padding: 2px 6px;
          border-radius: 4px;
          font-family: monospace;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
}
