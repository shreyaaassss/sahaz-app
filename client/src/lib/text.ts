/** Indic digit blocks → ASCII digits, so "९:३०" parses like "9:30". */
const DIGIT_BASES = [0x0966, 0x09e6, 0x0ae6, 0x0be6, 0x0c66, 0x0ce6];

export function asciiDigits(s: string): string {
  let out = "";
  for (const ch of s) {
    const cp = ch.codePointAt(0)!;
    const base = DIGIT_BASES.find((b) => cp >= b && cp <= b + 9);
    out += base !== undefined ? String(cp - base) : ch;
  }
  return out;
}

/**
 * Lowercase, NFC, ASCII digits, punctuation → spaces (keeping "9:30"/"9.30"),
 * collapsed whitespace. Indic combining marks are preserved.
 */
export function normalize(s: string): string {
  return asciiDigits(s.normalize("NFC").toLowerCase())
    .replace(/(\d)[.:](\d)/g, "$1:$2")
    .replace(/[!"#$%&'()*+,\-./;<=>?@[\\\]^_`{|}~।॥…“”‘’]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokens(norm: string): string[] {
  return norm ? norm.split(" ") : [];
}

const isLatinWord = (w: string) => /^[a-z0-9 :]+$/.test(w);

/**
 * True if `phrase` occurs in normalized text. Short Latin words must match on word
 * boundaries ("ha" must not match "hall"); Indic-script words match as substrings so
 * that case suffixes ("हॉस्पिटलला", "ஆஸ்பத்திரிக்கு") still match.
 */
export function hasPhrase(norm: string, phrase: string): boolean {
  const p = normalize(phrase);
  if (!p) return false;
  if (isLatinWord(p)) {
    if (p.length >= 6 && !p.includes(" ")) {
      return norm.includes(p);
    }
    return ` ${norm} `.includes(` ${p} `);
  }
  return norm.includes(p);
}

export function hasAny(norm: string, phrases: readonly string[]): boolean {
  return phrases.some((p) => hasPhrase(norm, p));
}

/** Remove every occurrence of the given phrases (used to stop "Gate 1" being read as a time). */
export function stripPhrases(norm: string, phrases: readonly string[]): string {
  let out = ` ${norm} `;
  for (const ph of phrases) {
    const p = normalize(ph);
    if (!p) continue;
    if (isLatinWord(p)) out = out.split(` ${p} `).join("  ");
    else out = out.split(p).join(" ");
  }
  return out.replace(/\s+/g, " ").trim();
}
