import { Schema, models, model } from "mongoose";
import type { ContentBlock } from "@/lib/content-blocks";

export interface IPackageSpec {
  label: string;
  value: string;
}

export interface ICctvPackage {
  packageKey: string;
  name: string;
  subtitle: string;
  price: string;
  unit: string;
  note: string;
  badge: string;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  specs: IPackageSpec[];
  features: string[];
  blocks: ContentBlock[];
  createdAt: Date;
  updatedAt: Date;
}

const SpecSchema = new Schema<IPackageSpec>(
  {
    label: { type: String, default: "" },
    value: { type: String, default: "" },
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

const CctvPackageSchema = new Schema<ICctvPackage>(
  {
    packageKey: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    subtitle: { type: String, default: "" },
    price: { type: String, required: true },
    unit: { type: String, default: "บาท" },
    note: { type: String, default: "" },
    badge: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    specs: { type: [SpecSchema], default: [] },
    features: { type: [String], default: [] },
    blocks: { type: [ContentBlockSchema], default: [] },
  },
  { timestamps: true },
);

export const CctvPackage =
  models.CctvPackage || model<ICctvPackage>("CctvPackage", CctvPackageSchema);
