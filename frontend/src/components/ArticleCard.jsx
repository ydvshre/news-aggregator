import React, { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ArticleCard({ article, onOpenModal, isBookmarked }) {
  const [bullets, setBullets] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  async function handleSummarize(e) {
    e.stopPropagation();

    if (bullets) {
      setBullets(null);
      return;
    }

    setLoadingSummary(true);
    setSummaryError("");
    try {
      const res = await fetch(`${API_BASE}/api/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: article.title,
          text: article.content || article.description
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to summarize");
      setBullets(data.bullets.slice(0, 3));
    } catch (err) {
      setSummaryError(err.message);
    } finally {
      setLoadingSummary(false);
    }
  }

  return (
    <article
      onClick={() => onOpenModal(article)}
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        overflow: "hidden",
        background: "#ffffff",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        paddingBottom: "14px"
      }}
    >
      <img
        src={article.imageUrl}
        alt={article.title}
        style={{ width: "100%", height: "180px", objectFit: "cover" }}
      />
      <div style={{ padding: "0 14px", display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#4b5563" }}>
        <span>
          <strong style={{ color: "#1d4ed8" }}>{article.source}</strong> • {new Date(article.publishedAt).toLocaleString()}
        </span>
        {isBookmarked && <span style={{ fontWeight: 700, color: "#047857" }}>Saved</span>}
      </div>
      <h2 style={{ margin: 0, padding: "0 14px", fontSize: "18px", lineHeight: 1.35 }}>
        {article.title}
      </h2>

      {bullets ? (
        <ul style={{ margin: "0 14px", paddingLeft: "20px", color: "#1f2937", lineHeight: 1.5 }}>
          {bullets.map((point, idx) => (
            <li key={idx} style={{ marginBottom: "4px" }}>
              {point}
            </li>
          ))}
        </ul>
      ) : (
        <p style={{ margin: "0 14px", color: "#4b5563", fontSize: "14px", lineHeight: 1.5 }}>
          {article.description}
        </p>
      )}

      {summaryError && (
        <p style={{ margin: "0 14px", color: "#dc2626", fontSize: "13px" }}>{summaryError}</p>
      )}

      <div style={{ padding: "0 14px", marginTop: "auto", display: "flex", gap: "10px" }}>
        <button
          type="button"
          onClick={handleSummarize}
          disabled={loadingSummary}
          style={{
            padding: "7px 12px",
            borderRadius: "8px",
            border: "1px solid #111827",
            background: bullets ? "#eef2ff" : "#111827",
            color: bullets ? "#111827" : "#ffffff",
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          {loadingSummary ? "Summarizing..." : bullets ? "Show Preview" : "Summarize"}
        </button>
      </div>
    </article>
  );
}