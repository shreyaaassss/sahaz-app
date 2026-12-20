import { z } from "zod";

/** The 8 supported languages (PRD §2). */
export const LANGS = ["en", "hi", "mr", "ta", "te", "bn", "gu", "kn"] as const;
export type Lang = (typeof LANGS)[number];

/** Reply language: one of the 8, or romanized Hindi for Hinglish speakers. */
export const REPLY_LANGS = [...LANGS, "hinglish"] as const;
export type ReplyLang = (typeof REPLY_LANGS)[number];

export const BCP47: Record<Lang, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
  ta: "ta-IN",
  te: "te-IN",
  bn: "bn-IN",
  gu: "gu-IN",
  kn: "kn-IN",
};

export const HOSPITALS = ["Ruby Hall Clinic", "Jehangir Hospital"] as const;
export type Hospital = (typeof HOSPITALS)[number];

export const TIMES = ["09:00", "09:30", "10:00"] as const;
export type Slot = (typeof TIMES)[number];

export const PICKUPS = ["Gate 1", "Parking Bay B", "Gate 3"] as const;
export type PickupName = (typeof PICKUPS)[number];

/**
 * Strict extraction schema (PRD §8). `pickup` is an addition the PRD allows
 * ("can be adjusted as long as it stays strict"), because the hero scenario asks for it.
 * A field the user did not give is null.
 */
export const ExtractionSchema = z
  .object({
    service: z
      .enum(["cab", "hospital_assistance", "medicine", "groceries", "help"])
      .nullable(),
    destination: z.enum(["hospital", ...HOSPITALS]).nullable(),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable(),
    time: z.enum(TIMES).nullable(),
    mobility_need: z.enum(["wheelchair", "none"]).nullable(),
    assistance: z.enum(["wheelchair_at_entrance", "none"]).nullable(),
    pickup: z.enum(PICKUPS).nullable(),
  })
  .strict();

export type Extraction = z.infer<typeof ExtractionSchema>;

export const ExtractResponseSchema = z
  .object({
    extraction: ExtractionSchema,
    dominant_language: z.enum(REPLY_LANGS).nullable(),
  })
  .strict();
export type ExtractResponse = z.infer<typeof ExtractResponseSchema>;

export const EMPTY: Extraction = {
  service: null,
  destination: null,
  date: null,
  time: null,
  mobility_need: null,
  assistance: null,
  pickup: null,
};

export function isEmptyExtraction(e: Extraction): boolean {
  return Object.values(e).every((v) => v === null);
}
