import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";

const CATEGORIES = ["Electronics", "Clothing", "Food", "Sports", "Books", "Beauty"];

export default function InteractionForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    category: "Electronics",
    price_range: "medium",
    brand_preference: "branded",
    decision_time: 10,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const { data } = await api.post("/interactions/", {
        ...form,
        decision_time: Number(form.decision_time),
      });
      setResult(data.updated_identity);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to submit");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1>Add Interaction</h1>
      <p style={{ marginBottom: 24 }}>
        Simulate a micro-interaction — like browsing a product. Your identity updates instantly.
      </p>

      <div className="card" style={{ maxWidth: 480 }}>
        <form onSubmit={submit}>
          <label>Product Category</label>
          <select name="category" value={form.category} onChange={update}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>

          <label>Price Range</label>
          <select name="price_range" value={form.price_range} onChange={update}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <label>Brand Preference</label>
          <select name="brand_preference" value={form.brand_preference} onChange={update}>
            <option value="branded">Branded</option>
            <option value="generic">Generic</option>
          </select>

          <label>Decision Time (seconds): {form.decision_time}s</label>
          <input
            type="range" name="decision_time"
            min="1" max="40" value={form.decision_time}
            onChange={update}
            style={{ padding: 0, border: "none", background: "transparent" }}
          />
          <p style={{ fontSize: 12, marginTop: 4 }}>
            {form.decision_time < 10 ? "⚡ Fast decision" : form.decision_time > 20 ? "🐢 Slow decision" : "⚖️ Balanced"}
          </p>

          {error && <p style={{ color: "#f87171", marginTop: 12 }}>{error}</p>}

          <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: 20 }} disabled={loading}>
            {loading ? "Submitting..." : "Submit Interaction"}
          </button>
        </form>
      </div>

      {/* Show updated identity after submission */}
      {result && (
        <div className="card" style={{ maxWidth: 480, marginTop: 16, borderLeft: "3px solid #22c55e" }}>
          <h2 style={{ color: "#22c55e", marginBottom: 12 }}>✅ Identity Updated</h2>
          <p><strong>Price Sensitivity:</strong> {result.price_sensitivity}</p>
          <p><strong>Brand Preference:</strong> {result.brand_preference}</p>
          <p><strong>Decision Style:</strong> {result.decision_style}</p>
          <p><strong>Interests:</strong> {result.category_interests?.join(", ") || "—"}</p>
          <button
            className="btn-primary"
            style={{ marginTop: 16 }}
            onClick={() => navigate("/dashboard")}
          >
            View Full Dashboard →
          </button>
        </div>
      )}
    </div>
  );
}
