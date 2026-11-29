import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import newsRoutes from "./src/routes/newsRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    mongoConnected: mongoose.connection.readyState === 1
  });
});

app.use("/api", newsRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Internal server error" });
});

async function startServer() {
  if (process.env.MONGO_URI) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("Connected to MongoDB");
    } catch (err) {
      console.warn("MongoDB connection skipped/failed, using fallback store:", err.message);
    }
  } else {
    console.log("MONGO_URI not set; running with in-memory fallback store");
  }

  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
  });
}

startServer();