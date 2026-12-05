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
EyeOff,
Leaf
} from "lucide-react";

import API_URL from "../api";

const API = `${API_URL}/api/auth`;

function Login({ onLogin, onRegister }) {
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [showPassword, setShowPassword] = useState(false);

const handleLogin = async (e) => {
e.preventDefault();

setError("");
setLoading(true);

try {
  const response = await axios.post(`${API}/login`, {
    email: email.trim().toLowerCase(),
    password
  });

  if (!response.data.token || !response.data.user) {
    throw new Error("Invalid login response from server.");
  }

  localStorage.setItem("token", response.data.token);
  localStorage.setItem("user", JSON.stringify(response.data.user));

  onLogin(response.data.user);

} catch (err) {
  console.error("LOGIN ERROR:", err);
  console.error("SERVER RESPONSE:", err.response?.data);

  setError(
    err.response?.data?.message ||
    err.message ||
    "Login failed. Please try again."
  );

} finally {
  setLoading(false);
}

};

return (
<div className="login-page">

  <div className="login-container">

    {/* LEFT IMAGE SECTION */}
    <div className="login-visual">

      <div className="login-brand">
        <div className="login-brand-icon">
          <Sprout size={30} />
        </div>

        <div>
          <h2>FarmSaathi</h2>
          <p>Your Smart Farming Companion</p>
        </div>
      </div>

      <div className="farmer-image-container">

        <img
          src="/farmer.jpg"
          alt="Farmer working in a green agricultural field"
          className="farmer-image"
        />

        <div className="farmer-overlay">
          <span>WELCOME TO FARM SAATHI</span>

          <h1>
            Growing Together,
            <br />
            Farming Smarter.
          </h1>

          <p>
            Empowering farmers with AI-powered recommendations,
            weather updates and agricultural market insights.
          </p>
        </div>

      </div>

      <div className="login-benefits">
        <div>
          <Sprout size={23} />
          <span>Smart Farming</span>
        </div>

        <div>
          <CloudSun size={23} />
          <span>Weather Updates</span>
        </div>

        <div>
          <TrendingUp size={23} />
          <span>Market Prices</span>
        </div>
      </div>

    </div>

    {/* RIGHT LOGIN SECTION */}
    <div className="login-form-panel">

      <div className="login-welcome-icon">
        <Leaf size={35} />
      </div>

      <h1>Welcome Back!</h1>

      <p className="login-subtitle">
        Login to your FarmSaathi account.
      </p>

      <form onSubmit={handleLogin}>

        <label>Email Address</label>

        <div className="login-input">
          <Mail size={19} />

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <label>Password</label>

        <div className="login-input">
          <Lock size={19} />

          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff size={19} />
            ) : (
              <Eye size={19} />
            )}
          </button>
        </div>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <button
          className="login-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? (
            "Logging in..."
          ) : (
            <>
              <LogIn size={19} />
              Login
            </>
          )}
        </button>

      </form>

      <div className="login-divider">
        OR
      </div>

      <div className="login-register">
        Don't have an account?

        <button
          type="button"
          onClick={onRegister}
        >
          Register here
        </button>
      </div>

      <div className="login-footer">
        © 2026 FarmSaathi | Smart Farming for a Better Future
      </div>

    </div>

  </div>

</div>

);
}

export default Login;