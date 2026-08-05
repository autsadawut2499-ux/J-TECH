import { Schema, models, model } from "mongoose";
import type { ContentBlock } from "@/lib/content-blocks";

export interface IArticle {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverUrl: string;
  blocks: ContentBlock[];
  publishedAt?: Date | null;
  status: "draft" | "published";
  createdAt: Date;
  updatedAt: Date;
}

const ContentBlockSchema = new Schema(
  {
    id: { type: String, required: true },
    sortOrder: { type: Number, default: 0 },
    heading: { type: String, default: "" },
    text: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    imageAlt: { type: String, default: "" },
  },
  { _id: false },
);

const ArticleSchema = new Schema<IArticle>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String, default: "" },
    content: { type: String, default: "" },
    coverUrl: { type: String, default: "" },
    blocks: { type: [ContentBlockSchema], default: [] },
    publishedAt: { type: Date, default: null },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
  },
  { timestamps: true },
);

export const Article =
  models.Article || model<IArticle>("Article", ArticleSchema);
