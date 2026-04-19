import React, { useEffect, useState } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
} from "recharts";
import api from "../../api/client";

// Map identity values to numeric scores for radar chart
const PRICE_SCORE  = { High: 90, Medium: 50, Low: 20 };
const BRAND_SCORE  = { Branded: 80, Generic: 30, Neutral: 50 };
const SPEED_SCORE  = { Fast: 90, Balanced: 50, Slow: 20 };

const BADGE_COLOR = {
  High: "red", Medium: "yellow", Low: "green",
  Branded: "blue", Generic: "green", Neutral: "yellow",
  Fast: "green", Balanced: "yellow", Slow: "red",
};

export default function IdentityDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const { data: d } = await api.get("/identity/");
      setData(d);
    } catch {
      setError("Failed to load identity");
    }
  };

  useEffect(() => { load(); }, []);

  if (error) return <div className="page"><p style={{ color: "#f87171" }}>{error}</p></div>;
  if (!data)  return <div className="page"><p>Loading...</p></div>;

  const { identity, username, total_interactions } = data;

  const radarData = [
    { attr: "Price Sensitivity", value: PRICE_SCORE[identity.price_sensitivity] ?? 50 },
    { attr: "Brand Preference",  value: BRAND_SCORE[identity.brand_preference]  ?? 50 },
    { attr: "Decision Speed",    value: SPEED_SCORE[identity.decision_style]    ?? 50 },
  ];

  const categoryData = (identity.category_interests || []).map((c, i) => ({
    name: c, value: 100 - i * 20,
  }));

  const COLORS = ["#3b82f6", "#22c55e", "#f59e0b"];

  return (
    <div className="page">
      <h1>Welcome, {username}</h1>
      <p style={{ marginBottom: 24 }}>
        Your behavioral identity — built from {total_interactions} interaction{total_interactions !== 1 ? "s" : ""}.
        It updates every time you submit a new interaction.
      </p>

      {/* Attribute cards */}
      <div className="grid-2">
        {[
          { label: "Price Sensitivity", value: identity.price_sensitivity },
          { label: "Brand Preference",  value: identity.brand_preference  },
          { label: "Decision Style",    value: identity.decision_style    },
        ].map(({ label, value }) => (
          <div className="card" key={label}>
            <p style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>{label}</p>
            <span className={`badge ${BADGE_COLOR[value] || ""}`} style={{ fontSize: 16 }}>
              {value}
            </span>
          </div>
        ))}

        <div className="card">
          <p style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>Category Interests</p>
          {identity.category_interests?.length
            ? identity.category_interests.map((c) => (
                <span key={c} className="badge blue">{c}</span>
              ))
            : <span className="badge">None yet</span>}
        </div>
      </div>

      {/* Charts */}
      <div className="grid-2" style={{ marginTop: 24 }}>
        <div className="card">
          <h2>Behavioral Radar</h2>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="attr" tick={{ fill: "#94a3b8", fontSize: 11 }} />
              <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {categoryData.length > 0 && (
          <div className="card">
            <h2>Top Categories</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData}>
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: "#1e293b", border: "none" }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <p style={{ marginTop: 16, fontSize: 12 }}>
        Last updated: {new Date(identity.last_updated).toLocaleString()}
      </p>
    </div>
  );
}
