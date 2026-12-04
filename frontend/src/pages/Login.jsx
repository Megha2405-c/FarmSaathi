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
const handleLogin = async (e) => {
  e.preventDefault();

  setError("");
  setLoading(true);

  try {
    const response = await axios.post(
      `${API}/login`,
      {
        email: email.trim().toLowerCase(),
        password
      }
    );

    // Save authentication details
    localStorage.setItem("token", response.data.token);

    localStorage.setItem(
      "user",
      JSON.stringify(response.data.user)
    );

    // Update application login state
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