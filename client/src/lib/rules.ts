import { CABS, PICKUP_POINTS, type Cab, type Pickup } from "./mockData";

type Need = "wheelchair" | "none" | null;

/**
 * Business rule 1 & 2 (PRD §9): enforced in code on the data, never left to the LLM.
 * A wheelchair user only ever sees ramp cabs. If ramp cabs are disabled (demo toggle),
 * the answer is an empty list, never a fallback to a non-ramp cab.
 */
export function availableCabs(need: Need, rampCabsDisabled: boolean): Cab[] {
  return CABS.filter((c) => {
    if (rampCabsDisabled && c.ramp) return false;
    if (need === "wheelchair" && !c.ramp) return false;
    return true;
  });
}

/** A wheelchair user only ever sees step-free pickup points. */
export function availablePickups(need: Need): Pickup[] {
  return PICKUP_POINTS.filter((p) => need !== "wheelchair" || p.stepFree);
}

export function isPickupAllowed(name: string, need: Need): boolean {
  return availablePickups(need).some((p) => p.name === name);
}

export function isCabAllowed(id: Cab["id"], need: Need, rampCabsDisabled: boolean): boolean {
  return availableCabs(need, rampCabsDisabled).some((c) => c.id === id);
}
