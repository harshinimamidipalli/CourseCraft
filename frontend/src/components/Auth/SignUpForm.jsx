import { useState } from "react";
import { auth } from "../../config/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import axios from "axios";
<<<<<<< HEAD
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";

function SignupForm() {
  const { language } = useTheme();
  const t = translations[language];
=======

function SignupForm() {
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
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
<<<<<<< HEAD
      alert(t.passwordsDoNotMatch);
=======
      alert("Passwords do not match");
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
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

<<<<<<< HEAD
      alert(t.signupSuccessful);
=======
      alert("Signup successful!");
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

      // ✅ Navigate to login
      navigate("/signin");

    } catch (error) {
      console.error(error);

      if (error.code === "auth/email-already-in-use") {
<<<<<<< HEAD
        alert(t.userAlreadyExists);
      } else {
        const msg = error.response?.data?.error || error.message || "Signup failed. Try again.";
        alert(`${t.signupFailed} ${msg}`);
=======
        alert("User already exists. Please login instead.");
      } else {
        const msg = error.response?.data?.error || error.message || "Signup failed. Try again.";
        alert(`Signup failed: ${msg}`);
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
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
<<<<<<< HEAD
        {t.createAccount}
      </h2>

      <input name="firstName" placeholder={t.firstName} onChange={handleChange} required style={inputStyle} />
      <input name="lastName" placeholder={t.lastName} onChange={handleChange} required style={inputStyle} />
      <input name="email" type="email" placeholder={t.email} onChange={handleChange} required style={inputStyle} />
      <input name="age" type="number" placeholder={t.age} onChange={handleChange} required style={inputStyle} />

      <select name="language" onChange={handleChange} required style={inputStyle}>
        <option value="">{t.languagePreference}</option>
        <option value="English">{t.english}</option>
        <option value="Hindi">{t.hindi}</option>
      </select>

      <select name="educationLevel" onChange={handleChange} required style={inputStyle}>
        <option value="">{t.educationLevel}</option>
        <option value="High School">{t.highSchool}</option>
        <option value="Undergraduate">{t.undergraduate}</option>
        <option value="Postgraduate">{t.postgraduate}</option>
        <option value="Professional">{t.professional}</option>
=======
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
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      </select>



<<<<<<< HEAD
      <input name="password" type="password" placeholder={t.password} onChange={handleChange} required style={inputStyle} />
      <input name="confirmPassword" type="password" placeholder={t.confirmPassword} onChange={handleChange} required style={inputStyle} />
=======
      <input name="password" type="password" placeholder="Password" onChange={handleChange} required style={inputStyle} />
      <input name="confirmPassword" type="password" placeholder="Confirm Password" onChange={handleChange} required style={inputStyle} />
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15

      {/* 🔥 FIXED BUTTON */}
      <button
        type="submit"
        onClick={() => console.log("BUTTON CLICKED")}
        style={buttonStyle}
      >
<<<<<<< HEAD
        {t.signUp2}
      </button>

      <p style={{ textAlign: "center", fontSize: "14px" }}>
        {t.alreadyHaveAccount}{" "}
=======
        Sign Up
      </button>

      <p style={{ textAlign: "center", fontSize: "14px" }}>
        Already have an account?{" "}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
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
<<<<<<< HEAD
          {t.signIn2}
=======
          Sign in
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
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