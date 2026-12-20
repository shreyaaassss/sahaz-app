import { CABS, PICKUP_POINTS, type Cab, type Pickup } from "./mockData";
import { availableCabs, availablePickups, isCabAllowed, isPickupAllowed } from "./rules";
import { EMPTY, TIMES, type Extraction, type PickupName, type ReplyLang, type Slot } from "./schema";
import { HOSPITALS } from "./schema";
import { today as todayISO, tomorrow as tomorrowISO } from "./date";
import type { Command } from "./commands";

/* ----------------------------------------------------------------------------
 * Conversation state machine (PRD §7).
 * Active: idle → filling → planning → confirming → booking → booked (+ cancelled).
 * Listening / understanding are transient UI activities layered on top (useSahaz).
 * Side states: paused and error (noise fallback) are reachable from any state.
 * Booking is only reachable from "confirming" (affirmative word or Confirm button).
 * The reducer is pure: randomness (booking IDs) and settings arrive in events.
 * -------------------------------------------------------------------------- */

export type Phase = "idle" | "filling" | "planning" | "confirming" | "booking" | "booked" | "cancelled";

export type Field =
  | "service"
  | "mobility_need"
  | "destination"
  | "date"
  | "time"
  | "pickup"
  | "assistance"
  | "cab"
  | "change_what"
  | "no_cab"
  | "help_call";

/** A localizable message part: rendered by i18n `say[k](p)`. */
export type Part = { k: string; p?: Record<string, string | number | boolean | null> };

export type OptionPayload =
  | { slots: Partial<Extraction> }
  | { cab: Cab["id"] }
  | { yes: true }
  | { no: true }
  | { command: Command }
  | { edit: Field }
  | { newRequest: true }
  | { helpCall: true }
  | { back: true }
  /** Leave the conversation for a demo service page (medicine / groceries). */
  | { go: string };

export type Option = { id: string; label: Part; payload: OptionPayload };

export type Plan = {
  cab: Cab;
  pickup: Pickup;
  assistance: boolean;
  hospital: string;
  date: string;
  time: Slot;
};

export type Booking = { kind: "cab" | "pickup" | "assistance"; id: string };

type Snapshot = { parts: Part[]; options: Option[]; asking: Field | null };

export type State = {
  phase: Phase;
  slots: Extraction;
  cabId: Cab["id"] | null;
  asking: Field | null;
  lastFilled: (keyof Extraction)[];
  plan: Plan | null;
  bookings: Booking[] | null;
  parts: Part[];
  options: Option[];
  replyLang: ReplyLang;
  failures: number;
  turns: number;
  paused: boolean;
  forceText: boolean;
  helpReturn: Snapshot | null;
  pauseReturn: Snapshot | null;
  /** Bumped whenever Sahaz says something new, so the UI knows to speak it. */
  utterance: number;
  /** Device "now" is injected so tomorrow = device date + 1 is testable. */
  now: number;
  settings: Settings;
};

export type Settings = {
  rampCabsDisabled: boolean;
  /** Details the user declared in their profile (e.g. wheelchair user). Not a guess. */
  preset?: Partial<Extraction>;
};

export type Event =
  | { type: "input"; extraction: Extraction; lang: ReplyLang | null; unsupported?: "home" }
  | { type: "command"; command: Command; extraction?: Extraction; lang: ReplyLang | null }
  | { type: "yes"; lang: ReplyLang | null }
  | { type: "no"; lang: ReplyLang | null; extraction?: Extraction }
  | { type: "option"; option: Option }
  | { type: "unclear"; reason: string }
  | { type: "edit"; field: Field }
  | { type: "planReady" }
  | { type: "booked"; ids: [string, string, string] }
  | { type: "setLang"; lang: ReplyLang }
  | { type: "inactivityPrompt" }
  | { type: "pause"; reason: "stop" | "inactivity" }
  | { type: "resume" }
  | { type: "settingsChanged"; settings: Settings }
  | { type: "reset" }
  /** Device clock, refreshed before every input so "tomorrow" is always device date + 1. */
  | { type: "tick"; now: number };

