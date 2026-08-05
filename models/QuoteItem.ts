import { Schema, models, model } from "mongoose";

export const QUOTE_CATEGORIES = [
  "package",
  "camera",
  "cable",
  "conduit",
  "power",
  "security",
  "barrier",
  "addon",
  "labor",
] as const;

export type QuoteCategory = (typeof QUOTE_CATEGORIES)[number];

export interface IQuoteItem {
  itemKey: string;
  category: QuoteCategory;
  name: string;
  description: string;
  unitPrice: number;
  unit: string;
  minQty: number;
  maxQty: number;
  step: number;
  defaultQty: number;
  allowQuantity: boolean;
  selection: "single" | "multi" | "qty";
  active: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const QuoteItemSchema = new Schema<IQuoteItem>(
  {
    itemKey: { type: String, required: true, unique: true },
    category: {
      type: String,
      enum: QUOTE_CATEGORIES,
      required: true,
    },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    unitPrice: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "รายการ" },
    minQty: { type: Number, default: 0 },
    maxQty: { type: Number, default: 999 },
    step: { type: Number, default: 1 },
    defaultQty: { type: Number, default: 0 },
    allowQuantity: { type: Boolean, default: true },
    selection: {
      type: String,
      enum: ["single", "multi", "qty"],
      default: "multi",
    },
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const QuoteItem =
  models.QuoteItem || model<IQuoteItem>("QuoteItem", QuoteItemSchema);
