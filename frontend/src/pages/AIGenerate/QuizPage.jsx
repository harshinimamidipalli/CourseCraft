import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "../../components/Common/Logo";
import Navbar from "../../components/Common/Navbar";
<<<<<<< HEAD
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

export default function QuizPage() {
  const { contentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
<<<<<<< HEAD
  const { language } = useTheme();
  const t = translations[language];
=======
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  const { concept, duration_sec, courseId, revisionMode, revisionStage } = location.state || { concept: "Topic", duration_sec: 0, courseId: null, revisionMode: false, revisionStage: 1 };

  const [quiz, setQuiz] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await axios.post("http://localhost:5001/api/quiz/generate", {
          contentId,
          concept,
          duration_sec
        });
        setQuiz(res.data.quiz || []);
      } catch (err) {
        console.error("Failed to fetch quiz:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [contentId, concept, duration_sec]);

  const handleOptionClick = (index) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    if (index === quiz[currentQuestionIndex].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    try {
      await axios.post("http://localhost:5001/api/quiz/save-results", {
        contentId,
        score,
        total: quiz.length,
<<<<<<< HEAD
        feedback: t.greatJob
=======
        feedback: "Great job!"
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      });

      if (revisionMode && courseId) {
        await axios.post(`http://localhost:5001/api/users/course/${courseId}/revision/complete`, {
          stage: revisionStage || 1
        });
      }

      setShowSummary(true);
    } catch (err) {
      console.error("Failed to save quiz results:", err);
      setShowSummary(true); // Still show summary even if save fails for UI flow
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-color)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div className="bulb-loader"></div>
<<<<<<< HEAD
        <h2 style={{ marginTop: "24px", fontWeight: "800", color: "var(--text-color)" }}>{t.craftingQuiz}</h2>
=======
        <h2 style={{ marginTop: "24px", fontWeight: "800", color: "var(--text-color)" }}>CRAFTING YOUR QUIZ...</h2>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      </div>
    );
  }

  if (showSummary) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-color)", color: "var(--text-color)", fontFamily: "'Inter', sans-serif" }}>
        <Navbar />
        <div style={{ height: "calc(100vh - 68px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px" }}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ background: "var(--card-bg)", padding: "60px", borderRadius: "40px", boxShadow: "0 40px 100px rgba(0,0,0,0.1)", textAlign: "center", maxWidth: "600px", width: "100%", border: "1px solid var(--border-color)" }}
          >
            <div style={{ fontSize: "60px", marginBottom: "20px" }}>🎓</div>
<<<<<<< HEAD
            <h1 style={{ fontSize: "32px", fontWeight: "900", marginBottom: "10px" }}>{revisionMode ? t.revisionComplete : t.quizComplete}</h1>
            <p style={{ fontSize: "18px", color: "var(--secondary-text)", marginBottom: "40px" }}>{revisionMode ? `${t.youScored} ${score} ${t.outOf} ${quiz.length}.` : `${t.youScored} ${score} ${t.outOf} ${quiz.length}`}</p>
