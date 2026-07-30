import React, { useState, useEffect } from "react";
import "./EditProfile.css";
import { useNavigate } from "react-router-dom";
import { auth } from "../../config/firebase";
import { updateProfile, updateEmail } from "firebase/auth";
import axios from "axios";
<<<<<<< HEAD
import { useTheme } from "../../context/ThemeContext";
import { translations } from "../../utils/translations";

const EditProfile = () => {
  const navigate = useNavigate();
  const { language } = useTheme();
  const t = translations[language];
=======

const EditProfile = () => {
  const navigate = useNavigate();
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    email: "",
    educationLevel: ""
  });

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        axios.get(`http://localhost:5001/api/users/get-user/${user.uid}`)
          .then((res) => {
            const data = res.data;
            setForm({
              name: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
              email: data.email || "",
              educationLevel: data.education_level || ""
            });
            setLoading(false);
          })
          .catch((err) => {
            console.error("Error fetching profile:", err);
            setLoading(false);
          });
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    if (!auth.currentUser) return;

    const nameParts = form.name.trim().split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    try {
      const user = auth.currentUser;
      await updateProfile(user, { displayName: form.name });
      
      if (form.email && form.email !== user.email) {
        try {
          await updateEmail(user, form.email);
        } catch (emailErr) {
          console.warn("Firebase email update failed (requires recent login):", emailErr);
        }
      }
    } catch (authErr) {
      console.warn("Firebase profile update failed:", authErr);
    }

    axios.post("http://localhost:5001/api/users/update-profile", {
      uid: auth.currentUser.uid,
      firstName,
      lastName,
      email: form.email,
      educationLevel: form.educationLevel
    })
    .then(() => {
      navigate("/profile");
    })
    .catch((err) => {
      console.error("Error saving profile:", err);
      alert("Failed to save profile changes. Please try again.");
    });
  };

  if (loading) {
    return (
      <div className="edit-wrapper" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
<<<<<<< HEAD
        <p style={{ color: "var(--text-color)" }}>{t.loadingProfile}</p>
=======
        <p style={{ color: "var(--text-color)" }}>Loading profile...</p>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
      </div>
    );
  }

  return (
    <div className="edit-wrapper">

      <div className="edit-container">

        {/* LEFT SIDE */}
        <div className="edit-left">
<<<<<<< HEAD
          <h1>{t.editProfileTitle}</h1>
          <p>{t.updatePersonalDetails}</p>
=======
          <h1>Edit Profile</h1>
          <p>Update your personal details</p>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
        </div>

        {/* RIGHT SIDE FORM */}
        <div className="edit-card">

          <div className="avatar large" style={{ background: "#0B3954", color: "white" }}>
            {form.name ? form.name[0].toUpperCase() : "U"}
          </div>

          <div className="form-group">
<<<<<<< HEAD
            <label>{t.name}</label>
=======
            <label>Name</label>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
<<<<<<< HEAD
            <label>{t.email}</label>
=======
            <label>Email</label>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
<<<<<<< HEAD
            <label>{t.educationLevel}</label>
=======
            <label>Education Level</label>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            <select
              name="educationLevel"
              value={form.educationLevel}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "10px",
                border: "1px solid var(--border-color)",
                background: "var(--card-bg)",
                color: "var(--text-color)",
                fontSize: "14px",
                outline: "none"
              }}
            >
<<<<<<< HEAD
              <option value="">{t.selectEducationLevel}</option>
              <option value="High School">{t.highSchool}</option>
              <option value="Undergraduate">{t.undergraduate}</option>
              <option value="Postgraduate">{t.postgraduate}</option>
              <option value="Professional">{t.professional}</option>
=======
              <option value="">Select Education Level</option>
              <option value="High School">High School</option>
              <option value="Undergraduate">Undergraduate</option>
              <option value="Postgraduate">Postgraduate</option>
              <option value="Professional">Professional</option>
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            </select>
          </div>

          <div className="actions">
            <button
              className="cancel-btn"
              onClick={() => navigate("/profile")}
            >
<<<<<<< HEAD
              {t.cancel}
=======
              Cancel
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            </button>

            <button
              className="save-btn"
              onClick={handleSave}
            >
<<<<<<< HEAD
              {t.saveChanges}
=======
              Save Changes
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default EditProfile; 