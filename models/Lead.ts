import { Schema, models, model } from "mongoose";

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "converted",
  "closed",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface ILead {
  name: string;
  phone: string;
  email: string;
  address: string;
  message: string;
  source: string;
  status: LeadStatus;
  /** บันทึกภายในของแอดมิน */
  notes: string;
  /** ลิงก์ไป Customer เมื่อแปลงแล้ว */
  convertedCustomerId: string;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    message: { type: String, default: "" },
    source: { type: String, default: "website" },
    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: "new",
      index: true,
    },
    notes: { type: String, default: "" },
    convertedCustomerId: { type: String, default: "" },
  },
  { timestamps: true },
);

LeadSchema.index({ createdAt: -1 });

export const Lead = models.Lead || model<ILead>("Lead", LeadSchema);
