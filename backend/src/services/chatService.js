const CATEGORIES = ["Tech", "Finance", "Global", "Sports"];

export function answerArticleQuestion({ article, question }) {
  const q = String(question || "").trim();
  const title = article?.title || "this article";
  const body = String(article?.content || article?.description || "").trim();

  if (!q) {
    return { reply: "Ask a specific question about this article (e.g., key takeaway, impact, or summary)." };
  }

  const sentences = body
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const keywords = q
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 3);

  const scored = sentences.map((s) => {
    const lower = s.toLowerCase();
    const score = keywords.reduce((acc, kw) => acc + (lower.includes(kw) ? 1 : 0), 0);
    return { s, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const topMatch = scored[0]?.score > 0 ? scored[0].s : sentences[0] || title;
  const secondMatch =
    scored[1]?.score > 0 && scored[1].s !== topMatch ? ` ${scored[1].s}` : "";

  return {
    reply: `Regarding "${title}": ${topMatch}${secondMatch}`.slice(0, 420)
  };
}

export function runFeedAssistant({ prompt, articles = [], bookmarks = [], history = [] }) {
  const text = String(prompt || "").trim();
  const lower = text.toLowerCase();

  if (!text) {
    return {
      reply: "Try asking to switch to Tech, Finance, Global, or Sports, or ask for your bookmarks or reading history.",
      suggestedCategory: null,
      matchedArticles: []
    };
  }

  let suggestedCategory = null;
  for (const cat of CATEGORIES) {
    if (lower.includes(cat.toLowerCase())) {
      suggestedCategory = cat;
      break;
    }
  }

  if (lower.includes("bookmark") || lower.includes("saved")) {
    return {
      reply:
        bookmarks.length > 0
          ? `You have ${bookmarks.length} bookmarked article(s): ${bookmarks
              .slice(0, 3)
              .map((b) => b.title)
              .join(" | ")}.`
          : "You don't have any bookmarked articles yet. Open an article and click Bookmark.",
      suggestedCategory,
      matchedArticles: bookmarks.slice(0, 4)
    };
  }

  if (lower.includes("history") || lower.includes("read") || lower.includes("recent")) {
    return {
      reply:
        history.length > 0
          ? `Your recent reading history has ${history.length} item(s): ${history
              .slice(0, 3)
              .map((h) => h.title)
              .join(" | ")}.`
          : "Your reading history is empty so far. Click any card to log it in history.",
      suggestedCategory,
      matchedArticles: history.slice(0, 4)
    };
  }

  const terms = lower
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !CATEGORIES.map((c) => c.toLowerCase()).includes(w));

  const matched = articles.filter((a) => {
    const hay = `${a.title} ${a.description} ${a.category}`.toLowerCase();
    return terms.some((t) => hay.includes(t));
  });

  if (suggestedCategory && matched.length === 0) {
    return {
      reply: `Switched feed focus to ${suggestedCategory}.`,
      suggestedCategory,
      matchedArticles: []
    };
  }

  if (matched.length > 0) {
    return {
      reply: `Found ${matched.length} matching story(ies)${
        suggestedCategory ? ` and set category to ${suggestedCategory}` : ""
      }: ${matched[0].title}.`,
      suggestedCategory,
      matchedArticles: matched.slice(0, 4)
    };
  }

  return {
    reply: `Showing ${suggestedCategory || "current"} feed. Ask about a topic (Tech, Finance, Global, Sports), keyword, bookmarks, or history.`,
    suggestedCategory,
    matchedArticles: []
  };
}