import { normalize, tokens } from "./text";

/** Latin + the scripts of the 8 supported languages. Anything else is "wrong script". */
const ALLOWED = /[a-z0-9ऀ-ॿঀ-৿઀-૿஀-௿ఀ-౿ಀ-೿]/u;
const LETTER = /\p{L}|\p{N}/u;

const FILLERS = new Set([
  "um", "umm", "uh", "uhh", "hmm", "hm", "mm", "ah", "aah", "er", "erm", "eh", "huh", "oh",
  "अं", "हम्म", "आं", "உம்", "ம்ம்", "అ", "হুম", "હમ્મ", "ಹ್ಮ್",
]);

export type UnclearReason = "empty" | "filler" | "wrong_script" | "nonsense" | null;

/**
 * Reject noise before extraction (PRD §6, §8): empty, very short, filler-only,
 * wrong-script or nonsensical text is never sent to the LLM. Confidence scores are
 * not relied on.
 */
export function unclearReason(raw: string): UnclearReason {
  const norm = normalize(raw);
  if (!norm) return "empty";
  const letters = [...norm].filter((c) => LETTER.test(c));
  if (letters.length === 0) return "empty";
  // A single letter is noise, but a digit ("9") can be a valid answer.
  if (letters.length === 1 && !/\d/.test(letters[0])) return "empty";

  const t = tokens(norm);
  if (t.every((w) => FILLERS.has(w))) return "filler";

  const allowed = letters.filter((c) => ALLOWED.test(c)).length;
  if (allowed / letters.length < 0.7) return "wrong_script";

  // Nonsense: the same character repeated ("aaaaaa"), or long Latin words with no vowels.
  if (/^(.)\1{3,}$/u.test(norm.replace(/\s/g, ""))) return "nonsense";
  const latinWords = t.filter((w) => /^[a-z]+$/.test(w));
  if (latinWords.length > 0) {
    const junk = latinWords.filter((w) => w.length >= 5 && !/[aeiouy]/.test(w)).length;
    if (junk / latinWords.length > 0.5) return "nonsense";
  }
  return null;
}
