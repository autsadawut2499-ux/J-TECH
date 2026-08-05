import { Schema, models, model } from "mongoose";

export interface IQuotationLine {
  itemKey: string;
  category: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface IQuotationCustomer {
  name: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  taxId: string;
}

export interface IQuotation {
  quoteNumber: string;
  customer: IQuotationCustomer;
  lines: IQuotationLine[];
  subtotal: number;
  vatPercent: number;
  vatAmount: number;
  grandTotal: number;
  /** ภาษีหัก ณ ที่จ่าย */
  withholdingTax: number;
  /** จำนวนเงินที่ต้องชำระ */
  amountDue: number;
  /** ชื่องาน / โครงการ */
  jobName: string;
  notes: string;
  /** เงื่อนไขการชำระเงิน / การรับประกัน */
  terms: string;
  /** วันที่บนใบเสนอราคา (ถ้าไม่ระบุใช้ createdAt) */
  quoteDate: Date;
  status: "new" | "contacted" | "won" | "lost";
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const LineSchema = new Schema<IQuotationLine>(
  {
    itemKey: String,
    category: String,
    name: String,
    unit: String,
    quantity: Number,
    unitPrice: Number,
    lineTotal: Number,
  },
  { _id: false },
);

const CustomerSchema = new Schema<IQuotationCustomer>(
  {
    name: { type: String, required: true },
    company: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    taxId: { type: String, default: "" },
  },
  { _id: false },
);

const QuotationSchema = new Schema<IQuotation>(
  {
    quoteNumber: { type: String, required: true, unique: true },
    customer: { type: CustomerSchema, required: true },
    lines: { type: [LineSchema], default: [] },
    subtotal: { type: Number, default: 0 },
    vatPercent: { type: Number, default: 7 },
    vatAmount: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    withholdingTax: { type: Number, default: 0 },
    amountDue: { type: Number, default: 0 },
    jobName: { type: String, default: "" },
    notes: { type: String, default: "" },
    terms: { type: String, default: "" },
    quoteDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["new", "contacted", "won", "lost"],
      default: "new",
    },
    source: { type: String, default: "quote-generator" },
  },
  { timestamps: true },
);

export const Quotation =
  models.Quotation || model<IQuotation>("Quotation", QuotationSchema);