export function initialState(lang: ReplyLang, now: number = 0, settings: Settings = { rampCabsDisabled: false }): State {
  return {
    phase: "idle",
    slots: { ...EMPTY, ...settings.preset },
    cabId: null,
    asking: null,
    lastFilled: [],
    plan: null,
    bookings: null,
    parts: [{ k: "greet" }],
    options: [],
    replyLang: lang,
    failures: 0,
    turns: 0,
    paused: false,
    forceText: false,
    helpReturn: null,
    pauseReturn: null,
    utterance: 1,
    now,
    settings,
  };
}

/* ------------------------------- options ---------------------------------- */

const opt = (id: string, label: Part, payload: OptionPayload): Option => ({ id, label, payload });

function optionsFor(field: Field, s: State): Option[] {
  const need = s.slots.mobility_need;
  const now = new Date(s.now);
  switch (field) {
    case "service":
      return [
        opt("svc-cab", { k: "opt.cabToHospital" }, { slots: { service: "cab", destination: "hospital" } }),
        opt("svc-med", { k: "opt.medicine" }, { slots: { service: "medicine" } }),
        opt("svc-help", { k: "opt.help" }, { command: "help" }),
      ];
    case "mobility_need":
      return [
        opt("mob-yes", { k: "opt.wheelchairYes" }, { slots: { mobility_need: "wheelchair" } }),
        opt("mob-no", { k: "opt.wheelchairNo" }, { slots: { mobility_need: "none" } }),
      ];
    case "destination":
      return HOSPITALS.map((h) => opt(`dest-${h}`, { k: "lit", p: { text: h } }, { slots: { destination: h } }));
    case "date":
      return [
        opt("date-today", { k: "opt.today" }, { slots: { date: todayISO(now) } }),
        opt("date-tomorrow", { k: "opt.tomorrow" }, { slots: { date: tomorrowISO(now) } }),
      ];
    case "time":
      return TIMES.map((t) => opt(`time-${t}`, { k: "time", p: { t } }, { slots: { time: t } }));
    case "pickup":
      return availablePickups(need).map((p) =>
        opt(`pick-${p.name}`, { k: "pickupOpt", p: { name: p.name } }, { slots: { pickup: p.name } }),
      );
    case "assistance":
      return [
        opt("as-yes", { k: "opt.assistYes" }, { slots: { assistance: "wheelchair_at_entrance" } }),
        opt("as-no", { k: "opt.assistNo" }, { slots: { assistance: "none" } }),
      ];
    case "cab":
      return availableCabs(need, s.settings.rampCabsDisabled).map((c) =>
        opt(`cab-${c.id}`, { k: "cabOpt", p: { id: c.id } }, { cab: c.id }),
      );
    case "change_what":
      return [
        opt("chg-dest", { k: "opt.changeHospital" }, { edit: "destination" }),
        opt("chg-time", { k: "opt.changeTime" }, { edit: "time" }),
        opt("chg-pick", { k: "opt.changePickup" }, { edit: "pickup" }),
      ];
    case "no_cab": {
      const later = TIMES.filter((t) => !s.slots.time || t > s.slots.time);
      const otherPickups = availablePickups(need).filter((p) => p.name !== s.slots.pickup);
      const out: Option[] = [];
      if (later[0]) out.push(opt(`nc-time-${later[0]}`, { k: "opt.laterTime", p: { t: later[0] } }, { slots: { time: later[0] } }));
      if (otherPickups[0])
        out.push(opt(`nc-pick-${otherPickups[0].name}`, { k: "opt.otherPickup", p: { name: otherPickups[0].name } }, { slots: { pickup: otherPickups[0].name } }));
      out.push(opt("nc-cancel", { k: "opt.cancel" }, { command: "cancel" }));
      return out;
    }
    case "help_call":
      return [
        opt("help-call", { k: "opt.callCaregiver" }, { helpCall: true }),
        opt("help-back", { k: "opt.back" }, { back: true }),
      ];
  }
}

/* ------------------------------ helpers ----------------------------------- */

function say(s: State, parts: Part[], asking: Field | null, options?: Option[]): State {
  return {
    ...s,
    parts,
    asking,
    options: options ?? (asking ? optionsFor(asking, s) : []),
    utterance: s.utterance + 1,
  };
}

function withLang(s: State, lang: ReplyLang | null): State {
  return lang ? { ...s, replyLang: lang } : s;
}

