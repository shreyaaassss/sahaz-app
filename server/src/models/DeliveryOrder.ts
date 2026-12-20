import mongoose, { Schema, type InferSchemaType } from "mongoose";

const DeliveryOrderSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    clientId: { type: String, required: true, index: true },
    at: { type: Number, required: true },
    kind: { type: String, enum: ["medicine", "groceries"], required: true },
    items: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    slot: { type: String, enum: ["todayEvening", "tomorrowMorning"], required: true },
    status: { type: String, enum: ["active", "cancelled"], default: "active" },
  },
  { timestamps: true },
);

export type DeliveryOrderDoc = InferSchemaType<typeof DeliveryOrderSchema>;
export const DeliveryOrder = mongoose.models.DeliveryOrder || mongoose.model("DeliveryOrder", DeliveryOrderSchema);
