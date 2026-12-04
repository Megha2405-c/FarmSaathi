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
      const response = await axios.post(`${API}/login`, {
        email: email.trim().toLowerCase(),
        password
      });

      if (!response.data.token || !response.data.user) {
        throw new Error("Invalid login response from server.");
      }

      localStorage.setItem("token", response.data.token);

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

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
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">
          <Sprout size={35} />
        </div>

        <h1>Welcome Back!</h1>

        <p>
          Login to your FarmSaathi account.
        </p>

        <form onSubmit={handleLogin}>

          <label>Email Address</label>

          <div className="auth-input">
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

          <div className="auth-input">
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
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              style={{
                border: "none",
                background: "transparent",
                display: "flex",
                alignItems: "center",
                padding: "4px"
              }}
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
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              "Logging in..."
            ) : (
              <>
                <LogIn size={18} />
                Login
              </>
            )}
          </button>

        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onRegister}
          >
            Register here
          </button>
        </p>

        <div className="login-features">
          <div>
            <Sprout size={17} />
            <span>Smart Farming</span>
          </div>

          <div>
            <CloudSun size={17} />
            <span>Weather Updates</span>
          </div>

          <div>
            <TrendingUp size={17} />
            <span>Market Prices</span>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;