const ORDER: (keyof Extraction)[] = ["service", "mobility_need", "destination", "date", "time", "pickup", "assistance"];

function missing(slots: Extraction): keyof Extraction | null {
  for (const f of ORDER) {
    const v = slots[f];
    if (v === null) return f;
    if (f === "destination" && v === "hospital") return f;
  }
  return null;
}

const inPlanPhase = (p: Phase) => p === "confirming" || p === "booked" || p === "planning";

/**
 * Merge newly extracted fields. Returns the new state plus any "intro" parts
 * (e.g. refusing an inaccessible pickup point).
 */
function merge(s: State, ext: Partial<Extraction>): { s: State; intro: Part[]; changed: (keyof Extraction)[] } {
  const slots = { ...s.slots };
  const intro: Part[] = [];
  const changed: (keyof Extraction)[] = [];
  for (const key of Object.keys(ext) as (keyof Extraction)[]) {
    const v = ext[key];
    if (v === null || v === undefined) continue;
    // A generic "hospital" never overwrites a specific hospital already chosen.
    if (key === "destination" && v === "hospital" && slots.destination && slots.destination !== "hospital") continue;
    if (slots[key] !== v) {
      (slots as Record<string, unknown>)[key] = v;
      changed.push(key);
    }
  }
  // Never silently downgrade accessibility: refuse a stairs-only pickup for a wheelchair user.
  if (slots.pickup && slots.mobility_need && !isPickupAllowed(slots.pickup, slots.mobility_need)) {
    intro.push({ k: "pickupNotAccessible", p: { name: slots.pickup } });
    slots.pickup = null;
  }
  return { s: { ...s, slots }, intro, changed: changed.filter((c) => slots[c] !== null) };
}

/** Decide what to do next after slots changed. */
function advance(s: State, intro: Part[], changed: (keyof Extraction)[]): State {
  let state = { ...s, failures: 0, lastFilled: changed.length ? changed : s.lastFilled };

  // Unsupported services exist only as board tiles (PRD non-goals).
  if (state.slots.service === "medicine" || state.slots.service === "groceries") {
    const svc = state.slots.service;
    state = { ...state, slots: { ...state.slots, service: null } };
    return say({ ...state, phase: "filling" }, [...intro, { k: "serviceNotAvailable", p: { svc } }], "service", [
      opt(`go-${svc}`, { k: "opt.demoOrder" }, { go: `/delivery/${svc}` }),
      opt("svc-cab", { k: "opt.cabToHospital" }, { slots: { service: "cab", destination: "hospital" } }),
    ]);
  }
  if (state.slots.service === "help") {
    state = { ...state, slots: { ...state.slots, service: null } };
    return openHelp(state);
  }

  // Changes after planning: re-plan, keep the other cards, re-ask confirmation.
  if (inPlanPhase(state.phase) && state.plan) {
    const next = missing(state.slots);
    if (next) return say({ ...state, phase: "filling" }, [...intro, { k: `ask.${next}` }], next);
    const echo: Part[] = changed.length === 1 ? [{ k: "echo", p: echoParams(state, changed[0]) }] : [];
    return { ...say(state, [...intro, ...echo, { k: "checking" }], null, []), phase: "planning", bookings: null };
  }

  const next = missing(state.slots);
  if (next) {
    const echo: Part[] = [];
    if (changed.length >= 2) echo.push({ k: "readback", p: readbackParams(state) });
    else if (changed.length === 1) echo.push({ k: "echo", p: echoParams(state, changed[0]) });
    return say({ ...state, phase: "filling" }, [...intro, ...echo, { k: `ask.${next}` }], next);
  }

  const echo: Part[] = changed.length === 1 ? [{ k: "echo", p: echoParams(state, changed[0]) }] : [];
  return { ...say(state, [...intro, ...echo, { k: "checking" }], null, []), phase: "planning" };
}

export function readbackParams(s: State) {
  const now = new Date(s.now);
  const day = s.slots.date === tomorrowISO(now) ? "tomorrow" : s.slots.date === todayISO(now) ? "today" : s.slots.date;
  return {
    service: s.slots.service,
    wheelchair: s.slots.mobility_need === "wheelchair",
    hospital: s.slots.destination === "hospital" ? null : s.slots.destination,
    day,
    time: s.slots.time,
    pickup: s.slots.pickup,
    assist: s.slots.assistance === "wheelchair_at_entrance",
  };
}

