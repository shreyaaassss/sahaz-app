import { ExtractResponseSchema, HOSPITALS, PICKUPS, REPLY_LANGS, TIMES } from "@/lib/schema";

/**
 * Server-side extraction (PRD §8). The OpenAI key never reaches the client.
 * temperature 0, strict JSON schema, one retry on invalid output; any failure → non-200,
 * and the client falls back to the keyword parser.
 */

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
  const data = await res.json();
  const content: string = data?.choices?.[0]?.message?.content ?? "";
  return JSON.parse(content);
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(req: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ error: "no_key" }, { status: 503 });
  }
  let body: { text?: string; today?: string; tomorrow?: string; asking?: string | null };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const text = (body.text ?? "").slice(0, 500);
  const today = body.today ?? "";
  const tomorrow = body.tomorrow ?? "";
  if (!text || !DATE_RE.test(today) || !DATE_RE.test(tomorrow)) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  let lastError = "";
  // One attempt + one retry on invalid JSON (PRD §8).
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await callOpenAI(text, today, tomorrow, body.asking ?? null);
      const parsed = ExtractResponseSchema.safeParse(raw);
      if (parsed.success) {
        return Response.json({ ...parsed.data, attempts: attempt + 1, model: MODEL });
      }
      lastError = "invalid_json";
    } catch (e) {
      lastError = e instanceof Error ? e.message : "error";
      if (!lastError.startsWith("openai_5") && lastError !== "invalid_json" && !(e instanceof SyntaxError)) break;
    }
  }
  console.error("[extract] failed:", lastError);
  return Response.json({ error: "llm_failed" }, { status: 502 });
}
