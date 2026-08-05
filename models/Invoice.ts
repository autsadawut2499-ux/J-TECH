import { Schema, models, model } from "mongoose";

export const INVOICE_TYPES = ["invoice", "receipt", "delivery"] as const;
export const INVOICE_STATUSES = [
  "draft",
  "issued",
  "paid",
  "void",
] as const;

export interface IInvoiceLine {
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface IInvoice {
  docNumber: string;
  docType: (typeof INVOICE_TYPES)[number];
  status: (typeof INVOICE_STATUSES)[number];
  customerName: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  lines: IInvoiceLine[];
  subtotal: number;
  vatPercent: number;
  vatAmount: number;
  grandTotal: number;
  notes: string;
  relatedQuoteNumber: string;
  issueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LineSchema = new Schema<IInvoiceLine>(
  {
    name: String,
    unit: { type: String, default: "รายการ" },
    quantity: { type: Number, default: 1 },
    unitPrice: { type: Number, default: 0 },
    lineTotal: { type: Number, default: 0 },
  },
  { _id: false },
);

const InvoiceSchema = new Schema<IInvoice>(
  {
    docNumber: { type: String, required: true, unique: true },
    docType: {
      type: String,
      enum: INVOICE_TYPES,
      default: "invoice",
    },
    status: {
      type: String,
      enum: INVOICE_STATUSES,
      default: "draft",
    },
    customerName: { type: String, required: true },
    company: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    lines: { type: [LineSchema], default: [] },
    subtotal: { type: Number, default: 0 },
    vatPercent: { type: Number, default: 7 },
    vatAmount: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    notes: { type: String, default: "" },
    relatedQuoteNumber: { type: String, default: "" },
    issueDate: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export const Invoice =
  models.Invoice || model<IInvoice>("Invoice", InvoiceSchema);
