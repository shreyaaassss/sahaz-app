import { CABS } from "../mockData";
import type { P, SayDict } from "./types";

export const t = (s: string | null | undefined) => (s ? s.replace(/^0/, "") : "");

export function dayWord(day: unknown, w: SayDict["words"]): string {
  if (day === "today") return w.today;
  if (day === "tomorrow") return w.tomorrow;
  return typeof day === "string" ? day : "";
}

/** Language-neutral compact echo: "Ruby Hall Clinic, tomorrow 9:30, Gate 1". */
export function echoBits(p: P, w: SayDict["words"]): string {
  const when = [dayWord(p.day, w), t(p.time)].filter(Boolean).join(" ");
  return [p.hospital, when, p.pickup].filter(Boolean).join(", ");
}

export const cab = (id: string) => CABS.find((c) => c.id === id)!;
export const rs = (n: number) => `₹${n}`;
