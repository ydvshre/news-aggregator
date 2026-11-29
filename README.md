# Personalized News Aggregator

A full-stack personalized news aggregation web application built with **React**, **Node.js/Express**, and **MongoDB**. It consolidates news feeds into a unified schema, supports infinite scrolling and category filtering, persists user reading history and bookmarks, provides a 3-bullet AI summarization engine, and includes two conversational chatbot assistants.

## Key Features

- **Unified News Aggregation Pipeline:** Fetches external news articles (with a built-in fallback dataset) on the server and normalizes differing fields into a consistent card schema (`id`, `title`, `description`, `content`, `url`, `imageUrl`, `source`, `category`, `publishedAt`).
- **Sticky Category Tabs & Infinite Scroll Feed:** Filter articles across **Tech**, **Finance**, **Global**, and **Sports** from a sticky top navigation bar while loading subsequent pages dynamically on scroll via `IntersectionObserver`.
- **Reading Mode & Persistent Library:** Clicking any card opens a modal view with the full article body plus **Add to History** and **Bookmark** actions persisted per user in MongoDB (`UserState` model, with an in-memory fallback when offline).
- **3-Bullet Summarization Engine:** Clicking **Summarize** on any article card triggers `/api/summarize` on the backend to condense the article into 3 concise bullet points directly inside the card.
- **Two Chatbot-Inspired Assistants:**
  1. **In-Modal Article Q&A Assistant (`/api/chat/article`):** Allows readers to ask follow-up questions scoped to the currently open article.
  2. **Feed & Library Chatbot Assistant (`/api/chat/assistant`):** Lets users switch categories (`Tech`, `Finance`, `Global`, `Sports`), search loaded stories by keyword, or inspect their saved bookmarks and reading history via natural-language prompts.

## Project Structure

```text
news-aggregator/
├── .env.example
├── backend/
│   ├── package.json
│   ├── server.js
│   └── src/
│       ├── models/
│       │   └── UserState.js
│       ├── routes/
│       │   └── newsRoutes.js
│       └── services/
│           ├── chatService.js
│           ├── newsService.js
│           └── summarizerService.js
└── frontend/
    ├── index.html
    ├── package.json
    └── src/
        ├── App.jsx
        ├── main.jsx
        └── components/
            ├── ArticleCard.jsx
            ├── CategoryTabs.jsx
            ├── FeedAssistantChat.jsx
            └── ReadingModal.jsx
