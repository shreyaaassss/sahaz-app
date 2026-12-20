import type { PickupName } from "./schema";

/** PRD §9: exactly this data. Nothing else may be offered. */
export type Cab = {
  id: "citycare" | "saferide" | "quickgo";
  name: string;
  ramp: boolean;
  fare: number;
  etaMin: number;
  driver: string;
  /** Deliberately invalid number (+91 00000…): demo only, never connects to a real person. */
  phone: string;
  vehicle: string;
};

export const CABS: Cab[] = [
  { id: "citycare", name: "CityCare Ramp Cab", ramp: true, fare: 450, etaMin: 10, driver: "Ramesh Patil", phone: "+91 00000 10451", vehicle: "MH 12 DEMO 4501" },
  { id: "saferide", name: "SafeRide Lift Van", ramp: true, fare: 520, etaMin: 15, driver: "Sunita Jadhav", phone: "+91 00000 10522", vehicle: "MH 12 DEMO 5202" },
  { id: "quickgo", name: "QuickGo Sedan", ramp: false, fare: 300, etaMin: 5, driver: "Imran Shaikh", phone: "+91 00000 10303", vehicle: "MH 12 DEMO 3003" },
];

export type PickupFeature = "ramp" | "lift" | "no_lift" | "stairs_only";

export type Pickup = {
  name: PickupName;
  features: PickupFeature[];
  stepFree: boolean;
};

export const PICKUP_POINTS: Pickup[] = [
  { name: "Gate 1", features: ["ramp", "lift"], stepFree: true },
  { name: "Parking Bay B", features: ["ramp", "no_lift"], stepFree: true },
  { name: "Gate 3", features: ["stairs_only"], stepFree: false },
];

export const ORIGIN = "Pune Railway Station";

/** Demo contacts for the other two bookings. All numbers are deliberately invalid. */
export const STATION_DESK = { name: "Pune Station accessibility desk (demo)", phone: "+91 00000 20100" };

export const HOSPITAL_DESKS: Record<string, { desk: string; attendant: string; phone: string }> = {
  "Ruby Hall Clinic": { desk: "Ruby Hall Clinic help desk (demo)", attendant: "Kavita More", phone: "+91 00000 30111" },
  "Jehangir Hospital": { desk: "Jehangir Hospital help desk (demo)", attendant: "Farah Khan", phone: "+91 00000 30222" },
};

/** Demo stores for medicine and grocery orders. */
export const STORES = {
  medicine: { name: "CareWell Pharmacy (demo)", partner: "Anil Kumar", phone: "+91 00000 40141", etaMin: 45 },
  groceries: { name: "FreshKart (demo)", partner: "Pooja Shinde", phone: "+91 00000 50151", etaMin: 60 },
} as const;
export type StoreKind = keyof typeof STORES;

export const LATENCY_MS = 1000;

/** Every provider call goes through this, with the 1-second simulated latency. */
export function simulate<T>(value: T, ms: number = LATENCY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}
