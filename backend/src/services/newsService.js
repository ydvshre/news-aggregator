const CATEGORIES = ["Tech", "Finance", "Global", "Sports"];

const FALLBACK_ARTICLES = [
  {
    id: "tech-1",
    title: "Edge AI Runtimes Cut Latency in Browser and Mobile Apps",
    description:
      "Developers are shifting lightweight inference closer to the client to reduce round-trip delays and protect user privacy. Quantized models now run smoothly on mid-range devices while keeping heavy reasoning in the cloud. Teams report faster interactive features without inflating infrastructure bills.",
    content:
      "Developers are shifting lightweight inference closer to the client to reduce round-trip delays and protect user privacy. Quantized models now run smoothly on mid-range devices while keeping heavy reasoning in the cloud. Teams report faster interactive features without inflating infrastructure bills. Engineering leads caution that model versioning and telemetry remain critical in production.",
    url: "https://example.com/edge-ai-runtimes",
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=60",
    source: "TechWire",
    category: "Tech",
    publishedAt: "2026-11-29T08:30:00Z"
  },
  {
    id: "fin-1",
    title: "Central Banks Signal Measured Rate Path Amid Cooling Inflation",
    description:
      "Policy makers emphasized data-dependent decisions as core inflation trends lower across major economies. Equity markets reacted positively to clearer forward guidance while bond yields stabilized. Analysts expect corporate treasury teams to favor short-duration liquidity.",
    content:
      "Policy makers emphasized data-dependent decisions as core inflation trends lower across major economies. Equity markets reacted positively to clearer forward guidance while bond yields stabilized. Analysts expect corporate treasury teams to favor short-duration liquidity. Currency volatility remains moderate ahead of upcoming trade reports.",
    url: "https://example.com/rate-path-inflation",
    imageUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=60",
    source: "MarketPulse",
    category: "Finance",
    publishedAt: "2026-11-29T07:45:00Z"
  },
  {
    id: "glob-1",
    title: "Cross-Border Grid Interconnects Expand Clean Power Sharing",
    description:
      "Regional energy corridors are linking solar and wind generation across neighboring grids to balance peak demand. Transmission upgrades aim to cut curtailment during high-output midday hours. Governments are co-investing in smart metering and grid storage.",
    content:
      "Regional energy corridors are linking solar and wind generation across neighboring grids to balance peak demand. Transmission upgrades aim to cut curtailment during high-output midday hours. Governments are co-investing in smart metering and grid storage. Regulators highlighted cross-border tariff rules as the next milestone.",
    url: "https://example.com/clean-grid-interconnects",
    imageUrl: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=800&q=60",
    source: "WorldBrief",
    category: "Global",
    publishedAt: "2026-11-29T06:15:00Z"
  },
  {
    id: "spo-1",
    title: "Data-Driven Tactical Pressing Shapes This Season's Title Race",
    description:
      "Coaches are pairing wearable load metrics with high-intensity pressing triggers to sustain pace late in matches. Squad rotation has kept key starters fresh through congested fixture schedules. Analysts note set-piece routines are deciding tight knockouts.",
    content:
      "Coaches are pairing wearable load metrics with high-intensity pressing triggers to sustain pace late in matches. Squad rotation has kept key starters fresh through congested fixture schedules. Analysts note set-piece routines are deciding tight knockouts. Youth academy graduates have also stepped up when injuries hit.",
    url: "https://example.com/tactical-pressing-season",
    imageUrl: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=800&q=60",
    source: "PitchSide",
    category: "Sports",
    publishedAt: "2026-11-29T05:00:00Z"
  }
];

// Normalizes external API articles (e.g., GNews / NewsAPI) into one schema
function normalizeArticle(raw, index, category) {
  const title = raw.title || "Untitled Story";
  const body = raw.content || raw.description || title;
  return {
    id: raw.id || Buffer.from(`${category}-${title}-${index}`).toString("base64url").slice(0, 18),
    title,
    description: raw.description || body.slice(0, 180),
    content: body,
    url: raw.url || "#",
    imageUrl:
      raw.image ||
      raw.urlToImage ||
      "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=60",
    source: raw.source?.name || raw.source || "Wire Feed",
    category,
    publishedAt: raw.publishedAt || new Date().toISOString()
  };
}

export async function getNormalizedNews({ category = "Tech", page = 1, limit = 6 }) {
  const safeCategory = CATEGORIES.includes(category) ? category : "Tech";
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(20, Math.max(1, Number.parseInt(limit, 10) || 6));

  let normalized = [];
  const gnewsKey = process.env.GNEWS_API_KEY;

  if (gnewsKey) {
    try {
      const topicMap = {
        Tech: "technology",
        Finance: "business",
        Global: "world",
        Sports: "sports"
      };
      const endpoint = `https://gnews.io/api/v4/top-headlines?topic=${topicMap[safeCategory]}&lang=en&max=10&page=${safePage}&apikey=${gnewsKey}`;
      const res = await fetch(endpoint);
      if (res.ok) {
        const data = await res.json();
        normalized = (data.articles || []).map((item, idx) =>
          normalizeArticle(item, idx, safeCategory)
        );
      }
    } catch {
      // Fall back cleanly if network or API quota fails
    }
  }

  if (normalized.length === 0) {
    const basePool = FALLBACK_ARTICLES.filter((a) => a.category === safeCategory);
    const sourcePool = basePool.length > 0 ? basePool : FALLBACK_ARTICLES;
    // Synthesize paged items so infinite scroll stays testable offline/without quota
    const totalAvailable = 18;
    const start = (safePage - 1) * safeLimit;
    const end = Math.min(start + safeLimit, totalAvailable);

    for (let i = start; i < end; i++) {
      const template = sourcePool[i % sourcePool.length];
      const variantNum = Math.floor(i / sourcePool.length) + 1;
      normalized.push(
        normalizeArticle(
          {
            ...template,
            id: `${safeCategory.toLowerCase()}-${i + 1}`,
            title:
              variantNum === 1
                ? template.title
                : `${template.title} (Update #${variantNum})`
          },
          i,
          safeCategory
        )
      );
    }

    return {
      category: safeCategory,
      page: safePage,
      limit: safeLimit,
      articles: normalized,
      hasMore: end < totalAvailable
    };
  }

  return {
    category: safeCategory,
    page: safePage,
    limit: safeLimit,
    articles: normalized.slice(0, safeLimit),
    hasMore: normalized.length >= safeLimit && safePage < 3
  };
}