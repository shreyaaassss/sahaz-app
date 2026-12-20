import { Router } from "express";
import { ExtractRequestSchema, ExtractResponseSchema, HOSPITALS, PICKUPS, REPLY_LANGS, TIMES } from "../validation/schemas.js";

const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";
const nullableEnum = (values: readonly string[]) => ({ type: ["string", "null"], enum: [...values, null] });

const JSON_SCHEMA = {
  name: "sahaz_extraction",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["extraction", "dominant_language"],
    properties: {
      extraction: {
        type: "object",
        additionalProperties: false,
        required: ["service", "destination", "date", "time", "mobility_need", "assistance", "pickup"],
        properties: {
          service: nullableEnum(["cab", "hospital_assistance", "medicine", "groceries", "help"]),
          destination: nullableEnum(["hospital", ...HOSPITALS]),
          date: { type: ["string", "null"], description: "YYYY-MM-DD or null" },
          time: nullableEnum(TIMES),
          mobility_need: nullableEnum(["wheelchair", "none"]),
          assistance: nullableEnum(["wheelchair_at_entrance", "none"]),
          pickup: nullableEnum(PICKUPS),
        },
      },
      dominant_language: nullableEnum(REPLY_LANGS),
    },
  },
};

function systemPrompt(today: string, tomorrow: string, asking: string | null) {
  return `You extract booking details for Sahaz, an accessibility assistant in India. You ONLY extract fields; you never invent anything.
The user may write or speak English, Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati, Kannada, or a code-mix (Hinglish, Marathi-English, Tanglish), in native script or romanized. Speech-to-text may contain errors.

Fields (use null for anything the user did not clearly say; NEVER guess):
- service: "cab" if they want a cab/taxi/ride/vehicle; "hospital_assistance" if they only ask for help at the hospital; "medicine"; "groceries"; "help" if they ask for help/emergency/caregiver.
- destination: "Ruby Hall Clinic" or "Jehangir Hospital" if named (allow misspellings like rubi, jahangir); "hospital" if a hospital is mentioned but not named.
- date: today is ${today}. "tomorrow" (kal, udya, naalai, repu, kaal, aavtikale, naale…) = ${tomorrow}. "today" (aaj, indru, eeroju…) = ${today}. Otherwise null.
- time: only "09:00", "09:30" or "10:00" (e.g. "nine", "nau baje" → 09:00; "half past nine", "saade nau" → 09:30; "ten", "das baje" → 10:00). Any other time → null.
- mobility_need: "wheelchair" if they mention a wheelchair, ramp, lift van or an accessible/ramp cab; "none" only if they explicitly say they don't need one.
- assistance: "wheelchair_at_entrance" if they ask for wheelchair help/assistance at the hospital; "none" only if they explicitly decline.
- pickup: "Gate 1", "Parking Bay B" or "Gate 3" if named.
- dominant_language: the main language of this message: en, hi, mr, ta, te, bn, gu, kn, or "hinglish" for romanized Hindi/Hindi-English mix. Romanized Marathi → mr, romanized Tamil → ta. If the message is language-neutral (just a number or a name), null.
${asking ? `Sahaz just asked the user for: ${asking}. A short answer most likely fills that field.` : ""}
Respond with JSON only.`;
}

async function callOpenAI(text: string, today: string, tomorrow: string, asking: string | null) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0,
      max_tokens: 200,
      response_format: { type: "json_schema", json_schema: JSON_SCHEMA },
      messages: [
        { role: "system", content: systemPrompt(today, tomorrow, asking) },
        { role: "user", content: text },
      ],
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`openai_${res.status}: ${detail.slice(0, 200)}`);
  }
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const content = data?.choices?.[0]?.message?.content ?? "";
  return JSON.parse(content);
}

export const extractRouter = Router();

extractRouter.post("/", async (req, res, next) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "no_key", message: "OPENAI_API_KEY is not configured; using local keyword parser." });
    }
    const { text, today, tomorrow, asking = null } = ExtractRequestSchema.parse(req.body);
    let lastError = "invalid_output";
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const raw = await callOpenAI(text, today, tomorrow, asking);
        const parsed = ExtractResponseSchema.safeParse(raw);
        if (parsed.success) {
          return res.json(parsed.data);
        }
        lastError = "schema_mismatch";
      } catch (err) {
        lastError = err instanceof Error ? err.message : "llm_error";
      }
    }
    return res.status(502).json({ error: lastError });
  } catch (err) {
    next(err);
  }
});
