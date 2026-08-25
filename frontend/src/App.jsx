import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { auth } from "./config/firebase";
import { onAuthStateChanged } from "firebase/auth";

// Onboarding
import WelcomePage from "./pages/Home/WelcomePage";

// Main App
import Dashboard from "./pages/Dashboard/Dashboard";
import Profile from "./pages/Profile/Profile";
import EditProfile from "./pages/EditProfile/EditProfile";
import Recommendations from "./pages/Recommendations/Recommendations";
import MyPlan from "./pages/MyPlan/MyPlan";
import Settings from "./pages/Settings/Settings";
import SignUp from "./pages/Auth/SignUp";
import SignIn from "./pages/Auth/SignIn";
import AICraftingPage from "./pages/AIGenerate/AICraftingPage";
import CourseDetailPage from "./pages/Dashboard/CourseDetailPage";
import QuizPage from "./pages/AIGenerate/QuizPage";
import NotesPage from "./pages/AIGenerate/NotesPage";
import RevisionExperiencePage from "./pages/AIGenerate/RevisionExperiencePage";
import Rewards from "./pages/Rewards/Rewards";

// 🛡️ PROTECTED ROUTE COMPONENT
const ProtectedRoute = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8f9fa" }}>
        <div style={{ color: "#0B3954", fontWeight: "600" }}>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/welcome" replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Landing Flow */}
        <Route path="/" element={<WelcomePage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/welcome" element={<WelcomePage />} />

        {/* Protected App Pages */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/course/:courseId" element={<ProtectedRoute><CourseDetailPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/edit-profile" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
        <Route path="/recommendations" element={<ProtectedRoute><Recommendations /></ProtectedRoute>} />
        <Route path="/plan" element={<ProtectedRoute><MyPlan /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/rewards" element={<ProtectedRoute><Rewards /></ProtectedRoute>} />
        <Route path="/ai-crafting" element={<ProtectedRoute><AICraftingPage /></ProtectedRoute>} />
        <Route path="/quiz/:contentId" element={<ProtectedRoute><QuizPage /></ProtectedRoute>} />
        <Route path="/notes/:contentId" element={<ProtectedRoute><NotesPage /></ProtectedRoute>} />
        <Route path="/revision/:courseId/:contentId" element={<ProtectedRoute><RevisionExperiencePage /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;