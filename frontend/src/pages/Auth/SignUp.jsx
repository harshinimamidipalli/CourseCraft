import React from "react";
import SignUpForm from "../../components/Auth/SignUpForm";

const SignUp = () => {
  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#0B3954", // Dark background so the white inputs show nicely
      }}
    >
      <div style={{
          background: "rgba(255, 255, 255, 0.1)",
          padding: "40px",
          borderRadius: "15px",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255, 255, 255, 0.2)"
      }}>
        <SignUpForm />
      </div>
    </div>
  );
};

export default SignUp;