import { EMPTY, type Extraction, type ReplyLang, type Slot } from "./schema";
import { today as todayISO, tomorrow as tomorrowISO } from "./date";
import { hasAny, normalize, stripPhrases, tokens } from "./text";

/**
 * Keyword parser (PRD §8): the fallback when there is no API key, the LLM is down,
 * or it returns invalid JSON twice. Covers the Asha scenario in all 8 languages and
 * common code-mixing. It never invents anything: unmatched fields stay null.
 */

export const VOCAB = {
  cab: [
    "cab", "taxi", "car", "ride", "vehicle", "gaadi", "gadi", "gaddi", "van",
    "कैब", "टैक्सी", "गाड़ी", "गाडी", "कार", "कॅब", "टॅक्सी", "वाहन",
    "கேப்", "டாக்சி", "டாக்ஸி", "கார்", "வண்டி", "vandi",
    "క్యాబ్", "ట్యాక్సీ", "టాక్సీ", "కారు", "బండి",
    "ক্যাব", "ট্যাক্সি", "গাড়ি", "গাড়ী",
    "કેબ", "ટેક્સી", "ગાડી", "કાર",
    "ಕ್ಯಾಬ್", "ಟ್ಯಾಕ್ಸಿ", "ಕಾರು", "ಗಾಡಿ",
  ],
  hospital: [
    "hospital", "hospitel", "aspatal", "aspataal", "haspatal", "dawakhana", "clinic", "doctor",
    "अस्पताल", "हॉस्पिटल", "हास्पिटल", "रुग्णालय", "दवाखाना", "दवाखान्यात", "इस्पितळ",
    "மருத்துவமனை", "ஆஸ்பத்திரி", "ஹாஸ்பிடல்", "ஆஸ்பிட்டல்", "aspathiri",
    "ఆసుపత్రి", "ఆస్పత్రి", "హాస్పిటల్", "aasupatri",
    "হাসপাতাল", "হসপিটাল", "হাসপাতালে",
    "હોસ્પિટલ", "દવાખાનું", "દવાખાને",
    "ಆಸ್ಪತ್ರೆ", "ಹಾಸ್ಪಿಟಲ್", "aaspatre",
  ],
  ruby: ["ruby", "rubi", "ruby hall", "रूबी", "रुबी", "ரூபி", "రూబీ", "రూబి", "রুবি", "રૂબી", "ರೂಬಿ"],
  jehangir: [
    "jehangir", "jahangir", "jehangeer", "jahangeer", "jehanghir",
    "जहांगीर", "जहाँगीर", "जेहांगीर", "ஜஹாங்கீர்", "ஜெஹாங்கீர்", "జహంగీర్", "জাহাঙ্গীর", "જહાંગીર", "ಜಹಾಂಗೀರ್",
  ],
  wheelchair: [
    "wheelchair", "wheel chair", "ramp", "wheelchair accessible", "accessible", "lift van",
    "व्हीलचेयर", "व्हीलचेअर", "व्हील चेयर", "रैंप", "रैम्प", "रॅम्प", "रेम्प",
    "சக்கர நாற்காலி", "வீல்சேர்", "வீல் சேர்", "ராம்ப்",
    "వీల్‌చైర్", "వీల్ చైర్", "వీల్చైర్", "ర్యాంప్",
    "হুইলচেয়ার", "হুইল চেয়ার", "র‍্যাম্প", "র্যাম্প",
    "વ્હીલચેર", "વ્હીલ ચેર", "રેમ્પ",
    "ವೀಲ್‌ಚೇರ್", "ವೀಲ್ ಚೇರ್", "ವೀಲ್ಚೇರ್", "ರ್ಯಾಂಪ್",
  ],
  assist: [
    "assistance", "assist", "help at", "wheelchair help", "support", "attendant",
    "madad", "sahayata", "help chahiye",
    "मदद", "सहायता", "मदत", "सहाय्य",
    "உதவி", "udhavi", "సహాయం", "సాయం", "সাহায্য", "સહાય", "મદદ", "ಸಹಾಯ",
  ],
  tomorrow: [
    "tomorrow", "tmrw", "tommorow", "tomorow", "kal", "kaal", "udya", "udyaa", "naalai", "nalai", "repu", "naale",
    "कल", "उद्या", "நாளை", "రేపు", "আগামীকাল", "কাল", "આવતીકાલે", "કાલે", "ನಾಳೆ",
  ],
  today: [
    "today", "aaj", "aj", "indru", "inniki", "eeroju", "ivattu", "indu",
    "आज", "இன்று", "இன்னைக்கு", "ఈరోజు", "ఈ రోజు", "আজ", "આજે", "ಇಂದು", "ಇವತ್ತು",
  ],
  medicine: ["medicine", "medicines", "dawa", "dawai", "दवा", "दवाई", "औषध", "மருந்து", "మందు", "ওষুধ", "দাওয়াই", "દવા", "ಔಷಧ"],
  groceries: ["grocery", "groceries", "kirana", "ration", "किराना", "राशन", "किराणा", "மளிகை", "కిరాణా", "মুদি", "કરિયાણું", "ದಿನಸಿ"],
  gate: ["gate", "गेट", "கேட்", "గేట్", "গেট", "ગેટ", "ಗೇಟ್"],
  parking: ["parking", "bay b", "bay", "पार्किंग", "பார்க்கிங்", "పార్కింగ్", "পার্কিং", "પાર્કિંગ", "ಪಾರ್ಕಿಂಗ್"],
  one: ["1", "one", "ek", "एक", "ஒன்று", "ஒண்ணு", "ondru", "ఒకటి", "okati", "এক", "એક", "ಒಂದು", "ondu", "first", "pehla", "पहला"],
  three: ["3", "three", "teen", "तीन", "மூன்று", "moonu", "మూడు", "moodu", "তিন", "ત્રણ", "ಮೂರು", "mooru", "third"],
  nine: ["9", "nine", "nau", "नौ", "नऊ", "ஒன்பது", "ஒன்ப", "onbadhu", "తొమ్మిది", "తొమ్మిద", "nau", "নটা", "নয়", "નવ", "ಒಂಬತ್ತು", "ಒಂಬತ್ತ", "ombattu"],
  ten: ["10", "ten", "das", "दस", "दहा", "daha", "பத்து", "pathu", "పది", "padi", "দশ", "দশটা", "દસ", "ಹತ್ತು", "hattu"],
  half: [
    "thirty", "half", "half past", "saade", "sade", "sadhe", "साढ़े", "साढे", "साडे", "साडेनऊ",
    "அரை", "ஒன்பதரை", "arai", "న్నర", "సగం", "30", "সাড়ে", "সারে", "સાડા", "ವರೆ", "ಅರ್ಧ",
  ],
} as const;

