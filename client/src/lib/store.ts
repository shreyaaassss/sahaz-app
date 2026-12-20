import { useSyncExternalStore } from "react";
import type { Lang } from "./schema";
import type { Booking, Plan } from "./machine";

/**
 * App-wide data: onboarding, disability profile, preferences, barrier reports, orders, and trips.
 * Synced with the Express.js + MongoDB backend using a device-scoped clientId, with localStorage cache
 * for instant first paint and offline resilience.
 */

export const DISABILITIES = ["mobility", "vision", "hearing", "speech", "cognitive", "dexterity", "caregiver"] as const;
export type Disability = (typeof DISABILITIES)[number];

export type Settings = {
  lang: Lang;
  rate: number;
  fontScale: number;
  caregiver: string;
  relation: string;
  rampCabsDisabled: boolean;
  /** Listen automatically after each question. */
  handsFree: boolean;
  /** Read Sahaz's replies aloud. Off by default for Deaf / hard-of-hearing users. */
  speakReplies: boolean;
  /** Open the symbol board first (speech difficulty). */
  boardFirst: boolean;
  /** Fewer elements on screen, slower speech (memory / learning difficulty). */
  simpleMode: boolean;
  highContrast: boolean;
  /** Atkinson Hyperlegible: designed for low vision and dyslexia. */
  readableFont: boolean;
  reduceMotion: boolean;
  underlineLinks: boolean;
};

/** Shown to responders from the Emergency sheet. */
export type MedicalId = { bloodGroup: string; conditions: string; medicines: string; allergies: string; notes: string };

export const BARRIERS = ["stairs", "lift", "toilet", "parking", "signage", "other"] as const;
export type Barrier = (typeof BARRIERS)[number];
export type Report = { id: string; at: number; place: string; barrier: Barrier; details: string; photo?: string };

export type Profile = { name: string; disabilities: Disability[]; medical: MedicalId };

export type Trip = {
  id: string;
  at: number;
  plan: Plan;
  bookings: Booking[];
  status: "active" | "cancelled";
};

/** Demo medicine / grocery order. Nothing is really ordered. */
export type Order = {
  id: string;
  at: number;
  kind: "medicine" | "groceries";
  items: string;
  address: string;
  slot: "todayEvening" | "tomorrowMorning";
  status: "active" | "cancelled";
};

export type AppData = { onboarded: boolean; profile: Profile; settings: Settings; trips: Trip[]; reports: Report[]; orders: Order[] };

export const DEFAULT_SETTINGS: Settings = {
  lang: "en",
  rate: 1,
  fontScale: 1,
  caregiver: "Meena",
  relation: "daughter",
  rampCabsDisabled: false,
  handsFree: true,
  speakReplies: true,
  boardFirst: false,
  simpleMode: false,
  highContrast: false,
  readableFont: false,
  reduceMotion: false,
  underlineLinks: false,
};

export const EMPTY_MEDICAL: MedicalId = { bloodGroup: "", conditions: "", medicines: "", allergies: "", notes: "" };

const DEFAULT: AppData = {
  onboarded: false,
  profile: { name: "", disabilities: [], medical: EMPTY_MEDICAL },
  settings: DEFAULT_SETTINGS,
  trips: [],
  reports: [],
  orders: [],
};

/** Sensible starting preferences for each need. The user can change every one of them. */
export function settingsFor(d: Disability[], base: Settings): Settings {
  const has = (x: Disability) => d.includes(x);
  const s = { ...base, handsFree: true, speakReplies: true, boardFirst: false, simpleMode: false, highContrast: false, readableFont: false, reduceMotion: false, fontScale: 1, rate: 1 };
  if (has("vision")) Object.assign(s, { fontScale: 1.3, highContrast: true, handsFree: true, speakReplies: true, readableFont: true });
  if (has("dexterity")) Object.assign(s, { fontScale: Math.max(s.fontScale, 1.15), handsFree: true });
  if (has("cognitive")) Object.assign(s, { simpleMode: true, rate: 0.8, fontScale: Math.max(s.fontScale, 1.15), readableFont: true, reduceMotion: true });
  if (has("speech")) Object.assign(s, { boardFirst: true, handsFree: false });
  if (has("hearing")) Object.assign(s, { handsFree: false, speakReplies: has("vision") });
  return s;
}

const KEY = "sahaz.app.v1";
const CLIENT_ID_KEY = "sahaz.clientId";
let data: AppData | null = null;
let hydrated = false;
const listeners = new Set<() => void>();

