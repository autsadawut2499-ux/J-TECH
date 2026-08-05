import { Schema, models, model } from "mongoose";

export interface ILead {
  name: string;
  phone: string;
  email: string;
  address: string;
  message: string;
  source: string;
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
  },
  { timestamps: true },
);

export const Lead = models.Lead || model<ILead>("Lead", LeadSchema);
