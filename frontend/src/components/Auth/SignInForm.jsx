import { useState } from "react";
import { auth } from "../../config/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";


function SigninForm() {
  const { language } = useTheme();
  const t = translations[language];
  const [formData, setFormData] = useState({
    email: "",
    password: "",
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


    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );


      console.log("User logged in:", userCredential.user);

      navigate("/dashboard", { replace: true }); // 🔥 change later when dashboard exists


    } catch (error) {
      alert(error.message);
    }
  };


  return (
    <form
      onSubmit={handleSubmit}
      style={{
        width: "100%",
        maxWidth: "360px",
        display: "flex",
        flexDirection: "column",
        gap: "18px",
        color: "#0B3954",
      }}
    >
      <h2 style={{ fontSize: "26px", fontWeight: "700", color: "#0B3954", margin: 0 }}>
        {t.welcomeBack}
      </h2>


      <input
        name="email"
        type="email"
        placeholder={t.enterEmail}
        onChange={handleChange}
        required
        style={inputStyle}
      />


      <input
        name="password"
        type="password"
        placeholder={t.enterPassword}
        onChange={handleChange}
        required
        style={inputStyle}
      />


      <button type="submit" style={buttonStyle}>
        {t.signIn}
      </button>


      {/* 🔗 LINK TO SIGNUP */}
      <p style={{ textAlign: "center", marginTop: "10px", fontSize: "16px", color: "#64748b" }}>
        {t.dontHaveAccount}{" "}
        <span
          onClick={() => navigate("/signup")}
          style={{ color: "#0B3954", cursor: "pointer", fontWeight: "600", textDecoration: "underline" }}
        >
          {t.signUp}
        </span>
      </p>
    </form>
  );
}


/* 🎨 Styles */


const inputStyle = {
  padding: "14px",
  borderRadius: "8px",
  border: "1px solid #d1d5db",
  outline: "none",
  fontSize: "14px",
  width: "100%",
  backgroundColor: "#f9fafb",
  color: "#0B3954",
  boxSizing: "border-box",
};


const buttonStyle = {
  padding: "14px",
  width: "100%",
  backgroundColor: "#0B3954",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "16px",
  fontWeight: "600",
};


export default SigninForm;
