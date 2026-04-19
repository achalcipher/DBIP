import React, { useState } from "react";
import api from "../../api/client";

export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(endpoint, form);
      onLogin(data.access_token);
    } catch (err) {
      // Show the real error — network, CORS, or server message
      if (!err.response) {
        setError("Cannot reach server. Is the backend running on port 8000?");
      } else {
        setError(err.response?.data?.detail || `Error ${err.response.status}: ${err.response.statusText}`);
      }
      console.error("Auth error:", err.response || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
      <div className="card" style={{ width: 380 }}>
        <h1 style={{ textAlign: "center", marginBottom: 4 }}>🧠 DBIP</h1>
        <p style={{ textAlign: "center", marginBottom: 24 }}>Digital Behavioral Identity Platform</p>

        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {["login", "register"].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{ flex: 1, background: mode === m ? "#3b82f6" : "#334155", color: "#fff" }}
            >
              {m === "login" ? "Login" : "Register"}
            </button>
          ))}
        </div>

        <form onSubmit={submit}>
          {mode === "register" && (
            <>
              <label>Username</label>
              <input name="username" value={form.username} onChange={update} required />
            </>
          )}
          <label>Email</label>
          <input name="email" type="email" value={form.email} onChange={update} required />
          <label>Password</label>
          <input name="password" type="password" value={form.password} onChange={update} required />

          {error && <p style={{ color: "#f87171", marginTop: 12 }}>{error}</p>}

          <button
            type="submit"
            className="btn-primary"
            style={{ width: "100%", marginTop: 20 }}
            disabled={loading}
          >
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 16, fontSize: 12 }}>
          Demo accounts: alice@demo.com / bob@demo.com — password: <strong>password123</strong>
        </p>
      </div>
    </div>
  );
}
