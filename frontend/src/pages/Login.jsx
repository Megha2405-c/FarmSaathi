const handleLogin = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    const response = await axios.post(`${API}/login`, {
      email,
      password
    });

    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));

    onLogin(response.data.user);

  } catch (err) {
    console.error("Login error:", err.response?.data || err.message);

    setError(
      err.response?.data?.message || "Login failed. Please try again."
    );
  } finally {
    setLoading(false);
  }
};