import mongoose from "mongoose";

const ArticleRefSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: String,
    content: String,
    url: String,
    imageUrl: String,
    source: String,
    category: String,
    publishedAt: String,
    savedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const UserStateSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    history: { type: [ArticleRefSchema], default: [] },
    bookmarks: { type: [ArticleRefSchema], default: [] }
  },
  { timestamps: true }
);

export const UserState =
  mongoose.models.UserState || mongoose.model("UserState", UserStateSchema);