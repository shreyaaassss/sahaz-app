import mongoose, { Schema, type InferSchemaType } from "mongoose";

const TripSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    clientId: { type: String, required: true, index: true },
    at: { type: Number, required: true },
    plan: { type: Schema.Types.Mixed, required: true },
    bookings: { type: [Schema.Types.Mixed], default: [] },
    status: { type: String, enum: ["active", "cancelled"], default: "active" },
  },
  { timestamps: true },
);

export type TripDoc = InferSchemaType<typeof TripSchema>;
export const Trip = mongoose.models.Trip || mongoose.model("Trip", TripSchema);
