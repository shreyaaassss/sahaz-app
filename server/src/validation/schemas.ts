import { z } from "zod";

export const LANGS = ["en", "hi", "mr", "ta", "te", "bn", "gu", "kn"] as const;
export const REPLY_LANGS = [...LANGS, "hinglish"] as const;
export const DISABILITIES = ["mobility", "vision", "hearing", "speech", "cognitive", "dexterity", "caregiver"] as const;
export const BARRIERS = ["stairs", "lift", "toilet", "parking", "signage", "other"] as const;
export const HOSPITALS = ["Ruby Hall Clinic", "Jehangir Hospital"] as const;
export const PICKUPS = ["Gate 1", "Parking Bay B", "Gate 3"] as const;
export const TIMES = ["09:00", "09:30", "10:00"] as const;

export const ClientIdSchema = z.string().trim().min(3).max(120);

export const SettingsPatchSchema = z.object({
  lang: z.enum(LANGS).optional(),
  rate: z.number().min(0.5).max(2).optional(),
  fontScale: z.number().min(0.8).max(2).optional(),
  caregiver: z.string().max(100).optional(),
  relation: z.string().max(100).optional(),
  rampCabsDisabled: z.boolean().optional(),
  handsFree: z.boolean().optional(),
  speakReplies: z.boolean().optional(),
  boardFirst: z.boolean().optional(),
  simpleMode: z.boolean().optional(),
  highContrast: z.boolean().optional(),
  readableFont: z.boolean().optional(),
  reduceMotion: z.boolean().optional(),
  underlineLinks: z.boolean().optional(),
});

export const MedicalIdPatchSchema = z.object({
  bloodGroup: z.string().max(20).optional(),
  conditions: z.string().max(500).optional(),
  medicines: z.string().max(500).optional(),
  allergies: z.string().max(500).optional(),
  notes: z.string().max(1000).optional(),
});

export const ProfileUpdateSchema = z.object({
  onboarded: z.boolean().optional(),
  profile: z
    .object({
      name: z.string().max(120).optional(),
      disabilities: z.array(z.enum(DISABILITIES)).optional(),
      medical: MedicalIdPatchSchema.optional(),
    })
    .optional(),
  settings: SettingsPatchSchema.optional(),
});

export const CreateTripSchema = z.object({
  clientId: ClientIdSchema,
  id: z.string().trim().min(1).max(120),
  at: z.number().int().positive(),
  plan: z.record(z.unknown()),
  bookings: z.array(z.record(z.unknown())),
  status: z.enum(["active", "cancelled"]).optional(),
});

export const UpdateTripStatusSchema = z.object({
  status: z.enum(["active", "cancelled"]),
});

export const CreateReportSchema = z.object({
  clientId: ClientIdSchema,
  id: z.string().trim().min(1).max(120),
  at: z.number().int().positive(),
  place: z.string().trim().min(1, "Place is required").max(200),
  barrier: z.enum(BARRIERS),
  details: z.string().max(1000).optional().default(""),
  photo: z.string().max(4_000_000).optional(),
});

export const CreateOrderSchema = z.object({
  clientId: ClientIdSchema,
  id: z.string().trim().min(1).max(120),
  at: z.number().int().positive(),
  kind: z.enum(["medicine", "groceries"]),
  items: z.string().trim().min(1, "Items are required").max(1000),
  address: z.string().trim().min(1, "Address is required").max(500),
  slot: z.enum(["todayEvening", "tomorrowMorning"]),
  status: z.enum(["active", "cancelled"]).optional(),
});

export const UpdateOrderStatusSchema = z.object({
  status: z.enum(["active", "cancelled"]),
});

export const ExtractRequestSchema = z.object({
  text: z.string().trim().min(1).max(500),
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  tomorrow: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  asking: z.string().nullable().optional(),
});

export const ExtractResponseSchema = z.object({
  extraction: z.object({
    service: z.enum(["cab", "hospital_assistance", "medicine", "groceries", "help"]).nullable(),
    destination: z.enum(["hospital", ...HOSPITALS]).nullable(),
    date: z.string().nullable(),
    time: z.enum(TIMES).nullable(),
    mobility_need: z.enum(["wheelchair", "none"]).nullable(),
    assistance: z.enum(["wheelchair_at_entrance", "none"]).nullable(),
    pickup: z.enum(PICKUPS).nullable(),
  }),
  dominant_language: z.enum(REPLY_LANGS).nullable(),
});
