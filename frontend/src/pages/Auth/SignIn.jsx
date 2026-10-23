import SigninForm from "../../components/Auth/SignInForm";
import Logo from "../../components/Common/Logo";
import "../../index.css";


function Signin() {
  return (
    <div className="signin-container" style={{ display: "flex", minHeight: "100vh" }}>
     
      {/* LEFT SECTION (FORM) */}
      <div
        className="signin-left-section"
        style={{
          flex: 1,
          backgroundColor: "#ffffff",
          color: "#0B3954",
          position: "relative",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "80px 24px 40px",
          boxSizing: "border-box",
        }}
      >
        {/* 🔥 LOGO TOP LEFT (LEFT SECTION) */}
        <div style={{ position: "absolute", top: "20px", left: "20px" }}>
          <Logo color="#0B3954" />
        </div>

        {/* FORM CENTER */}
        <SigninForm />
      </div>


      {/* RIGHT SECTION */}
      <div
        className="signin-right-section"
        style={{
          flex: 1,
          backgroundColor: "#0B3954",
          color: "white",
          position: "relative",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "40px 24px",
          boxSizing: "border-box",
        }}
      >
        {/* CENTER CONTENT */}
        <div style={{ textAlign: "center", width: "100%", maxWidth: "500px" }}>
          <h1 style={{ marginBottom: "20px", color: "#ffffff" }}>
            Learn Smarter with CourseCraft
          </h1>


          {/* SCROLLING FEATURES */}
          <div className="feature-container">
            <div className="feature-slider">
              <div className="feature-card"> Best Video Recommendation</div>
              <div className="feature-card"> AI Generated Notes</div>
              <div className="feature-card"> Smart Quiz System</div>
              <div className="feature-card"> Revision Scheduler</div>


              {/* duplicate for smooth loop */}
              <div className="feature-card"> Best Video Recommendation</div>
              <div className="feature-card"> AI Generated Notes</div>
              <div className="feature-card"> Smart Quiz System</div>
              <div className="feature-card"> Revision Scheduler</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


export default Signin;