const HINGLISH = [
  "hai", "hain", "jaana", "jana", "chahiye", "chaiye", "wali", "wala", "mujhe", "mera", "meri", "karo", "kar",
  "nahi", "haan", "kal", "aaj", "baje", "aur", "bhi", "ko", "ka", "ki", "se", "mein", "kya", "acha", "theek",
];
const MARATHI_LATIN = ["udya", "aahe", "mala", "pahije", "hoy", "nako", "jaycha", "jaaycha", "kara", "ani", "bara"];
const TANGLISH = ["naalai", "nalai", "venum", "vendum", "poganum", "ponum", "enakku", "sari", "illai", "aama", "pannu", "da"];
const MARATHI_DEVANAGARI = [
  "आहे", "उद्या", "होय", "नाही", "मला", "जायचे", "जायचंय", "पाहिजे", "रुग्णालय", "थांबा", "आणि", "नको", "करा", "मध्ये", "दवाखान्यात",
];

const SCRIPT_RANGES: [ReplyLang, RegExp][] = [
  ["hi", /[ऀ-ॿ]/u],
  ["bn", /[ঀ-৿]/u],
  ["gu", /[઀-૿]/u],
  ["ta", /[஀-௿]/u],
  ["te", /[ఀ-౿]/u],
  ["kn", /[ಀ-೿]/u],
];

/**
 * Dominant language of one input, or null when it is language-neutral
 * ("9:30", "Gate 1"), in which case the caller keeps the previous reply language.
 */
