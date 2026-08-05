import { Schema, models, model } from "mongoose";

export const CUSTOMER_STATUSES = [
  "new",
  "contacted",
  "in_progress",
  "won",
  "lost",
] as const;

export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

export interface ICustomer {
  name: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  status: CustomerStatus;
  jobDetails: string;
  notes: string;
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
  {
    name: { type: String, required: true },
    company: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    status: {
      type: String,
      enum: CUSTOMER_STATUSES,
      default: "new",
    },
    jobDetails: { type: String, default: "" },
    notes: { type: String, default: "" },
    source: { type: String, default: "admin" },
  },
  { timestamps: true },
);

export const Customer =
  models.Customer || model<ICustomer>("Customer", CustomerSchema);
