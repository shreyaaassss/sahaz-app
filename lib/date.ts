/** Local device date as YYYY-MM-DD. "Tomorrow" = device date + 1 (PRD §5.2). */
export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function today(now: Date = new Date()): string {
  return isoDate(now);
}

export function tomorrow(now: Date = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return isoDate(d);
}

export function relativeDay(date: string, now: Date = new Date()): "today" | "tomorrow" | null {
  if (date === today(now)) return "today";
  if (date === tomorrow(now)) return "tomorrow";
  return null;
}

/** "09:30" → "9:30" for display and speech. */
export function displayTime(t: string): string {
  return t.replace(/^0/, "");
}
