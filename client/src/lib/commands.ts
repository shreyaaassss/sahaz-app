import type { Lang } from "./schema";
import { hasAny, normalize, tokens } from "./text";

/**
 * Fixed multilingual command words (PRD §8): matched locally before any LLM call, so
 * they work offline and in every language regardless of the selected language.
 */
export const COMMAND_WORDS = {
  confirm: [
    "confirm", "confirmed", "book it", "go ahead", "proceed",
    "कन्फर्म", "पक्का", "pakka", "बुक करो", "book karo", "कर दो", "kar do",
    "निश्चित", "बुक करा", "book kara",
    "உறுதி", "கன்பர்ம்", "urudhi",
    "నిర్ధారించు", "కన్ఫర్మ్",
    "নিশ্চিত", "কনফার্ম",
    "પુષ્ટિ", "કન્ફર્મ",
    "ದೃಢೀಕರಿಸು", "ಕನ್ಫರ್ಮ್",
  ],
  change: [
    "change", "edit", "modify", "different",
    "बदलो", "बदल", "badlo", "badal", "बदला", "badla",
    "மாற்று", "maatru", "matru",
    "మార్చు", "marchu",
    "বদলাও", "বদল", "badlao",
    "બદલો", "બદલ",
    "ಬದಲಿಸು", "ಬದಲಾಯಿಸು", "badalisu",
  ],
  cancel: [
    "cancel", "cancel it", "cancel all",
    "रद्द", "radd", "raddh", "कैंसल", "कॅन्सल", "cancel karo",
    "ரத்து", "rathu", "rattu",
    "రద్దు", "raddu",
    "বাতিল", "batil",
    "રદ", "રદ્દ", "rad",
    "ರದ್ದು", "raddu",
  ],
  stop: [
    "stop", "pause", "quiet", "be quiet",
    "रुको", "ruko", "बस", "bas", "थांबा", "thamba", "थांब",
    "நிறுத்து", "niruthu", "நில்",
    "ఆపు", "aapu", "apu",
    "থামো", "থামুন", "thamo",
    "થોભો", "બંધ", "thobho",
    "ನಿಲ್ಲಿಸು", "ನಿಲ್ಲು", "nillisu",
  ],
  help: [
    "help", "help me", "emergency", "sos",
    "मदद", "madad", "मदत", "madat", "बचाओ", "bachao",
    "உதவி", "udhavi", "uthavi",
    "సహాయం", "sahayam", "సాయం",
    "সাহায্য", "sahajjo",
    "મદદ",
    "ಸಹಾಯ", "sahaya",
  ],
} as const;

/** Affirmatives: count as Confirm only in the confirming state; elsewhere they answer yes/no questions. */
export const YES_WORDS = [
  "yes", "yeah", "yep", "yup", "ok", "okay", "sure", "right", "correct", "fine", "alright",
  "haan", "haa", "han", "ha", "ji", "haan ji", "ji haan", "theek hai", "thik hai", "sahi",
  "हाँ", "हां", "हा", "जी", "ठीक है", "सही", "हो", "होय", "hoy", "ho", "बरोबर", "barobar",
  "ஆம்", "ஆமா", "சரி", "aam", "aama", "sari", "seri",
  "అవును", "సరే", "avunu", "sare",
  "হ্যাঁ", "হাঁ", "ঠিক আছে", "hyan", "thik ache",
  "હા", "હાં", "બરાબર", "barabar",
  "ಹೌದು", "ಸರಿ", "houdu", "haudu", "hav",
];

export const NO_WORDS = [
  "no", "nope", "nah", "not", "wrong", "incorrect",
  "nahi", "nahin", "nai", "na", "mat", "galat",
  "नहीं", "नही", "ना", "गलत", "नाही", "nahi", "नको", "nako", "चूक", "chuk",
  "இல்லை", "வேண்டாம்", "illai", "illa", "vendam",
  "కాదు", "వద్దు", "లేదు", "kaadu", "vaddu", "ledu",
  "না", "নয়", "ভুল", "naa",
  "ના", "નહીં", "નહિ", "ખોટું",
  "ಇಲ್ಲ", "ಬೇಡ", "beda", "illa",
];

