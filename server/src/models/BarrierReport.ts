import mongoose, { Schema, type InferSchemaType } from "mongoose";

const BarrierReportSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    clientId: { type: String, required: true, index: true },
    at: { type: Number, required: true },
    place: { type: String, required: true, trim: true },
    barrier: { type: String, enum: ["stairs", "lift", "toilet", "parking", "signage", "other"], required: true },
    details: { type: String, default: "", trim: true },
    photo: { type: String, required: false },
  },
  { timestamps: true },
);

export type BarrierReportDoc = InferSchemaType<typeof BarrierReportSchema>;
export const BarrierReport = mongoose.models.BarrierReport || mongoose.model("BarrierReport", BarrierReportSchema);
