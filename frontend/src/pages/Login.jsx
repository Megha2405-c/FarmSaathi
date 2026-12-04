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
      const response = await axios.post(`${API_URL}/login`, {
        email,
        password
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      onLogin(response.data.user);
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-container">

        {/* LEFT FARMER PANEL */}
        <div className="login-visual">

          <div className="login-brand">
            <div className="login-brand-icon">
              <Sprout size={30} />
            </div>

            <div>
              <h2>FarmSaathi</h2>
              <p>Smart Farming Platform</p>
            </div>
          </div>

          <div className="farmer-image-container">
            <img
              src="/farmer.png"
              alt="Indian farmer standing in a green agricultural field"
              className="farmer-image"
            />

            <div className="farmer-overlay">
              <span>GROW SMARTER WITH FARM SAATHI</span>
              <h1>Empowering Farmers, Growing Futures.</h1>
              <p>
                Your intelligent farming companion for better
                decisions and healthier harvests.
              </p>
            </div>
          </div>

          <div className="login-benefits">

            <div>
              <Sprout size={25} />
              <span>AI Crop Planning</span>
            </div>

            <div>
              <CloudSun size={25} />
              <span>Weather Updates</span>
            </div>

            <div>
              <TrendingUp size={25} />
              <span>Market Prices</span>
            </div>

          </div>

        </div>

        {/* RIGHT LOGIN PANEL */}
        <div className="login-form-panel">

          <div className="login-welcome-icon">
            <Sprout size={35} />
          </div>

          <h1>Welcome to FarmSaathi</h1>

          <p className="login-subtitle">
            Sign in to manage your smart farming activities.
          </p>

          <form onSubmit={handleLogin}>

            <label>Email Address</label>

            <div className="login-input">
              <Mail size={20} />

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label>Password</label>

            <div className="login-input">
              <Lock size={20} />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && (
              <div className="auth-error">{error}</div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              <LogIn size={20} />
              {loading ? "Signing in..." : "Login"}
            </button>

          </form>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <p className="login-register">
            Don't have an account?

            <button type="button" onClick={onRegister}>
              Register here
            </button>
          </p>

          <div className="login-footer">
            © 2026 FarmSaathi · Smart Farming for a Better Tomorrow
          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;