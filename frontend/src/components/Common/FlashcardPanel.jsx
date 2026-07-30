import React, { useState, useCallback, useEffect } from "react";
import axios from "axios";

const TYPE_COLORS = {
  concept: { bg: "rgba(59,130,246,0.12)", text: "#2563eb", label: "Concept" },
  definition: { bg: "rgba(139,92,246,0.12)", text: "#7c3aed", label: "Definition" },
  formula: { bg: "rgba(239,68,68,0.12)", text: "#dc2626", label: "Formula" },
  example: { bg: "rgba(34,197,94,0.12)", text: "#16a34a", label: "Example" },
};

const TYPE_ICONS = {
  concept: "💡",
  definition: "📖",
  formula: "📐",
  example: "🔬",
};

export default function FlashcardPanel({ contentId, concept, videoId, t }) {
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffled, setShuffled] = useState([]);

  const cardList = shuffled.length > 0 ? shuffled : flashcards;
  const currentCard = cardList[currentIdx] || null;
  const total = cardList.length;

  useEffect(() => {
    if (contentId) fetchFlashcards();
  }, [contentId]);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); setFlipped(f => !f); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [currentIdx, total]);

  const fetchFlashcards = async () => {
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5001/api/flashcards/generate", {
        contentId, concept, videoId
      });
      const cards = res.data.flashcards || [];
      setFlashcards(cards);
      setShuffled([]);
      setCurrentIdx(0);
      setFlipped(false);
    } catch { }
    setLoading(false);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await axios.post("http://localhost:5001/api/flashcards/generate", {
        contentId, concept, videoId, forceNew: true
      });
      const cards = res.data.flashcards || [];
      setFlashcards(cards);
      setShuffled([]);
      setCurrentIdx(0);
      setFlipped(false);
    } catch { }
    setGenerating(false);
  };

  const goNext = useCallback(() => {
    if (currentIdx < total - 1) { setFlipped(false); setTimeout(() => setCurrentIdx(i => i + 1), 150); }
  }, [currentIdx, total]);

  const goPrev = useCallback(() => {
    if (currentIdx > 0) { setFlipped(false); setTimeout(() => setCurrentIdx(i => i - 1), 150); }
  }, [currentIdx]);

  const handleShuffle = () => {
    const arr = [...flashcards];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setShuffled(arr);
    setCurrentIdx(0);
    setFlipped(false);
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 20px", gap: "24px" }}>
        <div className="bulb-loader" style={{ width: 24, height: 24 }} />
        <span style={{ color: "#0B3954", fontWeight: 700, fontSize: 13 }}>Loading...</span>
      </div>
    );
  }

  if (flashcards.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "20px", textAlign: "center" }}>
        <div style={{ width: 60, height: 60, background: "linear-gradient(135deg, #0B3954, #1a6a8a)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>🃏</div>
        <h3 style={{ color: "#0B3954", fontWeight: 800, margin: 0, fontSize: 20 }}>No Flashcards Yet</h3>
        <p style={{ color: "#94a3b8", margin: 0, maxWidth: 320, lineHeight: 1.6 }}>
          Generate AI-powered flashcards to help you memorize concepts, definitions, formulas, and examples from this lesson.
        </p>
        <button
          onClick={handleGenerate}
          disabled={generating}
          style={{
            padding: "16px 40px",
            background: generating ? "#94a3b8" : "linear-gradient(135deg, #0B3954, #1a6a8a)",
            color: "white", border: "none", borderRadius: 14, fontWeight: 900,
            cursor: generating ? "not-allowed" : "pointer", fontSize: 15,
            boxShadow: generating ? "none" : "0 10px 30px rgba(11,57,84,0.25)",
            transition: "all 0.3s", display: "flex", alignItems: "center", gap: 10
          }}
        >
          {generating ? (
            <><div className="bulb-loader white small" /><span>Generating Flashcards...</span></>
          ) : "Generate Flashcards"}
        </button>
        {generating && (
          <p style={{ color: "#94a3b8", fontSize: 13, margin: 0 }}>Extracting concepts, definitions, formulas & examples...</p>
        )}
      </div>
    );
  }

  const typeMeta = currentCard ? TYPE_COLORS[currentCard.type] || TYPE_COLORS.concept : TYPE_COLORS.concept;
  const typeIcon = currentCard ? TYPE_ICONS[currentCard.type] || "💡" : "💡";
  const progressPct = total > 1 ? ((currentIdx + 1) / total) * 100 : 100;

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "20px 0" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <span style={{ fontSize: 12, fontWeight: 800, color: "#64748b", letterSpacing: "0.05em" }}>
          {cardList.length} cards
        </span>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={handleShuffle} title="Shuffle"
            style={{ padding: "6px 12px", background: "white", border: "1px solid #e2e8f0", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#0B3954", display: "flex", alignItems: "center", gap: 4 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>
            Shuffle
          </button>
          <button onClick={handleGenerate} disabled={generating} title="Regenerate"
            style={{ padding: "6px 12px", background: "white", border: "1px solid #e2e8f0", borderRadius: 8, cursor: generating ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 600, color: "#0B3954", opacity: generating ? 0.5 : 1 }}>
            Regenerate
          </button>
        </div>
      </div>

      <div style={{
        width: "100%", height: 4, background: "#e2e8f0", borderRadius: 2, marginBottom: 24, overflow: "hidden"
      }}>
        <div style={{ width: `${progressPct}%`, height: "100%", background: "linear-gradient(90deg, #0B3954, #1a6a8a)", borderRadius: 2, transition: "width 0.3s ease" }} />
      </div>

      <div
        onClick={() => setFlipped(f => !f)}
        style={{ perspective: 1200, cursor: "pointer", marginBottom: 24 }}
      >
        <div style={{
          position: "relative",
          width: "100%",
          paddingBottom: "66%",
          transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}>
          <div style={{
            position: "absolute", inset: 0,
            backfaceVisibility: "hidden",
            background: "white",
            borderRadius: 20,
            border: "1px solid #e2e8f0",
            boxShadow: "0 8px 32px rgba(0,0,0,0.06)",
            display: "flex", flexDirection: "column",
            overflow: "hidden",
          }}>
            <div style={{ padding: "24px 28px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 18 }}>{typeIcon}</span>
              <span style={{
                background: typeMeta.bg, color: typeMeta.text,
                padding: "4px 12px", borderRadius: 8,
                fontSize: 12, fontWeight: 800
              }}>
                {typeMeta.label}
              </span>
              <span style={{ marginLeft: "auto", fontSize: 12, fontWeight: 600, color: "#94a3b8" }}>
                {currentIdx + 1} / {total}
              </span>
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 28px" }}>
              <p style={{ fontSize: 18, fontWeight: 700, color: "#0B3954", textAlign: "center", lineHeight: 1.6, margin: 0 }}>
                {currentCard?.front}
              </p>
            </div>
            <div style={{ padding: "12px 28px", borderTop: "1px solid #f1f5f9", textAlign: "center" }}>
              <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>
                Click to {flipped ? "see question" : "reveal answer"}
              </span>
            </div>
          </div>

          <div style={{
            position: "absolute", inset: 0,
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            background: "white",
            borderRadius: 20,
            border: "1px solid #e2e8f0",
            boxShadow: "0 8px 32px rgba(0,0,0,0.06)",
            display: "flex", flexDirection: "column",
            overflow: "hidden",
          }}>
            <div style={{ padding: "24px 28px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 18 }}>📝</span>
              <span style={{
                background: "rgba(11,57,84,0.08)", color: "#0B3954",
                padding: "4px 12px", borderRadius: 8,
                fontSize: 12, fontWeight: 800
              }}>
                Answer
              </span>
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 28px", overflow: "auto" }}>
              <p style={{ fontSize: 16, fontWeight: 500, color: "#334155", textAlign: "center", lineHeight: 1.7, margin: 0, whiteSpace: "pre-wrap" }}>
                {currentCard?.back}
              </p>
            </div>
            <div style={{ padding: "12px 28px", borderTop: "1px solid #f1f5f9", textAlign: "center" }}>
              <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>
                Click to see question
              </span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <button onClick={goPrev} disabled={currentIdx === 0}
          style={{
            padding: "12px 20px", borderRadius: 12, border: "1px solid #e2e8f0",
            background: currentIdx === 0 ? "#f8fafc" : "white",
            color: currentIdx === 0 ? "#cbd5e1" : "#0B3954",
            cursor: currentIdx === 0 ? "not-allowed" : "pointer",
            fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6
          }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          Previous
        </button>

        <span style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", minWidth: 80, textAlign: "center" }}>
          {currentIdx + 1} of {total}
        </span>

        <button onClick={goNext} disabled={currentIdx >= total - 1}
          style={{
            padding: "12px 20px", borderRadius: 12, border: "1px solid #e2e8f0",
            background: currentIdx >= total - 1 ? "#f8fafc" : "white",
            color: currentIdx >= total - 1 ? "#cbd5e1" : "#0B3954",
            cursor: currentIdx >= total - 1 ? "not-allowed" : "pointer",
            fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6
          }}>
          Next
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>
  );
}