function echoParams(s: State, field: keyof Extraction) {
  return { field, ...readbackParams(s) };
}

function openHelp(s: State): State {
  const helpReturn: Snapshot = s.helpReturn ?? { parts: s.parts, options: s.options, asking: s.asking };
  return say({ ...s, helpReturn }, [{ k: "helpOffer" }], "help_call");
}

function closeHelp(s: State): State {
  if (!s.helpReturn) return s;
  const r = s.helpReturn;
  return { ...s, helpReturn: null, parts: r.parts, options: r.options, asking: r.asking, utterance: s.utterance + 1 };
}

function cancel(s: State): State {
  if (s.phase === "booked" && s.bookings) {
    return say(
      { ...s, phase: "cancelled", bookings: null, helpReturn: null },
      [{ k: "allCancelled" }],
      null,
      [opt("new", { k: "opt.newRequest" }, { newRequest: true })],
    );
  }
  const fresh = initialState(s.replyLang, s.now, s.settings);
  return { ...fresh, turns: s.turns, forceText: s.forceText, parts: [{ k: "cancelled" }], utterance: s.utterance + 1 };
}

function askChange(s: State): State {
  return say(s, [{ k: "ask.change_what" }], "change_what");
}

function confirm(s: State): State {
  if (s.phase !== "confirming" || !s.plan) return s;
  return { ...say(s, [{ k: "booking" }], null, []), phase: "booking" };
}

/* ------------------------------ reducer ----------------------------------- */

