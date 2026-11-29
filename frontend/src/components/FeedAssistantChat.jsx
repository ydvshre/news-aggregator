import React, { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function FeedAssistantChat({
  articles,
  bookmarks,
  history,
  onSelectCategory,
  onOpenArticle
}) {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(
    "Ask me to switch to Tech, Finance, Global, or Sports, or check your bookmarks and history."
  );
  const [matches, setMatches] = useState([]);
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || sending) return;
    setSending(true);

    try {
      const res = await fetch(`${API_BASE}/api/chat/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed, articles, bookmarks, history })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Assistant request failed");

      setReply(data.reply);
      setMatches(Array.isArray(data.matchedArticles) ? data.matchedArticles : []);
      if (data.suggestedCategory) {
        onSelectCategory(data.suggestedCategory);
      }
      setPrompt("");
    } catch (err) {
      setReply(`Error: ${err.message}`);
    } finally {
      setSending(false);
    }
  }

  return (
    <section
      style={{
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        padding: "14px 16px",
        marginBottom: "18px"
      }}
    >
      <div style={{ fontSize: "14px", fontWeight: 700, marginBottom: "6px" }}>
        Feed & Library Chatbot Assistant
      </div>
      <p style={{ margin: "0 0 10px 0", fontSize: "13px", color: "#374151" }}>{reply}</p>

      {matches.length > 0 && (
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
          {matches.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenArticle(item)}
              style={{
                padding: "5px 10px",
                fontSize: "12px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                background: "#f9fafb",
                cursor: "pointer"
              }}
            >
              Open: {item.title.slice(0, 42)}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px" }}>
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder='e.g. "Show Finance news", "My bookmarks", or "My history"'
          style={{ flex: 1, padding: "8px 12px", borderRadius: "8px", border: "1px solid #d1d5db" }}
        />
        <button
          type="submit"
          disabled={sending}
          style={{
            padding: "8px 16px",
            borderRadius: "8px",
            border: "none",
            background: "#1d4ed8",
            color: "#ffffff",
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          {sending ? "Thinking..." : "Send"}
        </button>
      </form>
    </section>
  );
}