import React, { useState, useEffect } from "react";
import { Routes, Route, Link, useNavigate, Navigate } from "react-router-dom";
import AuthPage from "./components/Auth/AuthPage";
import IdentityDashboard from "./components/Dashboard/IdentityDashboard";
import InteractionForm from "./components/Interactions/InteractionForm";
import SimulationPanel from "./components/Simulation/SimulationPanel";

function Nav({ onLogout }) {
  return (
    <nav>
      <span className="logo">🧠 DBIP</span>
      <Link to="/dashboard">Dashboard</Link>
      <Link to="/interact">Add Interaction</Link>
      <Link to="/simulate">Simulate</Link>
      <button className="btn-danger" style={{ padding: "6px 14px" }} onClick={onLogout}>
        Logout
      </button>
    </nav>
  );
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const navigate = useNavigate();

  const handleLogin = (t) => {
    localStorage.setItem("token", t);
    setToken(t);
    navigate("/dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    navigate("/");
  };

  if (!token) {
    return (
      <Routes>
        <Route path="*" element={<AuthPage onLogin={handleLogin} />} />
      </Routes>
    );
  }

  return (
    <>
      <Nav onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<IdentityDashboard />} />
        <Route path="/interact" element={<InteractionForm />} />
        <Route path="/simulate" element={<SimulationPanel />} />
      </Routes>
    </>
  );
}