=======
            <h1 style={{ fontSize: "32px", fontWeight: "900", marginBottom: "10px" }}>{revisionMode ? "Revision Complete!" : "Quiz Complete!"}</h1>
            <p style={{ fontSize: "18px", color: "var(--secondary-text)", marginBottom: "40px" }}>{revisionMode ? `You completed your ${revisionStage === 3 ? "final" : revisionStage === 2 ? "Day 3" : "Day 1"} revision. You scored ${score} out of ${quiz.length}.` : `You scored ${score} out of ${quiz.length}`}</p>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            
            <div style={{ height: "12px", background: "rgba(0,0,0,0.05)", borderRadius: "6px", overflow: "hidden", marginBottom: "40px" }}>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(score / quiz.length) * 100}%` }}
                style={{ height: "100%", background: "linear-gradient(90deg, #7C3AED, #A855F7)" }}
              />
            </div>

            <button 
              onClick={() => courseId ? navigate(`/course/${courseId}`) : navigate("/dashboard")}
              className="premium-btn"
              style={{ padding: "18px 40px", background: "#0B3954", color: "white", border: "none", borderRadius: "18px", fontWeight: "900", cursor: "pointer", fontSize: "16px" }}
            >
<<<<<<< HEAD
              {courseId ? t.returnToCourse : t.returnToDashboard}
=======
              {courseId ? "RETURN TO COURSE" : "RETURN TO DASHBOARD"}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz[currentQuestionIndex];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-color)", color: "var(--text-color)", fontFamily: "'Inter', sans-serif" }}>
      {/* HEADER */}
      <div style={{ padding: "30px 60px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Logo />
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
<<<<<<< HEAD
          <div style={{ fontSize: "14px", fontWeight: "800", color: "var(--secondary-text)" }}>{t.question}</div>
=======
          <div style={{ fontSize: "14px", fontWeight: "800", color: "var(--secondary-text)" }}>QUESTION</div>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
          <div style={{ padding: "8px 16px", background: "var(--card-bg)", borderRadius: "12px", border: "1px solid var(--border-color)", fontWeight: "900" }}>
            {currentQuestionIndex + 1} / {quiz.length}
          </div>
        </div>
      </div>

      {/* QUIZ CONTENT */}
      <div style={{ maxWidth: "800px", margin: "40px auto", padding: "0 20px" }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4 }}
          >
            <h2 style={{ fontSize: "24px", fontWeight: "800", marginBottom: "40px", lineHeight: "1.4" }}>
              {currentQuestion.question}
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "16px" }}>
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedOption === index;
                const isCorrect = index === currentQuestion.correctAnswer;
                const showCorrect = isAnswered && isCorrect;
                const showWrong = isAnswered && isSelected && !isCorrect;

                return (
                  <motion.button
                    key={index}
                    whileHover={!isAnswered ? { scale: 1.02 } : {}}
                    whileTap={!isAnswered ? { scale: 0.98 } : {}}
                    onClick={() => handleOptionClick(index)}
                    style={{
                      padding: "24px",
                      borderRadius: "20px",
                      border: "2px solid",
                      borderColor: showCorrect ? "#4ade80" : showWrong ? "#f87171" : isSelected ? "#0B3954" : "var(--border-color)",
                      background: showCorrect ? "rgba(74, 222, 128, 0.1)" : showWrong ? "rgba(248, 113, 113, 0.1)" : "var(--card-bg)",
                      textAlign: "left",
                      fontSize: "16px",
                      fontWeight: "700",
                      color: "var(--text-color)",
                      cursor: isAnswered ? "default" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      transition: "all 0.3s ease"
                    }}
                  >
                    <span>{option}</span>
                    {showCorrect && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ color: "#16a34a" }}>✓</motion.span>
                    )}
                    {showWrong && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ color: "#dc2626" }}>✗</motion.span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* AI FEEDBACK */}
            <AnimatePresence>
              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ marginTop: "40px", padding: "30px", background: "rgba(11,57,84,0.03)", borderRadius: "24px", border: "1px solid rgba(11,57,84,0.1)" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
<<<<<<< HEAD
                    <div style={{ background: "#0B3954", color: "white", padding: "4px 10px", borderRadius: "8px", fontSize: "11px", fontWeight: "800" }}>{t.aiExplanation}</div>
                    <span style={{ fontSize: "14px", fontWeight: "700", color: selectedOption === currentQuestion.correctAnswer ? "#16a34a" : "#dc2626" }}>
                      {selectedOption === currentQuestion.correctAnswer ? t.correct3 : t.notQuiteRight}
=======
                    <div style={{ background: "#0B3954", color: "white", padding: "4px 10px", borderRadius: "8px", fontSize: "11px", fontWeight: "800" }}>AI EXPLANATION</div>
                    <span style={{ fontSize: "14px", fontWeight: "700", color: selectedOption === currentQuestion.correctAnswer ? "#16a34a" : "#dc2626" }}>
                      {selectedOption === currentQuestion.correctAnswer ? "Correct!" : "Not quite right"}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                    </span>
                  </div>
                  <p style={{ fontSize: "15px", lineHeight: "1.6", color: "var(--secondary-text)", fontWeight: "500" }}>
                    {currentQuestion.explanation}
                  </p>
                  
                  {/* CELEBRATION ANIMATION (Subtle) */}
                  {selectedOption === currentQuestion.correctAnswer && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", overflow: "hidden" }}
                    >
                      {/* Simple confetti-like particles using Framer Motion */}
                      {[...Array(12)].map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ x: "50%", y: "50%", opacity: 1, scale: 0 }}
                          animate={{ 
                            x: `${Math.random() * 100}%`, 
                            y: `${Math.random() * 100}%`, 
                            opacity: 0, 
                            scale: Math.random() * 1.5 
                          }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          style={{ 
                            position: "absolute", 
                            width: "8px", 
                            height: "8px", 
                            background: ["#7C3AED", "#A855F7", "#4ade80", "#60a5fa"][i % 4],
                            borderRadius: "50%"
                          }}
                        />
                      ))}
                    </motion.div>
                  )}

                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "24px" }}>
                    <button 
                      onClick={handleNext}
                      className="premium-btn"
                      style={{ padding: "14px 32px", background: "#0B3954", color: "white", border: "none", borderRadius: "14px", fontWeight: "900", cursor: "pointer", fontSize: "14px" }}
                    >
<<<<<<< HEAD
                      {currentQuestionIndex < quiz.length - 1 ? t.nextQuestion : t.finishQuiz}
=======
                      {currentQuestionIndex < quiz.length - 1 ? "NEXT QUESTION" : "FINISH QUIZ"}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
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
      `}</style>
    </div>
  );
}
