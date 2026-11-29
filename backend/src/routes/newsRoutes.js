import { Router } from "express";
import mongoose from "mongoose";
import { getNormalizedNews } from "../services/newsService.js";
import { generateThreeBulletSummary } from "../services/summarizerService.js";
import { answerArticleQuestion, runFeedAssistant } from "../services/chatService.js";
import { UserState } from "../models/UserState.js";

const router = Router();
const memoryStore = new Map();

function getMemoryUser(userId) {
  if (!memoryStore.has(userId)) {
    memoryStore.set(userId, { userId, history: [], bookmarks: [] });
  }
  return memoryStore.get(userId);
}

function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

router.get("/news", async (req, res, next) => {
  try {
    const { category, page, limit } = req.query;
    const payload = await getNormalizedNews({ category, page, limit });
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

router.post("/summarize", async (req, res, next) => {
  try {
    const { title, text } = req.body || {};
    if (!title && !text) {
      return res.status(400).json({ error: "Provide 'title' or 'text' to summarize." });
    }
    const bullets = await generateThreeBulletSummary({ title, text });
    res.json({ bullets });
  } catch (err) {
    next(err);
  }
});

router.get("/user/:userId/state", async (req, res, next) => {
  try {
    const userId = String(req.params.userId || "demo-user").trim();
    if (isDbConnected()) {
      const doc =
        (await UserState.findOne({ userId }).lean()) ||
        (await UserState.create({ userId, history: [], bookmarks: [] })).toObject();
      return res.json({ history: doc.history || [], bookmarks: doc.bookmarks || [], storage: "mongodb" });
    }
    const mem = getMemoryUser(userId);
    res.json({ history: mem.history, bookmarks: mem.bookmarks, storage: "memory-fallback" });
  } catch (err) {
    next(err);
  }
});

router.post("/user/:userId/history", async (req, res, next) => {
  try {
    const userId = String(req.params.userId || "demo-user").trim();
    const { article } = req.body || {};
    if (!article?.id || !article?.title) {
      return res.status(400).json({ error: "Valid article with id and title is required." });
    }

    if (isDbConnected()) {
      const doc = await UserState.findOneAndUpdate(
        { userId },
        {
          $pull: { history: { id: article.id } }
        },
        { upsert: true, new: true }
      );
      doc.history.unshift({ ...article, savedAt: new Date() });
      doc.history = doc.history.slice(0, 50);
      await doc.save();
      return res.json({ history: doc.history, bookmarks: doc.bookmarks, storage: "mongodb" });
    }

    const mem = getMemoryUser(userId);
    mem.history = [{ ...article, savedAt: new Date().toISOString() }, ...mem.history.filter((h) => h.id !== article.id)].slice(0, 50);
    res.json({ history: mem.history, bookmarks: mem.bookmarks, storage: "memory-fallback" });
  } catch (err) {
    next(err);
  }
});

router.post("/user/:userId/bookmarks/toggle", async (req, res, next) => {
  try {
    const userId = String(req.params.userId || "demo-user").trim();
    const { article } = req.body || {};
    if (!article?.id || !article?.title) {
      return res.status(400).json({ error: "Valid article with id and title is required." });
    }

    if (isDbConnected()) {
      let doc = await UserState.findOne({ userId });
      if (!doc) {
        doc = await UserState.create({ userId, history: [], bookmarks: [] });
      }
      const exists = doc.bookmarks.some((b) => b.id === article.id);
      doc.bookmarks = exists
        ? doc.bookmarks.filter((b) => b.id !== article.id)
        : [{ ...article, savedAt: new Date() }, ...doc.bookmarks];
      await doc.save();
      return res.json({ history: doc.history, bookmarks: doc.bookmarks, bookmarked: !exists, storage: "mongodb" });
    }

    const mem = getMemoryUser(userId);
    const exists = mem.bookmarks.some((b) => b.id === article.id);
    mem.bookmarks = exists
      ? mem.bookmarks.filter((b) => b.id !== article.id)
      : [{ ...article, savedAt: new Date().toISOString() }, ...mem.bookmarks];
    res.json({ history: mem.history, bookmarks: mem.bookmarks, bookmarked: !exists, storage: "memory-fallback" });
  } catch (err) {
    next(err);
  }
});

router.post("/chat/article", (req, res) => {
  const { article, question } = req.body || {};
  if (!question || !String(question).trim()) {
    return res.status(400).json({ error: "Question is required." });
  }
  const result = answerArticleQuestion({ article, question });
  res.json(result);
});

router.post("/chat/assistant", (req, res) => {
  const { prompt, articles, bookmarks, history } = req.body || {};
  if (!prompt || !String(prompt).trim()) {
    return res.status(400).json({ error: "Prompt is required." });
  }
  const result = runFeedAssistant({ prompt, articles, bookmarks, history });
  res.json(result);
});

export default router;