export function getClientId(): string {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `sahaz-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return "sahaz-local-default";
  }
}

async function apiFetch(url: string, options?: RequestInit) {
  try {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function hydrateFromServer() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const clientId = getClientId();
  const [prof, trips, reports, orders] = await Promise.all([
    apiFetch(`/api/profile/${encodeURIComponent(clientId)}`),
    apiFetch(`/api/trips?clientId=${encodeURIComponent(clientId)}`),
    apiFetch(`/api/reports?clientId=${encodeURIComponent(clientId)}`),
    apiFetch(`/api/orders?clientId=${encodeURIComponent(clientId)}`),
  ]);

  if (!prof && !trips && !reports && !orders) return;
  const current = read();
  write({
    onboarded: prof?.onboarded ?? current.onboarded,
    profile: {
      ...DEFAULT.profile,
      ...current.profile,
      ...(prof?.profile ?? {}),
      medical: { ...EMPTY_MEDICAL, ...current.profile.medical, ...(prof?.profile?.medical ?? {}) },
    },
    settings: { ...DEFAULT_SETTINGS, ...current.settings, ...(prof?.settings ?? {}) },
    trips: Array.isArray(trips) ? trips : current.trips,
    reports: Array.isArray(reports) ? reports : current.reports,
    orders: Array.isArray(orders) ? orders : current.orders,
  });
}

function read(): AppData {
  if (data) return data;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<AppData>) : {};
    data = {
      ...DEFAULT,
      ...parsed,
      profile: { ...DEFAULT.profile, ...parsed.profile, medical: { ...EMPTY_MEDICAL, ...parsed.profile?.medical } },
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
      trips: parsed.trips ?? [],
      reports: parsed.reports ?? [],
      orders: parsed.orders ?? [],
    };
  } catch {
    data = DEFAULT;
  }
  return data;
}

function write(next: AppData) {
  data = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage may be unavailable (private mode); keep in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  if (!hydrated && typeof window !== "undefined") {
    void hydrateFromServer();
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      data = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useApp(): AppData | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export const app = {
  get: read,
  updateSettings(patch: Partial<Settings>) {
    const d = read();
    const nextSettings = { ...d.settings, ...patch };
    write({ ...d, settings: nextSettings });
    void apiFetch(`/api/profile/${encodeURIComponent(getClientId())}`, {
      method: "PUT",
      body: JSON.stringify({ settings: patch }),
    });
  },
  updateProfile(patch: Partial<Profile>) {
    const d = read();
    write({ ...d, profile: { ...d.profile, ...patch } });
    void apiFetch(`/api/profile/${encodeURIComponent(getClientId())}`, {
      method: "PUT",
      body: JSON.stringify({ profile: patch }),
    });
  },
  completeOnboarding(profile: Omit<Profile, "medical">, settings: Settings) {
    const d = read();
    write({ ...d, onboarded: true, profile: { ...d.profile, ...profile }, settings });
    void apiFetch(`/api/profile/${encodeURIComponent(getClientId())}`, {
      method: "PUT",
      body: JSON.stringify({ onboarded: true, profile, settings }),
    });
  },
  addTrip(t: Trip) {
    const d = read();
    if (d.trips.some((x) => x.id === t.id)) return;
    write({ ...d, trips: [t, ...d.trips] });
    void apiFetch("/api/trips", {
      method: "POST",
      body: JSON.stringify({ ...t, clientId: getClientId() }),
    });
  },
  cancelTrip(id: string) {
    const d = read();
    write({ ...d, trips: d.trips.map((t) => (t.id === id ? { ...t, status: "cancelled" as const } : t)) });
    void apiFetch(`/api/trips/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "cancelled" }),
    });
  },
  updateMedical(patch: Partial<MedicalId>) {
    const d = read();
    write({ ...d, profile: { ...d.profile, medical: { ...d.profile.medical, ...patch } } });
    void apiFetch(`/api/profile/${encodeURIComponent(getClientId())}`, {
      method: "PUT",
      body: JSON.stringify({ profile: { medical: patch } }),
    });
  },
  addReport(r: Report) {
    const d = read();
    write({ ...d, reports: [r, ...d.reports] });
    void apiFetch("/api/reports", {
      method: "POST",
      body: JSON.stringify({ ...r, clientId: getClientId() }),
    });
  },
  addOrder(o: Order) {
    const d = read();
    write({ ...d, orders: [o, ...d.orders] });
    void apiFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify({ ...o, clientId: getClientId() }),
    });
  },
  cancelOrder(id: string) {
    const d = read();
    write({ ...d, orders: d.orders.map((o) => (o.id === id ? { ...o, status: "cancelled" as const } : o)) });
    void apiFetch(`/api/orders/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "cancelled" }),
    });
  },
  reset() {
    const clientId = getClientId();
    try {
      localStorage.removeItem(KEY);
      sessionStorage.clear();
    } catch {
      /* ignore */
    }
    write(DEFAULT);
    void apiFetch(`/api/profile/${encodeURIComponent(clientId)}`, { method: "DELETE" });
  },
};