export type Command = keyof typeof COMMAND_WORDS;

/** Short utterances are treated as a pure command; longer ones may carry new details too. */
const SHORT = 4;

export type CommandMatch =
  | { kind: "command"; command: Command; short: boolean }
  | { kind: "yes" }
  | { kind: "no"; short: boolean }
  | { kind: "language"; lang: Lang }
  | null;

const LANGUAGE_NAMES: Record<Lang, string[]> = {
  en: ["english", "angrezi", "इंग्लिश", "अंग्रेजी", "अंग्रेज़ी", "इंग्रजी", "ஆங்கிலம்", "ఇంగ్లీష్", "ইংরেজি", "અંગ્રેજી", "ಇಂಗ್ಲಿಷ್"],
  hi: ["hindi", "हिंदी", "हिन्दी", "இந்தி", "హిందీ", "হিন্দি", "હિન્દી", "ಹಿಂದಿ"],
  mr: ["marathi", "मराठी", "மராத்தி", "మరాఠీ", "মারাঠি", "મરાઠી", "ಮರಾಠಿ"],
  ta: ["tamil", "तमिल", "तामिळ", "தமிழ்", "తమిళం", "তামিল", "તમિલ", "ತಮಿಳು"],
  te: ["telugu", "तेलुगु", "तेलुगू", "தெலுங்கு", "తెలుగు", "তেলুগু", "તેલુગુ", "ತೆಲುಗು"],
  bn: ["bengali", "bangla", "बंगाली", "बांग्ला", "வங்காளம்", "బెంగాలీ", "বাংলা", "બંગાળી", "ಬಂಗಾಳಿ"],
  gu: ["gujarati", "गुजराती", "குஜராத்தி", "గుజరాతీ", "গুজরাটি", "ગુજરાતી", "ಗುಜರಾತಿ"],
  kn: ["kannada", "कन्नड़", "कन्नड", "கன்னடம்", "కన్నడ", "কন্নড়", "કન્નડ", "ಕನ್ನಡ"],
};

const SWITCH_WORDS = [
  "switch", "speak", "talk", "language", "in", "mein", "me", "bolo", "baat", "bhasha",
  "में", "बोलो", "भाषा", "मध्ये", "बोला", "பேசு", "மொழி", "మాట్లాడు", "భాష", "বলো", "ভাষা", "બોલો", "ભાષા", "ಮಾತಾಡು", "ಭಾಷೆ",
];

export function matchLanguageSwitch(text: string): Lang | null {
  const norm = normalize(text);
  const t = tokens(norm);
  if (t.length === 0 || t.length > 6) return null;
  for (const [lang, names] of Object.entries(LANGUAGE_NAMES) as [Lang, string[]][]) {
    if (hasAny(norm, names) && (t.length <= 2 || hasAny(norm, SWITCH_WORDS))) return lang;
  }
  return null;
}

/**
 * Match command words. Stop / Cancel / Help always win; Confirm and Change only when
 * the utterance contains those words. Pure yes/no is returned separately so the caller
 * can decide (yes = Confirm only in the confirming state).
 */
export function matchCommand(text: string): CommandMatch {
  const norm = normalize(text);
  const t = tokens(norm);
  if (t.length === 0) return null;
  const short = t.length <= SHORT;

  const lang = matchLanguageSwitch(text);
  if (lang) return { kind: "language", lang };

  // Safety commands first, in any state, but only when the utterance is short enough
  // that it is clearly a command ("please stop", "cancel it", "मदद करो").
  for (const c of ["stop", "help", "cancel"] as const) {
    if (short && hasAny(norm, COMMAND_WORDS[c])) return { kind: "command", command: c, short };
  }
  if (hasAny(norm, COMMAND_WORDS.change)) return { kind: "command", command: "change", short };
  if (short && hasAny(norm, COMMAND_WORDS.confirm)) return { kind: "command", command: "confirm", short };
  if (short && hasAny(norm, NO_WORDS)) return { kind: "no", short };
  if (short && hasAny(norm, YES_WORDS)) return { kind: "yes" };
  return null;
}
