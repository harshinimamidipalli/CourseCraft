import { useState } from "react";
import { auth } from "../../config/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
<<<<<<< HEAD
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";


function SigninForm() {
  const { language } = useTheme();
  const t = translations[language];
=======


function SigninForm() {
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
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
        width: "360px",
        display: "flex",
        flexDirection: "column",
        gap: "18px",
      }}
    >
      <h2 style={{ fontSize: "26px", fontWeight: "600" }}>
<<<<<<< HEAD
        {t.welcomeBack}
=======
        Welcome Back!
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      </h2>


      <input
        name="email"
        type="email"
<<<<<<< HEAD
        placeholder={t.enterEmail}
=======
        placeholder="Enter your email"
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
        onChange={handleChange}
        required
        style={inputStyle}
      />


      <input
        name="password"
        type="password"
<<<<<<< HEAD
        placeholder={t.enterPassword}
=======
        placeholder="Enter your password"
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
        onChange={handleChange}
        required
        style={inputStyle}
      />


      <button type="submit" style={buttonStyle}>
<<<<<<< HEAD
        {t.signIn}
=======
        Sign In
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      </button>


      {/* 🔗 LINK TO SIGNUP */}
      <p style={{ textAlign: "center", marginTop: "10px", fontSize: "18px" }}>
<<<<<<< HEAD
        {t.dontHaveAccount}{" "}
=======
        Don’t have an account?{" "}
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
        <span
          onClick={() => navigate("/signup")}
          style={{ color: "#0B3954", cursor: "pointer", fontWeight: "500",textDecoration:"underline" }}
        >
<<<<<<< HEAD
          {t.signUp}
=======
          Sign up
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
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
