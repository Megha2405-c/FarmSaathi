import React, { useState } from "react";
import axios from "axios";
import {
  Mail,
  Lock,
  LogIn,
  Sprout,
  CloudSun,
  TrendingUp,
  Eye,
  EyeOff
} from "lucide-react";

import API_URL from "../api";

const API = `${API_URL}/api/auth`;
import { useLanguage } from "../context/LanguageContext";

const API_URL = "https://farmsaathi-5p6w.onrender.com/api/profile";

function FarmProfile() {
  const { language } = useLanguage();
  const isKannada = language === "kn";

  const text = (en, kn) => isKannada ? kn : en;

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    language: "English",
    farmName: "",
    village: "",
    district: "",
    state: "Karnataka",
    landArea: "",
    landUnit: "Acres",
    soilType: "",
    irrigationType: "",
    mainCrops: [],
    farmingExperience: ""
  });

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  // LOAD PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setProfile(prev => ({
          ...prev,
          ...response.data.profile,
          landArea: response.data.profile.landArea ?? "",
          farmingExperience:
            response.data.profile.farmingExperience ?? ""
        }));

      } catch (err) {
        console.error("Profile Loading Error:", err);
        setError(
          text(
            "Unable to load profile. Please log in again.",
            "ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಲಾಗಿನ್ ಮಾಡಿ."
          )
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchProfile();
    } else {
      setError(
        text("Please log in to view your profile.", "ಪ್ರೊಫೈಲ್ ನೋಡಲು ಲಾಗಿನ್ ಮಾಡಿ.")
      );
      setLoading(false);
    }
  }, [token, isKannada]);

  // INPUT HANDLING
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // CROP SELECTION
  const handleCropChange = (crop) => {
    setProfile(prev => ({
      ...prev,
      mainCrops: prev.mainCrops.includes(crop)
        ? prev.mainCrops.filter(item => item !== crop)
        : [...prev.mainCrops, crop]
    }));
  };

  // SAVE PROFILE
  const saveProfile = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        ...profile,
        landArea: Number(profile.landArea || 0),
        farmingExperience: Number(profile.farmingExperience || 0)
      };

      const response = await axios.put(API_URL, payload, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setProfile(prev => ({
        ...prev,
        ...response.data.profile
      }));

      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          name: response.data.profile.name,
          location: response.data.profile.location
        })
      );

      setEditing(false);

      setMessage(
        text(
          "Profile updated successfully!",
          "ಪ್ರೊಫೈಲ್ ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ!"
        )
      );

    } catch (err) {
      console.error("Profile Saving Error:", err);

      setError(
        err.response?.data?.message ||
        text(
          "Unable to save profile. Please try again.",
          "ಪ್ರೊಫೈಲ್ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // PROFILE COMPLETION
  const completionFields = [
    profile.name,
    profile.email,
    profile.phone,
    profile.location,
    profile.farmName,
    profile.village,
    profile.district,
    profile.landArea,
    profile.soilType,
    profile.irrigationType,
    profile.mainCrops.length > 0,
    profile.farmingExperience !== ""
  ];

  const completion = Math.round(
    completionFields.filter(Boolean).length /
    completionFields.length * 100
  );

  const crops = [
    "Rice",
    "Arecanut",
    "Coconut",
    "Coffee",
    "Pepper",
    "Banana",
    "Cashew",
    "Vegetables",
    "Sugarcane",
    "Other"
  ];

  const cropKannada = {
    Rice: "ಭತ್ತ",
    Arecanut: "ಅಡಿಕೆ",
    Coconut: "ತೆಂಗು",
    Coffee: "ಕಾಫಿ",
    Pepper: "ಮೆಣಸು",
    Banana: "ಬಾಳೆ",
    Cashew: "ಗೋಡಂಬಿ",
    Vegetables: "ತರಕಾರಿಗಳು",
    Sugarcane: "ಕಬ್ಬು",
    Other: "ಇತರೆ"
  };

  if (loading) {
    return (
      <div className="farm-profile-loading">
        {text("Loading your profile...", "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಆಗುತ್ತಿದೆ...")}
      </div>
    );
  }

  return (
    <div className="farm-profile-page">

      {/* HEADER */}
      <div className="profile-heading">
        <div>
          <h1>
            {text("Farmer Profile", "ರೈತರ ಪ್ರೊಫೈಲ್")}
          </h1>
          <p>
            {text(
              "Manage your personal information and farm details.",
              "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ ಮತ್ತು ಕೃಷಿ ವಿವರಗಳನ್ನು ನಿರ್ವಹಿಸಿ."
            )}
          </p>
        </div>

        {!editing && (
          <button
            className="profile-edit-button"
            onClick={() => {
              setMessage("");
              setError("");
              setEditing(true);
            }}
          >
            <Edit3 size={18} />
            {text("Edit Profile", "ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ")}
          </button>
        )}
      </div>

      {/* ALERTS */}
      {message && (
        <div className="profile-success">
          <CheckCircle size={19} />
          {message}
        </div>
      )}

      {error && (
        <div className="profile-error">
          {error}
        </div>
      )}

      {/* PROFILE SUMMARY */}
      <div className="profile-summary-card">

        <div className="profile-avatar">
          <User size={42} />
        </div>

        <div className="profile-summary-info">
          <h2>{profile.name || text("Farmer", "ರೈತರು")}</h2>
          <p>
            <MapPin size={15} />
            {profile.location || text("Location not added", "ಸ್ಥಳವನ್ನು ಸೇರಿಸಿಲ್ಲ")}
          </p>
          <span>
            {text("Farmer Account", "ರೈತರ ಖಾತೆ")}
          </span>
        </div>

        <div className="profile-completion">
          <div className="completion-number">
            {completion}%
          </div>
          <p>
            {text("Profile Completed", "ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಂಡಿದೆ")}
          </p>
          <div className="completion-track">
            <div style={{ width: `${completion}%` }} />
          </div>
        </div>

      </div>

      <form onSubmit={saveProfile}>

        {/* PERSONAL INFORMATION */}
        <section className="profile-section">

          <div className="profile-section-heading">
            <User size={21} />
            <h3>
              {text("Personal Information", "ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ")}
            </h3>
          </div>

          <div className="profile-form-grid">

            <div className="profile-field">
              <label>{text("Full Name", "ಪೂರ್ಣ ಹೆಸರು")}</label>
              <input
                name="name"
                value={profile.name}
                onChange={handleChange}
                disabled={!editing}
                required
              />
            </div>

            <div className="profile-field">
              <label>{text("Email Address", "ಇಮೇಲ್ ವಿಳಾಸ")}</label>
              <div className="profile-input-icon">
                <Mail size={17} />
                <input value={profile.email} disabled />
              </div>
            </div>

            <div className="profile-field">
              <label>{text("Mobile Number", "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ")}</label>
              <div className="profile-input-icon">
                <Phone size={17} />
                <input
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  disabled={!editing}
                  required
                />
              </div>
            </div>

            <div className="profile-field">
              <label>{text("Location", "ಸ್ಥಳ")}</label>
              <input
                name="location"
                value={profile.location}
                onChange={handleChange}
                disabled={!editing}
                required
              />
            </div>

          </div>

        </section>

        {/* FARM INFORMATION */}
        <section className="profile-section">

          <div className="profile-section-heading">
            <Sprout size={22} />
            <h3>
              {text("Farm Information", "ಕೃಷಿ ಮಾಹಿತಿ")}
            </h3>
          </div>

          <div className="profile-form-grid">

            <div className="profile-field">
              <label>{text("Farm Name", "ಕೃಷಿ ಭೂಮಿಯ ಹೆಸರು")}</label>
              <input
                name="farmName"
                value={profile.farmName}
                onChange={handleChange}
                disabled={!editing}
                placeholder={text("Enter your farm name", "ನಿಮ್ಮ ಕೃಷಿ ಭೂಮಿಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ")}
              />
            </div>

            <div className="profile-field">
              <label>{text("Village", "ಗ್ರಾಮ")}</label>
              <input
                name="village"
                value={profile.village}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>

            <div className="profile-field">
              <label>{text("District", "ಜಿಲ್ಲೆ")}</label>
              <input
                name="district"
                value={profile.district}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>

            <div className="profile-field">
              <label>{text("State", "ರಾಜ್ಯ")}</label>
              <input
                name="state"
                value={profile.state}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>

            <div className="profile-field">
              <label>{text("Land Area", "ಭೂಮಿಯ ವಿಸ್ತೀರ್ಣ")}</label>
              <div className="profile-input-group">
                <input
                  type="number"
                  min="0"
                  step="any"
                  name="landArea"
                  value={profile.landArea}
                  onChange={handleChange}
                  disabled={!editing}
                />

                <select
                  name="landUnit"
                  value={profile.landUnit}
                  onChange={handleChange}
                  disabled={!editing}
                >
                  <option value="Acres">Acres</option>
                  <option value="Hectares">Hectares</option>
                  <option value="Guntas">Guntas</option>
                </select>
              </div>
            </div>

            <div className="profile-field">
              <label>{text("Farming Experience (Years)", "ಕೃಷಿ ಅನುಭವ (ವರ್ಷಗಳು)")}</label>
              <input
                type="number"
                min="0"
                step="1"
                name="farmingExperience"
                value={profile.farmingExperience}
                onChange={handleChange}
                disabled={!editing}
              />
            </div>

            <div className="profile-field">
              <label>{text("Soil Type", "ಮಣ್ಣಿನ ವಿಧ")}</label>
              <select
                name="soilType"
                value={profile.soilType}
                onChange={handleChange}
                disabled={!editing}
              >
                <option value="">
                  {text("Select soil type", "ಮಣ್ಣಿನ ವಿಧವನ್ನು ಆಯ್ಕೆಮಾಡಿ")}
                </option>
                <option value="Red Soil">{text("Red Soil", "ಕೆಂಪು ಮಣ್ಣು")}</option>
                <option value="Black Soil">{text("Black Soil", "ಕಪ್ಪು ಮಣ್ಣು")}</option>
                <option value="Alluvial Soil">{text("Alluvial Soil", "ಮೆಕ್ಕಲು ಮಣ್ಣು")}</option>
                <option value="Laterite Soil">{text("Laterite Soil", "ಜಂಬಿಟ್ಟಿಗೆ ಮಣ್ಣು")}</option>
                <option value="Sandy Soil">{text("Sandy Soil", "ಮರಳು ಮಣ್ಣು")}</option>
                <option value="Clay Soil">{text("Clay Soil", "ಜೇಡಿ ಮಣ್ಣು")}</option>
                <option value="Other">{text("Other", "ಇತರೆ")}</option>
              </select>
            </div>

            <div className="profile-field">
              <label>{text("Irrigation Type", "ನೀರಾವರಿ ವಿಧ")}</label>
              <select
                name="irrigationType"
                value={profile.irrigationType}
                onChange={handleChange}
                disabled={!editing}
              >
                <option value="">
                  {text("Select irrigation type", "ನೀರಾವರಿ ವಿಧವನ್ನು ಆಯ್ಕೆಮಾಡಿ")}
                </option>
                <option value="Drip Irrigation">{text("Drip Irrigation", "ಹನಿ ನೀರಾವರಿ")}</option>
                <option value="Sprinkler">{text("Sprinkler", "ತುಂತುರು ನೀರಾವರಿ")}</option>
                <option value="Canal">{text("Canal", "ಕಾಲುವೆ")}</option>
                <option value="Borewell">{text("Borewell", "ಬೋರ್‌ವೆಲ್")}</option>
                <option value="Rainfed">{text("Rainfed", "ಮಳೆ ಆಶ್ರಿತ")}</option>
                <option value="Other">{text("Other", "ಇತರೆ")}</option>
              </select>
            </div>

          </div>

        </section>

        {/* MAIN CROPS */}
        <section className="profile-section">

          <div className="profile-section-heading">
            <Leaf size={22} />
            <h3>
              {text("Main Crops Grown", "ಬೆಳೆಯುವ ಪ್ರಮುಖ ಬೆಳೆಗಳು")}
            </h3>
          </div>

          <p className="profile-helper-text">
            {text(
              "Select all crops you currently grow.",
              "ನೀವು ಪ್ರಸ್ತುತ ಬೆಳೆಯುವ ಎಲ್ಲಾ ಬೆಳೆಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ."
            )}
          </p>

          <div className="crop-selection-grid">

            {crops.map(crop => (
              <button
                key={crop}
                type="button"
                disabled={!editing}
                className={`crop-option ${
                  profile.mainCrops.includes(crop) ? "crop-selected" : ""
                }`}
                onClick={() => handleCropChange(crop)}
              >
                <Leaf size={16} />
                {isKannada ? cropKannada[crop] : crop}
                {profile.mainCrops.includes(crop) && (
                  <CheckCircle size={16} />
                )}
              </button>
            ))}

          </div>

        </section>

        {/* ACTION BUTTONS */}
        {editing && (
          <div className="profile-actions">

            <button
              type="button"
              className="profile-cancel-button"
              onClick={() => window.location.reload()}
              disabled={saving}
            >
              <X size={18} />
              {text("Cancel", "ರದ್ದುಮಾಡಿ")}
            </button>

            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              <Save size={18} />
              {saving
                ? text("Saving...", "ಉಳಿಸಲಾಗುತ್ತಿದೆ...")
                : text("Save Profile", "ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ")}
            </button>

          </div>
        )}

      </form>

      {/* FOOTER NOTE */}
      <div className="profile-note">
        <Tractor size={21} />
        <span>
          {text(
            "Keep your farm details updated to receive better AI-powered farming recommendations.",
            "ಉತ್ತಮ AI ಕೃಷಿ ಸಲಹೆಗಳನ್ನು ಪಡೆಯಲು ನಿಮ್ಮ ಕೃಷಿ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಿ."
          )}
        </span>
      </div>

    </div>
  );
}

export default FarmProfile;