export function detectLanguage(raw: string): ReplyLang | null {
  const norm = normalize(raw);
  const counts = new Map<ReplyLang, number>();
  let latin = 0;
  for (const ch of norm) {
    if (/[a-z]/.test(ch)) latin++;
    for (const [lang, re] of SCRIPT_RANGES) if (re.test(ch)) counts.set(lang, (counts.get(lang) ?? 0) + 1);
  }
  let best: ReplyLang | null = null;
  let bestN = 0;
  for (const [lang, n] of counts) if (n > bestN) [best, bestN] = [lang, n];

  if (best && bestN >= latin * 0.5) {
    if (best === "hi" && hasAny(norm, MARATHI_DEVANAGARI)) return "mr";
    return best;
  }
  if (latin === 0) return null;

  const t = tokens(norm);
  // One romanized word ("haan", "ok") is not enough evidence to switch the reply language.
  if (t.length < 2) return null;
  const words = (list: readonly string[]) => t.filter((w) => list.includes(w)).length;
  const mr = words(MARATHI_LATIN);
  const ta = words(TANGLISH);
  const hi = words(HINGLISH);
  if (mr > 0 && mr >= hi) return "mr";
  if (ta > 0 && ta >= hi) return "ta";
  if (hi > 0) return "hinglish";
  // Short neutral answers ("Gate 1", "Ruby Hall") don't change the reply language.
  const contentWords = t.filter((w) => /^[a-z]{3,}$/.test(w));
  if (contentWords.length >= 3) return "en";
  return null;
}

function parseTime(norm: string): Slot | null {
  // Don't read "Gate 1" / "Gate 3" / "Bay B" as a time.
  let s = stripPhrases(norm, [...VOCAB.gate.flatMap((g) => [`${g} 1`, `${g} 3`, `${g} one`, `${g} three`]), "bay b"]);
  const m = s.match(/(?:^|\s)(\d{1,2})(?::(\d{2}))?(?:\s?(?:am|baje|o clock|oclock|बजे|வாக்கில்|మణికి|টায়|વાગ્યે|ಗಂಟೆ))?(?=\s|$)/);
  if (m) {
    const h = Number(m[1]);
    const min = m[2] ? Number(m[2]) : null;
    if (h === 9 && (min === null || min === 0)) return hasAny(s, VOCAB.half) ? "09:30" : "09:00";
    if (h === 9 && min === 30) return "09:30";
    if (h === 10 && (min === null || min === 0)) return "10:00";
    if (h === 930 || m[0].trim() === "930") return "09:30";
    return null;
  }
  if (/(?:^|\s)930(?:\s|$)/.test(s)) return "09:30";
  s = ` ${s} `;
  const nine = hasAny(s, VOCAB.nine);
  const ten = hasAny(s, VOCAB.ten);
  const half = hasAny(s, VOCAB.half);
  if (nine && half) return "09:30";
  if (nine) return "09:00";
  if (ten) return "10:00";
  return null;
}

function parsePickup(norm: string): Extraction["pickup"] {
  if (hasAny(norm, VOCAB.parking)) return "Parking Bay B";
  if (hasAny(norm, VOCAB.gate)) {
    // Look at the words right after "gate".
    const after = norm.split(/gate|गेट|கேட்|గేట్|গেট|ગેટ|ಗೇಟ್/u).slice(1).join(" ").trim().split(" ").slice(0, 2).join(" ");
    if (hasAny(after, VOCAB.three)) return "Gate 3";
    if (hasAny(after, VOCAB.one)) return "Gate 1";
  }
  return null;
}

export function keywordParse(raw: string, now: Date = new Date()): Extraction {
  const norm = normalize(raw);
  const out: Extraction = { ...EMPTY };

  const wantsCab = hasAny(norm, VOCAB.cab);
  const wheelchair = hasAny(norm, VOCAB.wheelchair);
  const hospital = hasAny(norm, VOCAB.hospital);
  const ruby = hasAny(norm, VOCAB.ruby);
  const jehangir = hasAny(norm, VOCAB.jehangir);

  if (hasAny(norm, VOCAB.medicine)) out.service = "medicine";
  else if (hasAny(norm, VOCAB.groceries)) out.service = "groceries";
  else if (wantsCab) out.service = "cab";
  else if (hospital && hasAny(norm, VOCAB.assist) && wheelchair) out.service = "hospital_assistance";

  if (ruby && !jehangir) out.destination = "Ruby Hall Clinic";
  else if (jehangir && !ruby) out.destination = "Jehangir Hospital";
  else if (hospital) out.destination = "hospital";

  if (hasAny(norm, VOCAB.tomorrow)) out.date = tomorrowISO(now);
  else if (hasAny(norm, VOCAB.today)) out.date = todayISO(now);

  out.time = parseTime(norm);
  out.pickup = parsePickup(norm);

  if (wheelchair) out.mobility_need = "wheelchair";
  // Wheelchair *help/assistance* (at the hospital) is a separate, explicit request.
  if (wheelchair && hasAny(norm, VOCAB.assist)) out.assistance = "wheelchair_at_entrance";

  return out;
}
