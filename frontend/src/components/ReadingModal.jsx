import React, { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ReadingModal({
  article,
  onClose,
  onAddHistory,
  onToggleBookmark,
  isBookmarked
}) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    setQuestion("");
    setMessages([]);
  }, [article?.id]);

  if (!article) return null;

  async function handleAskQuestion(e) {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || asking) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setQuestion("");
    setAsking(true);

    try {
      const res = await fetch(`${API_BASE}/api/chat/article`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ article, question: trimmed })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to answer");
      setMessages((prev) => [...prev, { role: "bot", text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "bot", text: `Error: ${err.message}` }]);
    } finally {
      setAsking(false);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(17, 24, 39, 0.65)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 50
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#ffffff",
          borderRadius: "14px",
          maxWidth: "680px",
          width: "100%",
          maxHeight: "88vh",
          overflowY: "auto",
          padding: "24px"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
          <span style={{ fontSize: "13px", fontWeight: 700, color: "#1d4ed8" }}>
            {article.source} • {article.category}
          </span>
          <button type="button" onClick={onClose} style={{ cursor: "pointer", padding: "4px 10px" }}>
            Close
          </button>
        </div>

        <h2 style={{ marginTop: "10px", marginBottom: "12px" }}>{article.title}</h2>
        <img
          src={article.imageUrl}
          alt={article.title}
          style={{ width: "100%", maxHeight: "240px", objectFit: "cover", borderRadius: "8px" }}
        />

        <p style={{ marginTop: "16px", lineHeight: 1.65, color: "#1f2937" }}>
          {article.content}
        </p>

        <div style={{ display: "flex", gap: "10px", marginTop: "18px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => onAddHistory(article)}
            style={{ padding: "8px 14px", borderRadius: "8px", cursor: "pointer" }}
          >
            Add to History
          </button>
          <button
            type="button"
            onClick={() => onToggleBookmark(article)}
            style={{ padding: "8px 14px", borderRadius: "8px", cursor: "pointer" }}
          >
            {isBookmarked ? "Bookmarked" : "Bookmark"}
          </button>
        </div>

        <section
          style={{
            marginTop: "22px",
            paddingTop: "16px",
            borderTop: "1px solid #e5e7eb"
          }}
        >
          <h3 style={{ margin: "0 0 10px 0", fontSize: "15px" }}>Ask About This Article</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "10px" }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  padding: "8px 12px",
                  borderRadius: "8px",
                  background: m.role === "user" ? "#eff6ff" : "#f3f4f6",
                  fontSize: "13px",
                  lineHeight: 1.45
                }}
              >
                <strong>{m.role === "user" ? "You: " : "Assistant: "}</strong>
                {m.text}
              </div>
            ))}
          </div>
          <form onSubmit={handleAskQuestion} style={{ display: "flex", gap: "8px" }}>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a follow-up question about this story..."
              style={{ flex: 1, padding: "8px 12px", borderRadius: "8px", border: "1px solid #d1d5db" }}
            />
            <button
              type="submit"
              disabled={asking}
              style={{ padding: "8px 14px", borderRadius: "8px", border: "none", background: "#111827", color: "#fff", cursor: "pointer" }}
            >
              {asking ? "Asking..." : "Ask"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}