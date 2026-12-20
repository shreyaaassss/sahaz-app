import mongoose, { Schema, type InferSchemaType } from "mongoose";

const MedicalIdSchema = new Schema(
  {
    bloodGroup: { type: String, default: "" },
    conditions: { type: String, default: "" },
    medicines: { type: String, default: "" },
    allergies: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { _id: false },
);

const SettingsSchema = new Schema(
  {
    lang: { type: String, enum: ["en", "hi", "mr", "ta", "te", "bn", "gu", "kn"], default: "en" },
    rate: { type: Number, default: 1, min: 0.5, max: 2 },
    fontScale: { type: Number, default: 1, min: 0.8, max: 2 },
    caregiver: { type: String, default: "Meena" },
    relation: { type: String, default: "daughter" },
    rampCabsDisabled: { type: Boolean, default: false },
    handsFree: { type: Boolean, default: true },
    speakReplies: { type: Boolean, default: true },
    boardFirst: { type: Boolean, default: false },
    simpleMode: { type: Boolean, default: false },
    highContrast: { type: Boolean, default: false },
    readableFont: { type: Boolean, default: false },
    reduceMotion: { type: Boolean, default: false },
    underlineLinks: { type: Boolean, default: false },
  },
  { _id: false },
);

const UserProfileSchema = new Schema(
  {
    clientId: { type: String, required: true, unique: true, index: true },
    onboarded: { type: Boolean, default: false },
    profile: {
      name: { type: String, default: "" },
      disabilities: {
        type: [String],
        enum: ["mobility", "vision", "hearing", "speech", "cognitive", "dexterity", "caregiver"],
        default: [],
      },
      medical: { type: MedicalIdSchema, default: () => ({}) },
    },
    settings: { type: SettingsSchema, default: () => ({}) },
  },
  { timestamps: true },
);

export type UserProfileDoc = InferSchemaType<typeof UserProfileSchema>;
export const UserProfile = mongoose.models.UserProfile || mongoose.model("UserProfile", UserProfileSchema);
