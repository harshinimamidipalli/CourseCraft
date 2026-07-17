import React, { useState, useEffect } from "react";
import "./MyPlan.css";
import Navbar from "../../components/Common/Navbar";
import { useNavigate } from "react-router-dom";
import { auth } from "../../config/firebase";
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";
import axios from "axios";

const MyPlan = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);

  const { language } = useTheme();
  const t = translations[language];

  useEffect(() => {
    if (auth.currentUser) {
      fetchUser();
    }
  }, []);

  const fetchUser = () => {
    axios.get(`http://localhost:5001/api/users/get-user/${auth.currentUser.uid}`)
      .then((res) => setUserData(res.data))
      .catch((err) => console.error("User fetch error:", err));
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    const res = await loadRazorpay();

    if (!res) {
      alert("Razorpay SDK failed to load. Are you online?");
      return;
    }

    setLoading(true);

    try {
      // 1. Create order on backend
      const orderRes = await axios.post("http://localhost:5001/api/payments/create-order", {
        amount: 1, // INR 1
        currency: "INR"
      });

      const { id: order_id, amount, currency } = orderRes.data;

      const options = {
        key: "rzp_test_ShpYZpUP4SQhij", // Razorpay Test Key (Synced with backend)
        amount: amount.toString(),
        currency: currency,
        name: "CourseCraft Pro",
        description: "Unlock AI Quizzes, Notes & Summary",
        order_id: order_id,
        handler: async function (response) {
          // 2. Verify payment on backend
          try {
            const verifyRes = await axios.post("http://localhost:5001/api/payments/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              uid: auth.currentUser.uid
            });

            if (verifyRes.data.success) {
              alert("Payment Successful! You are now a PRO user.");
              fetchUser(); // Refresh UI
            }
          } catch (err) {
            alert("Payment verification failed!");
          }
        },
        prefill: {
          name: userData?.first_name + " " + userData?.last_name,
          email: userData?.email,
        },
        theme: {
          color: "#0B3954",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (err) {
      console.error("Payment error:", err);
      alert("Something went wrong with the payment initiation.");
    } finally {
      setLoading(false);
    }
  };

  const isPro = userData?.is_pro || false;

  return (
    <div className="plan-wrapper" style={{ minHeight: "100vh", background: "var(--bg-color)", transition: "background 0.3s" }}>

      <Navbar activePage="plan" />

      {/* HEADER */}
      <div className="plan-header" style={{ padding: "60px 20px", textAlign: "center" }}>
        <h1 style={{ fontSize: "36px", fontWeight: "900", color: "var(--text-color)", marginBottom: "12px" }}>Choose Your Plan</h1>
        <p style={{ color: "var(--secondary-text)", fontSize: "18px" }}>Upgrade to unlock full AI-powered learning</p>
      </div>

      {/* PLANS */}
      <div className="plan-container" style={{ display: "flex", gap: "30px", justifyContent: "center", padding: "0 20px 100px" }}>

        {/* FREE PLAN */}
        <div className="plan-card" style={{ background: "var(--card-bg)", border: "1px solid var(--border-color)", borderRadius: "24px", padding: "40px", width: "350px", opacity: isPro ? 0.6 : 1 }}>
          <h2 style={{ color: "var(--text-color)", fontSize: "24px", fontWeight: "800", marginBottom: "24px" }}>Free Tier</h2>
          <ul style={{ listStyle: "none", padding: 0, margin: "0 0 40px" }}>
            <li style={{ color: "var(--text-color)", marginBottom: "12px", fontWeight: "500" }}>✔ Video Curator</li>
            <li style={{ color: "var(--text-color)", marginBottom: "12px", fontWeight: "500" }}>✔ AI Educational Search</li>
            <li className="disabled" style={{ opacity: 0.4, marginBottom: "12px" }}>✖ Quiz Generator (PRO)</li>
            <li className="disabled" style={{ opacity: 0.4, marginBottom: "12px" }}>✖ Notes summarizer (PRO)</li>
            <li className="disabled" style={{ opacity: 0.4, marginBottom: "12px" }}>✖ Progress Analytics</li>
          </ul>

          <button disabled={!isPro} className="current-btn" style={{ width: "100%", padding: "16px", borderRadius: "14px", border: "1px solid var(--border-color)", background: isPro ? "none" : "var(--bg-color)", color: "var(--text-color)", fontWeight: "700" }}>
            {isPro ? "Free Tier" : "Current Plan"}
          </button>
        </div>

        {/* PAID PLAN */}
        <div className="plan-card premium" style={{ background: "var(--card-bg)", border: isPro ? "2px solid #10b981" : "2px solid #0B3954", borderRadius: "24px", padding: "40px", width: "350px", position: "relative", boxShadow: "0 20px 50px rgba(11,57,84,0.1)" }}>

          <div className="badge" style={{ position: "absolute", top: "-15px", left: "50%", transform: "translateX(-50%)", background: isPro ? "#10b981" : "#0B3954", color: "white", padding: "6px 20px", borderRadius: "20px", fontSize: "12px", fontWeight: "800" }}>
            {isPro ? "Active Plan" : "Most Popular"}
          </div>

          <h2 style={{ color: "var(--text-color)", fontSize: "24px", fontWeight: "800", marginBottom: "8px" }}>Pro Plan</h2>
          <p className="price" style={{ fontSize: "32px", fontWeight: "900", color: isPro ? "#10b981" : "#0B3954", marginBottom: "32px" }}>₹1 <span style={{ fontSize: "16px", color: "var(--secondary-text)", fontWeight: "600" }}>/ month</span></p>

          <ul style={{ listStyle: "none", padding: 0, margin: "0 0 40px" }}>
            <li style={{ color: "var(--text-color)", marginBottom: "12px", fontWeight: "500" }}>✔ Video Curator</li>
            <li style={{ color: "var(--text-color)", marginBottom: "12px", fontWeight: "500" }}>✔ Quiz Generator</li>
            <li style={{ color: "var(--text-color)", marginBottom: "12px", fontWeight: "500" }}>✔ Notes summarizer</li>
            <li style={{ color: "var(--text-color)", marginBottom: "12px", fontWeight: "500" }}>✔ AI Recommendations</li>
            <li style={{ color: "var(--text-color)", marginBottom: "12px", fontWeight: "500" }}>✔ Smart Study Planner</li>
          </ul>

          <button 
            onClick={handlePayment} 
            disabled={isPro || loading} 
            className="purchase-btn" 
            style={{ 
              width: "100%", 
              padding: "16px", 
              borderRadius: "14px", 
              border: "none", 
              background: isPro ? "#10b981" : "#0B3954", 
              color: "white", 
              fontWeight: "700", 
              cursor: isPro ? "default" : "pointer",
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? "Processing..." : isPro ? "Active Plan" : "Upgrade Now"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MyPlan;