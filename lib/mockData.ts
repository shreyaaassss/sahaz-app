import type { PickupName } from "./schema";

/** PRD §9: exactly this data. Nothing else may be offered. */
export type Cab = {
  id: "citycare" | "saferide" | "quickgo";
  name: string;
  ramp: boolean;
  fare: number;
  etaMin: number;
  driver: string;
};

export const CABS: Cab[] = [
  { id: "citycare", name: "CityCare Ramp Cab", ramp: true, fare: 450, etaMin: 10, driver: "Ramesh Patil" },
  { id: "saferide", name: "SafeRide Lift Van", ramp: true, fare: 520, etaMin: 15, driver: "Sunita Jadhav" },
  { id: "quickgo", name: "QuickGo Sedan", ramp: false, fare: 300, etaMin: 5, driver: "Imran Shaikh" },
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

export const LATENCY_MS = 1000;

/** Every provider call goes through this, with the 1-second simulated latency. */
export function simulate<T>(value: T, ms: number = LATENCY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}
