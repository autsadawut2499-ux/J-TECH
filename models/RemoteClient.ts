import { Schema, models, model } from "mongoose";

export interface IRemoteClient {
  clientName: string;
  company: string;
  anydeskId: string;
  notes: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const RemoteClientSchema = new Schema<IRemoteClient>(
  {
    clientName: { type: String, required: true, trim: true },
    company: { type: String, default: "", trim: true },
    anydeskId: { type: String, required: true, trim: true },
    notes: { type: String, default: "", trim: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

RemoteClientSchema.index({ clientName: 1 });
RemoteClientSchema.index({ company: 1 });
RemoteClientSchema.index({ anydeskId: 1 });

export const RemoteClient =
  models.RemoteClient ||
  model<IRemoteClient>("RemoteClient", RemoteClientSchema);
