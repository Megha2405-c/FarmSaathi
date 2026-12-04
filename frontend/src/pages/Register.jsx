import React, { useState } from "react";
import axios from "axios";
import { Sprout, User, Mail, Lock, Phone, MapPin } from "lucide-react";

const API_URL = "https://farmsaathi-5p6w.onrender.com/api/auth";
function Register({ onRegister, onLogin }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    location: "",
    language: "English"
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/register`, form);

      setSuccess(response.data.message || "Registration successful!");

      setTimeout(() => {
        onLogin();
      }, 1200);

   } catch (err) {
  console.error("REGISTRATION ERROR:", err);
  console.error("SERVER RESPONSE:", err.response?.data);

  setError(
    err.response?.data?.message ||
    err.message ||
    "Registration failed. Please try again."
  );
} finally {
  setLoading(false);
}
  }
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <Sprout size={35} />
        </div>

        <h1>Join FarmSaathi</h1>
        <p>Create your farmer account.</p>

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <div className="auth-input">
            <User size={19} />
            <input
              name="name"
              placeholder="Enter your full name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <label>Email Address</label>
          <div className="auth-input">
            <Mail size={19} />
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>Password</label>
          <div className="auth-input">
            <Lock size={19} />
            <input
              type="password"
              name="password"
              placeholder="Minimum 8 characters"
              value={form.password}
              onChange={handleChange}
              minLength={8}
              required
            />
          </div>

          <label>Phone Number</label>
          <div className="auth-input">
            <Phone size={19} />
            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={form.phone}
              onChange={handleChange}
              required
            />
          </div>

          <label>Farm Location</label>
          <div className="auth-input">
            <MapPin size={19} />
            <input
              name="location"
              placeholder="Village, District"
              value={form.location}
              onChange={handleChange}
              required
            />
          </div>

          <label>Preferred Language</label>
          <select
            name="language"
            value={form.language}
            onChange={handleChange}
            className="auth-input"
          >
            <option value="English">English</option>
            <option value="Kannada">Kannada</option>
          </select>

          {error && <div className="auth-error">{error}</div>}
          {success && <div className="auth-success">{success}</div>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          Already registered?{" "}
          <button type="button" onClick={onLogin}>
            Login here
          </button>
        </p>
      </div>
    </div>
  );
}

export default Register;