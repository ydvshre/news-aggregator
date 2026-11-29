import React, { useCallback, useEffect, useRef, useState } from "react";
import CategoryTabs from "./components/CategoryTabs";
import ArticleCard from "./components/ArticleCard";
import ReadingModal from "./components/ReadingModal";
import FeedAssistantChat from "./components/FeedAssistantChat";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const USER_ID = "demo-user";

export default function App() {
  const [category, setCategory] = useState("Tech");
  const [articles, setArticles] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [history, setHistory] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);

  const sentinelRef = useRef(null);
  const fetchingRef = useRef(false);

  const loadUserState = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/user/${USER_ID}/state`);
      if (!res.ok) return;
      const data = await res.json();
      setHistory(Array.isArray(data.history) ? data.history : []);
      setBookmarks(Array.isArray(data.bookmarks) ? data.bookmarks : []);
    } catch {
      // Keep local state if offline
    }
  }, []);

  useEffect(() => {
    loadUserState();
  }, [loadUserState]);

  const fetchPage = useCallback(async (targetCategory, targetPage, reset = false) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${API_BASE}/api/news?category=${encodeURIComponent(targetCategory)}&page=${targetPage}&limit=6`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load news");

      setArticles((prev) => {
        if (reset) return data.articles || [];
        const seen = new Set(prev.map((item) => item.id));
        const nextItems = (data.articles || []).filter((item) => !seen.has(item.id));
        return [...prev, ...nextItems];
      });
      setHasMore(Boolean(data.hasMore));
      setPage(targetPage);
    } catch (err) {
      setError(err.message || "Could not reach backend API.");
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    setArticles([]);
    setPage(1);
    setHasMore(true);
    fetchPage(category, 1, true);
  }, [category, fetchPage]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !fetchingRef.current && hasMore) {
          fetchPage(category, page + 1, false);
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [category, page, hasMore, fetchPage]);

  async function handleAddHistory(article) {
    setHistory((prev) => [article, ...prev.filter((item) => item.id !== article.id)]);
    try {
      const res = await fetch(`${API_BASE}/api/user/${USER_ID}/history`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ article })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.history)) setHistory(data.history);
      }
    } catch {
      // Ignore network hiccup
    }
  }

  async function handleToggleBookmark(article) {
    setBookmarks((prev) => {
      const exists = prev.some((item) => item.id === article.id);
      return exists ? prev.filter((item) => item.id !== article.id) : [article, ...prev];
    });
    try {
      const res = await fetch(`${API_BASE}/api/user/${USER_ID}/bookmarks/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ article })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.bookmarks)) setBookmarks(data.bookmarks);
      }
    } catch {
      // Ignore network hiccup
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f3f4f6", color: "#111827", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ background: "#ffffff", padding: "16px 20px", borderBottom: "1px solid #e5e7eb" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <h1 style={{ margin: 0, fontSize: "22px" }}>News Aggregator</h1>
          <div style={{ fontSize: "13px", color: "#4b5563" }}>
            Bookmarks: <strong>{bookmarks.length}</strong> • History: <strong>{history.length}</strong>
          </div>
        </div>
      </header>

      <CategoryTabs activeCategory={category} onSelect={setCategory} />

      <main style={{ maxWidth: "1080px", margin: "0 auto", padding: "20px" }}>
        <FeedAssistantChat
          articles={articles}
          bookmarks={bookmarks}
          history={history}
          onSelectCategory={setCategory}
          onOpenArticle={(art) => {
            handleAddHistory(art);
            setSelectedArticle(art);
          }}
        />

        {error && (
          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "12px", borderRadius: "8px", marginBottom: "16px" }}>
            {error} — Make sure the backend is running on {API_BASE}.
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "18px"
          }}
        >
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              isBookmarked={bookmarks.some((b) => b.id === article.id)}
              onOpenModal={(art) => {
                handleAddHistory(art);
                setSelectedArticle(art);
              }}
            />
          ))}
        </div>

        <div ref={sentinelRef} style={{ padding: "24px", textAlign: "center", color: "#4b5563" }}>
          {loading ? "Loading articles..." : hasMore ? "Scroll for more stories" : "No more articles in this category"}
        </div>
      </main>

      <ReadingModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
        onAddHistory={handleAddHistory}
        onToggleBookmark={handleToggleBookmark}
        isBookmarked={Boolean(selectedArticle && bookmarks.some((b) => b.id === selectedArticle.id))}
      />
    </div>
  );
}