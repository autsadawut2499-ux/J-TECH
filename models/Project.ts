import { Schema, models, model } from "mongoose";
import type { ContentBlock } from "@/lib/content-blocks";

export interface IProjectImage {
  url: string;
  alt: string;
  sortOrder: number;
}

export interface IProject {
  title: string;
  slug: string;
  summary: string;
  body: string;
  coverUrl: string;
  stats: string;
  highlight: string;
  images: IProjectImage[];
  blocks: ContentBlock[];
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectImageSchema = new Schema<IProjectImage>(
  {
    url: { type: String, required: true },
    alt: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false },
);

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

const ProjectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    summary: { type: String, default: "" },
    body: { type: String, default: "" },
    coverUrl: { type: String, default: "" },
    stats: { type: String, default: "" },
    highlight: { type: String, default: "" },
    images: { type: [ProjectImageSchema], default: [] },
    blocks: { type: [ContentBlockSchema], default: [] },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Project =
  models.Project || model<IProject>("Project", ProjectSchema);
