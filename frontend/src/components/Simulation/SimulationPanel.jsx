import React, { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import api from "../../api/client";

const CATEGORIES = ["Electronics", "Clothing", "Food", "Sports", "Books", "Beauty"];
const PIE_COLORS = { Like: "#22c55e", Neutral: "#f59e0b", Dislike: "#ef4444" };

export default function SimulationPanel() {
  const [form, setForm] = useState({
    product_name: "",
    product_category: "Electronics",
    price_tier: "medium",
    is_branded: true,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: val });
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const { data } = await api.post("/simulation/", form);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Simulation failed");
    } finally {
      setLoading(false);
    }
  };

  const pieData = result
    ? [
        { name: "Like",    value: result.summary.like    },
        { name: "Neutral", value: result.summary.neutral },
        { name: "Dislike", value: result.summary.dislike },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <div className="page">
      <h1>Company Simulation</h1>
      <p style={{ marginBottom: 24 }}>
        Enter a product and see how the user base would respond based on their behavioral identities.
      </p>

      <div className="card" style={{ maxWidth: 480 }}>
        <form onSubmit={submit}>
          <label>Product Name</label>
          <input name="product_name" value={form.product_name} onChange={update} required placeholder="e.g. Sony WH-1000XM5" />

          <label>Category</label>
          <select name="product_category" value={form.product_category} onChange={update}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>

          <label>Price Tier</label>
          <select name="price_tier" value={form.price_tier} onChange={update}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 16 }}>
            <input
              type="checkbox" name="is_branded"
              checked={form.is_branded} onChange={update}
              style={{ width: "auto", margin: 0 }}
            />
            Branded Product
          </label>

          {error && <p style={{ color: "#f87171", marginTop: 12 }}>{error}</p>}

          <button type="submit" className="btn-success" style={{ width: "100%", marginTop: 20 }} disabled={loading}>
            {loading ? "Simulating..." : "Run Simulation"}
          </button>
        </form>
      </div>

      {result && (
        <>
          <div className="grid-2" style={{ marginTop: 24 }}>
            {/* Summary pie */}
            <div className="card">
              <h2>Response Distribution — {result.product}</h2>
              <p style={{ marginBottom: 8 }}>Across {result.summary.total_users} users</p>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={PIE_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#1e293b", border: "none" }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Summary counts */}
            <div className="card">
              <h2>Summary</h2>
              {[
                { label: "Would Like",    value: result.summary.like,    cls: "green" },
                { label: "Neutral",       value: result.summary.neutral, cls: "yellow" },
                { label: "Would Dislike", value: result.summary.dislike, cls: "red" },
              ].map(({ label, value, cls }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                  <span>{label}</span>
                  <span className={`badge ${cls}`}>{value} users</span>
                </div>
              ))}
            </div>
          </div>

          {/* Per-user breakdown */}
          <div className="card" style={{ marginTop: 8 }}>
            <h2>Per-User Breakdown</h2>
            {result.results.map((r) => (
              <div key={r.user} style={{ borderBottom: "1px solid #334155", padding: "12px 0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{r.user}</strong>
                  <span className={`badge ${r.verdict === "Like" ? "green" : r.verdict === "Dislike" ? "red" : "yellow"}`}>
                    {r.verdict} ({r.score}/100)
                  </span>
                </div>
                <ul style={{ marginTop: 6, paddingLeft: 16 }}>
                  {r.reasons.map((reason, i) => (
                    <li key={i} style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{reason}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
