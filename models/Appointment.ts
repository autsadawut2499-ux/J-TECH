import { Schema, models, model } from "mongoose";

export const APPOINTMENT_TYPES = [
  "survey",
  "install",
  "meeting",
  "service",
  "other",
] as const;

export const APPOINTMENT_STATUSES = [
  "scheduled",
  "confirmed",
  "done",
  "cancelled",
] as const;

export const APPOINTMENT_CUSTOMER_CATEGORIES = [
  "new",
  "existing",
  "support",
  "partner",
] as const;

export interface IAppointment {
  title: string;
  customerName: string;
  customerId: string;
  phone: string;
  customerCategory?: (typeof APPOINTMENT_CUSTOMER_CATEGORIES)[number];
  type: (typeof APPOINTMENT_TYPES)[number];
  status: (typeof APPOINTMENT_STATUSES)[number];
  startAt: Date;
  endAt: Date;
  location: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    title: { type: String, required: true },
    customerName: { type: String, default: "" },
    customerId: { type: String, default: "" },
    phone: { type: String, default: "" },
    customerCategory: {
      type: String,
      enum: APPOINTMENT_CUSTOMER_CATEGORIES,
      required: false,
    },
    type: {
      type: String,
      enum: APPOINTMENT_TYPES,
      default: "meeting",
    },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: "scheduled",
    },
    startAt: { type: Date, required: true },
    endAt: { type: Date },
    location: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);

export const Appointment =
  models.Appointment || model<IAppointment>("Appointment", AppointmentSchema);
