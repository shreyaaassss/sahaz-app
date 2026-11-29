import type { PickupFeature } from "../mockData";

export type P = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Ctx = { caregiver: string; relation: string };

export const SAY_KEYS = [
  "greet", "greetShort", "readback", "echo",
  "ask.service", "ask.mobility_need", "ask.destination", "ask.date", "ask.time", "ask.pickup", "ask.assistance",
  "ask.cab", "ask.change_what", "ask.no_cab", "ask.help_call",
  "checking", "planSummary", "askConfirm", "booking", "done",
  "cancelled", "allCancelled", "stopped", "pausedIdle", "stillThere",
  "noisy", "noisyFallback", "didntGet", "sorryReask", "nothingToConfirm", "changeWhatEarly",
  "serviceNotAvailable", "homeNotAvailable", "pickupNotAccessible", "noCab",
  "helpOffer", "calling", "langSwitched", "speechFallback",
  "opt.cabToHospital", "opt.medicine", "opt.help", "opt.wheelchairYes", "opt.wheelchairNo",
  "opt.today", "opt.tomorrow", "opt.assistYes", "opt.assistNo", "opt.changeHospital", "opt.changeTime",
  "opt.changePickup", "opt.laterTime", "opt.otherPickup", "opt.cancel", "opt.callCaregiver", "opt.back", "opt.newRequest", "opt.demoOrder",
] as const;
export type SayKey = (typeof SAY_KEYS)[number];

/** Spoken/displayed Sahaz replies. Hinglish has its own set (romanized Hindi). */
export type SayDict = {
  words: { today: string; tomorrow: string; feature: Record<PickupFeature, string>; svc: Record<"medicine" | "groceries", string> };
  say: Record<SayKey, (p: P, c: Ctx) => string>;
};

export const UI_KEYS = [
  "tagline", "start", "startHint", "chooseLanguage",
  "micIdle", "micListening", "statusIdle", "statusListening", "statusUnderstanding", "statusSpeaking", "statusPaused",
  "statusError", "statusPlanning", "statusBooking", "statusBooked",
  "typeHere", "send", "board", "keyboard", "settings", "heardLog", "clear", "stop", "cancel", "help", "confirm", "change", "edit",
  "resume", "demoLabel", "shareCaregiver", "copied", "cancelAll", "newRequest",
  "language", "speechSpeed", "fontSize", "caregiverName", "caregiverRelation", "rampToggle", "rampToggleHint", "handsFree", "close",
  "cardCab", "cardPickup", "cardAssist", "fare", "eta", "driver", "min", "assistDesc", "assistNone", "bookingId",
  "you", "sahaz", "transcriptEmpty", "micDenied", "noSpeech", "langFallback", "noisyBanner",
  "turns", "sentence", "boardHint", "presets", "planTitle", "bookedTitle", "cancelledTitle", "emptyLog",
  "slow", "normal", "fast", "chipCab", "chipWheelchair", "chipAssist", "chipNoAssist", "summaryFor", "options", "reply",
] as const;
export type UiKey = (typeof UI_KEYS)[number];

export const TILE_IDS = ["cab", "hospital", "medicine", "groceries", "help", "yes", "no", "today", "tomorrow", "wheelchair", "home", "stop"] as const;
export type TileId = (typeof TILE_IDS)[number];

export type Dict = SayDict & {
  /** Language name in its own script. */
  name: string;
  ui: Record<UiKey, string>;
  tiles: Record<TileId, string>;
  presets: string[];
};