export function reducer(state: State, ev: Event): State {
  switch (ev.type) {
    case "tick":
      return state.now === ev.now ? state : { ...state, now: ev.now };

    case "reset":
      return { ...initialState(state.replyLang, state.now, state.settings), utterance: state.utterance + 1 };

    case "setLang":
      // Switching language keeps all state; the current message is re-rendered.
      return { ...state, replyLang: ev.lang, utterance: state.utterance + 1 };

    case "inactivityPrompt":
      return { ...state, parts: [{ k: "stillThere" }, ...state.parts.filter((p) => p.k !== "stillThere")], utterance: state.utterance + 1 };

    case "pause": {
      const pauseReturn: Snapshot = { parts: state.parts.filter((p) => p.k !== "stillThere"), options: state.options, asking: state.asking };
      return { ...state, paused: true, pauseReturn, parts: [{ k: ev.reason === "stop" ? "stopped" : "pausedIdle" }], options: [], utterance: state.utterance + 1 };
    }

    case "resume": {
      const r = state.pauseReturn;
      if (!r) return { ...state, paused: false };
      return { ...state, paused: false, pauseReturn: null, parts: r.parts, options: r.options, asking: r.asking, utterance: state.utterance + 1 };
    }

    case "unclear": {
      const failures = state.failures + 1;
      const s = { ...state, failures, turns: state.turns + 1 };
      if (failures >= 2) {
        return say({ ...s, forceText: true }, [{ k: "noisyFallback" }, ...(s.asking ? [{ k: `ask.${s.asking}` }] : [])], s.asking, s.options);
      }
      return say(s, [{ k: "noisy" }, ...(s.asking ? [{ k: `ask.${s.asking}` }] : [])], s.asking, s.options);
    }

    case "command": {
      let s = withLang({ ...state, turns: state.turns + 1 }, ev.lang);
      switch (ev.command) {
        case "stop":
          return reducer(s, { type: "pause", reason: "stop" });
        case "help":
          return openHelp(s);
        case "cancel":
          return cancel(s);
        case "confirm":
          if (s.phase === "confirming") return confirm(s);
          return say(s, [{ k: "nothingToConfirm" }, ...(s.asking ? [{ k: `ask.${s.asking}` }] : [])], s.asking, s.options);
        case "change": {
          const ext = ev.extraction;
          if (ext && Object.values(ext).some((v) => v !== null)) {
            const m = merge(s, ext);
            if (m.changed.length || m.intro.length) return advance(m.s, m.intro, m.changed);
          }
          if (!s.plan) return say(s, [{ k: "changeWhatEarly" }, ...(s.asking ? [{ k: `ask.${s.asking}` }] : [{ k: "greetShort" }])], s.asking);
          s = { ...s, phase: s.phase === "booked" ? "booked" : s.phase };
          return askChange(s);
        }
      }
      return s;
    }

    case "yes": {
      const s = withLang({ ...state, turns: state.turns + 1 }, ev.lang);
      if (s.asking === "help_call") return say(s, [{ k: "calling" }], null, [opt("help-back", { k: "opt.back" }, { back: true })]);
      // Affirmatives count as Confirm only in the confirming state.
      if (s.phase === "confirming" && !s.asking) return confirm(s);
      if (s.asking === "mobility_need") return advance(...mergeAdv(s, { mobility_need: "wheelchair" }));
      if (s.asking === "assistance") return advance(...mergeAdv(s, { assistance: "wheelchair_at_entrance" }));
      // A "yes" to an echo-back simply moves on: repeat the current question.
      if (s.asking) return say(s, [{ k: `ask.${s.asking}` }], s.asking, s.options);
      return say(s, [{ k: "didntGet" }, { k: "greetShort" }], null);
    }

    case "no": {
      let s = withLang({ ...state, turns: state.turns + 1 }, ev.lang);
      // "No, 10 o'clock" — a correction carrying the new value.
      if (ev.extraction && Object.values(ev.extraction).some((v) => v !== null)) {
        const m = merge(s, ev.extraction);
        if (m.changed.length) return advance(m.s, m.intro, m.changed);
      }
      if (s.asking === "help_call") return closeHelp(s);
      if (s.asking === "mobility_need") return advance(...mergeAdv(s, { mobility_need: "none" }));
      if (s.asking === "assistance") return advance(...mergeAdv(s, { assistance: "none" }));
      if (s.phase === "confirming" && !s.asking) return askChange(s);
      // Misheard detail: re-ask only the detail that was just echoed back.
      if (s.lastFilled.length === 1 && s.phase === "filling") {
        const f = s.lastFilled[0];
        s = { ...s, slots: { ...s.slots, [f]: null }, lastFilled: [] };
        return say({ ...s, phase: "filling" }, [{ k: "sorryReask" }, { k: `ask.${f}` }], f as Field);
      }
      if (s.asking) return say(s, [{ k: `ask.${s.asking}` }], s.asking, s.options);
      return say(s, [{ k: "greetShort" }], null);
    }

    case "edit": {
      const s = { ...state, turns: state.turns + 1, phase: state.phase === "booked" ? state.phase : "confirming" as Phase };
      return say(s, [{ k: `ask.${ev.field}` }], ev.field);
    }

    case "option": {
      const p = ev.option.payload;
      const s = { ...state, turns: state.turns + 1, paused: false };
      if ("slots" in p) {
        const m = merge(s, p.slots);
        return advance(m.s, m.intro, m.changed);
      }
      if ("cab" in p) {
        const next = { ...s, cabId: p.cab };
        return { ...say(next, [{ k: "checking" }], null, []), phase: "planning", bookings: null };
      }
      if ("yes" in p) return reducer({ ...s, turns: s.turns - 1 }, { type: "yes", lang: null });
      if ("no" in p) return reducer({ ...s, turns: s.turns - 1 }, { type: "no", lang: null });
      if ("command" in p) return reducer({ ...s, turns: s.turns - 1 }, { type: "command", command: p.command, lang: null });
      if ("edit" in p) return reducer({ ...s, turns: s.turns - 1 }, { type: "edit", field: p.edit });
      if ("newRequest" in p) return { ...initialState(s.replyLang, s.now, s.settings), turns: 0, utterance: s.utterance + 1, parts: [{ k: "greetShort" }] };
      if ("helpCall" in p) return say(s, [{ k: "calling" }], null, [opt("help-back", { k: "opt.back" }, { back: true })]);
      if ("back" in p) return closeHelp(s);
      if ("go" in p) return state; // navigation is handled by the UI
      return s;
    }

    case "input": {
      const s = withLang({ ...state, turns: state.turns + 1, paused: false }, ev.lang);
      if (ev.unsupported === "home") {
        return say({ ...s, failures: 0 }, [{ k: "homeNotAvailable" }, { k: "ask.service" }], "service");
      }
      const m = merge(s, ev.extraction);
      if (m.changed.length === 0 && m.intro.length === 0) {
        // Unclear intent: ask again with options, never guess a booking.
        const failures = s.failures + 1;
        const forceText = s.forceText || failures >= 2;
        if (s.asking) return say({ ...s, failures, forceText }, [{ k: failures >= 2 ? "noisyFallback" : "didntGet" }, { k: `ask.${s.asking}` }], s.asking, s.options);
        return say({ ...s, failures, forceText, phase: s.phase === "idle" ? "filling" : s.phase }, [{ k: failures >= 2 ? "noisyFallback" : "didntGet" }, { k: "ask.service" }], "service");
      }
      return advance(m.s, m.intro, m.changed);
    }

    case "settingsChanged": {
      const presetChanged = JSON.stringify(ev.settings.preset ?? {}) !== JSON.stringify(state.settings.preset ?? {});
      let s = { ...state, settings: ev.settings };
      if (presetChanged && s.phase === "idle") s = { ...s, slots: { ...EMPTY, ...ev.settings.preset } };
      if ((s.phase === "confirming" || s.phase === "planning") && s.plan) {
        return { ...say(s, [{ k: "checking" }], null, []), phase: "planning" };
      }
      return s;
    }

    case "planReady": {
      if (state.phase !== "planning") return state;
      const need = state.slots.mobility_need;
      const cabs = availableCabs(need, state.settings.rampCabsDisabled);
      const pickup = PICKUP_POINTS.find((p) => p.name === state.slots.pickup);
      if (!pickup || !isPickupAllowed(pickup.name, need)) {
        return say({ ...state, phase: "filling", slots: { ...state.slots, pickup: null } }, [{ k: "ask.pickup" }], "pickup");
      }
      if (cabs.length === 0) {
        // No accessible provider: say so; never fall back to a non-ramp cab.
        return say({ ...state, phase: "filling", plan: null }, [{ k: "noCab", p: { time: state.slots.time } }], "no_cab");
      }
      const keep = state.cabId && isCabAllowed(state.cabId, need, state.settings.rampCabsDisabled) ? CABS.find((c) => c.id === state.cabId)! : cabs[0];
      const plan: Plan = {
        cab: keep,
        pickup,
        assistance: state.slots.assistance === "wheelchair_at_entrance",
        hospital: state.slots.destination!,
        date: state.slots.date!,
        time: state.slots.time as Slot,
      };
      const s = { ...state, plan, cabId: keep.id, phase: "confirming" as Phase };
      return say(s, [{ k: "planSummary", p: planParams(plan, s) }, { k: "askConfirm", p: { count: plan.assistance ? 3 : 2 } }], null, []);
    }

    case "booked": {
      if (state.phase !== "booking" || !state.plan) return state;
      const [a, b, c] = ev.ids;
      const bookings: Booking[] = [
        { kind: "cab", id: a },
        { kind: "pickup", id: b },
        ...(state.plan.assistance ? [{ kind: "assistance" as const, id: c }] : []),
      ];
      const s = { ...state, bookings, phase: "booked" as Phase };
      return say(s, [{ k: "done", p: { pickup: state.plan.pickup.name, time: state.plan.time } }], null, []);
    }
  }
}

function mergeAdv(s: State, ext: Partial<Extraction>): [State, Part[], (keyof Extraction)[]] {
  const m = merge(s, ext);
  return [m.s, m.intro, m.changed];
}

export function planParams(plan: Plan, s: State) {
  return {
    cab: plan.cab.name,
    fare: plan.cab.fare,
    eta: plan.cab.etaMin,
    pickup: plan.pickup.name,
    hospital: plan.hospital,
    day: readbackParams(s).day,
    time: plan.time,
    assist: plan.assistance,
  };
}

/** SZ- plus 4 digits, three distinct IDs. */
export function newBookingIds(rand: () => number = Math.random): [string, string, string] {
  const ids = new Set<string>();
  while (ids.size < 3) ids.add(`SZ-${String(Math.floor(rand() * 10000)).padStart(4, "0")}`);
  return [...ids] as [string, string, string];
}

export type { PickupName };
