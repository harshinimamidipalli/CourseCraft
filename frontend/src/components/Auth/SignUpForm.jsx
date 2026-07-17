import { useState } from "react";
import { auth } from "../../config/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function SignupForm() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    age: "",
    language: "",
    educationLevel: "",
    password: "",
    confirmPassword: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("FORM SUBMITTED");

    // 🔥 PASSWORD VALIDATION
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      // 🔹 Firebase signup
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      const uid = userCredential.user.uid;

      console.log("Firebase user created:", uid);

      // 🔹 Send to backend (Supabase)
      await axios.post("http://localhost:5001/api/users/create-user", {
        uid,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        age: parseInt(formData.age),
        language: JSON.stringify([formData.language]),
        educationLevel: formData.educationLevel,
        videoType: JSON.stringify(["Animated"])
      });

      alert("Signup successful!");

      // ✅ Navigate to login
      navigate("/signin");

    } catch (error) {
      console.error(error);

      if (error.code === "auth/email-already-in-use") {
        alert("User already exists. Please login instead.");
      } else {
        const msg = error.response?.data?.error || error.message || "Signup failed. Try again.";
        alert(`Signup failed: ${msg}`);
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        width: "360px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        color: "white",
      }}
    >
      <h2 style={{ fontSize: "28px", fontWeight: "600" }}>
        Create Account
      </h2>

      <input name="firstName" placeholder="First Name" onChange={handleChange} required style={inputStyle} />
      <input name="lastName" placeholder="Last Name" onChange={handleChange} required style={inputStyle} />
      <input name="email" type="email" placeholder="Email" onChange={handleChange} required style={inputStyle} />
      <input name="age" type="number" placeholder="Age" onChange={handleChange} required style={inputStyle} />

      <select name="language" onChange={handleChange} required style={inputStyle}>
        <option value="">Language Preference</option>
        <option value="English">English</option>
        <option value="Hindi">Hindi</option>
      </select>

      <select name="educationLevel" onChange={handleChange} required style={inputStyle}>
        <option value="">Education Level</option>
        <option value="High School">High School</option>
        <option value="Undergraduate">Undergraduate</option>
        <option value="Postgraduate">Postgraduate</option>
        <option value="Professional">Professional</option>
      </select>



      <input name="password" type="password" placeholder="Password" onChange={handleChange} required style={inputStyle} />
      <input name="confirmPassword" type="password" placeholder="Confirm Password" onChange={handleChange} required style={inputStyle} />

      {/* 🔥 FIXED BUTTON */}
      <button
        type="submit"
        onClick={() => console.log("BUTTON CLICKED")}
        style={buttonStyle}
      >
        Sign Up
      </button>

      <p style={{ textAlign: "center", fontSize: "14px" }}>
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => navigate("/signin")}
          style={{
            background: "none",
            border: "none",
            color: "#ffffff",
            cursor: "pointer",
            fontWeight: "500",
            textDecoration: "underline",
          }}
        >
          Sign in
        </button>
      </p>
    </form>
  );
}

/* 🎨 STYLES */

const inputStyle = {
  padding: "14px",
  borderRadius: "8px",
  border: "1px solid rgba(255,255,255,0.5)",
  outline: "none",
  fontSize: "14px",
  width: "100%",
  backgroundColor: "rgba(255,255,255,0.1)",
  color: "white",
  boxSizing: "border-box",
};

const buttonStyle = {
  padding: "14px",
  width: "100%",
  backgroundColor: "#ffffff",
  color: "#0B3954",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "16px",
  fontWeight: "600",
  position: "relative",   // 🔥 ensures clickable
  zIndex: 10
};

export default SignupForm;