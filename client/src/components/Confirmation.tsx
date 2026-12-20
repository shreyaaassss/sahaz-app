"use client";

import { useState } from "react";
import type { Booking, Plan } from "@/lib/machine";
import type { Lang } from "@/lib/schema";
import { ui } from "@/lib/i18n";
import { displayTime } from "@/lib/date";
import { HOSPITAL_DESKS, ORIGIN, STATION_DESK } from "@/lib/mockData";
import { t } from "@/lib/i18n/app";
import { DemoContact } from "./DemoContact";
import { Btn, DemoLabel } from "./ui";
import { Accessibility, CircleCheck, Copy, HandHelping, MapPin, type LucideIcon } from "lucide-react";
import { dayLabel } from "./PlanReview";

export function caregiverSummary(plan: Plan, bookings: Booking[], lang: Lang, caregiver: string) {
  const u = (k: Parameters<typeof ui>[1]) => ui(lang, k);
  const id = (k: Booking["kind"]) => bookings.find((b) => b.kind === k)?.id ?? "";
  return [
    `${u("summaryFor")} · ${caregiver}`,
    `${dayLabel(plan.date, lang)} · ${displayTime(plan.time)}`,
    `${u("cardCab")}: ${plan.cab.name} (${id("cab")}) · ${u("driver")}: ${plan.cab.driver}, ${plan.cab.phone} (${t(lang, "demoNumber")}) · ${plan.cab.vehicle} · ₹${plan.cab.fare}`,
    `${u("cardPickup")}: ${plan.pickup.name}, ${ORIGIN} (${id("pickup")}) · ${STATION_DESK.phone}`,
    plan.assistance
      ? `${u("cardAssist")}: ${u("assistDesc")}, ${plan.hospital} (${id("assistance")}) · ${HOSPITAL_DESKS[plan.hospital]?.phone ?? ""}`
      : `→ ${plan.hospital}`,
    u("demoLabel"),
  ].join("\n");
}

export function Confirmation({
  plan, bookings, lang, caregiver, onCancelAll, onNew,
}: {
  plan: Plan; bookings: Booking[]; lang: Lang; caregiver: string; onCancelAll: () => void; onNew: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const u = (k: Parameters<typeof ui>[1]) => ui(lang, k);
  const summary = caregiverSummary(plan, bookings, lang, caregiver);

  async function share() {
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      /* clipboard can be blocked; the summary is still shown on screen */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const desk = HOSPITAL_DESKS[plan.hospital];
  const rows: { kind: Booking["kind"]; icon: LucideIcon; title: string; body: string; contact: { role: string; name: string; phone: string } }[] = [
    {
      kind: "cab", icon: Accessibility, title: `${u("cardCab")}: ${plan.cab.name}`,
      body: `${t(lang, "vehicle")}: ${plan.cab.vehicle} · ₹${plan.cab.fare}`,
      contact: { role: u("driver"), name: plan.cab.driver, phone: plan.cab.phone },
    },
    {
      kind: "pickup", icon: MapPin, title: `${u("cardPickup")}: ${plan.pickup.name}`,
      body: `${ORIGIN} · ${dayLabel(plan.date, lang)} · ${displayTime(plan.time)}`,
      contact: { role: t(lang, "stationDesk"), name: "Pune Station", phone: STATION_DESK.phone },
    },
    {
      kind: "assistance", icon: HandHelping, title: u("cardAssist"),
      body: `${u("assistDesc")} · ${plan.hospital}`,
      contact: { role: `${t(lang, "hospitalDesk")} · ${t(lang, "attendant")}`, name: desk?.attendant ?? "", phone: desk?.phone ?? "" },
    },
  ];

  return (
    <div className="space-y-3">
      <h2 className="flex items-center gap-2 text-2xl font-bold text-ok">
        <CircleCheck className="h-7 w-7" aria-hidden="true" /> {u("bookedTitle")}
      </h2>
      <DemoLabel text={t(lang, "cabUnavailable")} />
      <ul className="space-y-3">
        {rows
          .filter((r) => bookings.some((b) => b.kind === r.kind))
          .map((r) => (
            <li key={r.kind} className="rounded-3xl border-2 border-ok/40 bg-card p-4">
              <div className="flex items-start gap-3">
                <r.icon aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-ok" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{r.title}</p>
                  <p className="text-muted">{r.body}</p>
                  <DemoContact lang={lang} role={r.contact.role} name={r.contact.name} phone={r.contact.phone} />
                  <p className="mt-1 font-mono text-lg font-bold tracking-wider">
                    <span className="sr-only">{u("bookingId")}: </span>
                    {bookings.find((b) => b.kind === r.kind)?.id}
                  </p>
                </div>
              </div>
            </li>
          ))}
      </ul>

      <p className="text-sm font-semibold text-muted">{t(lang, "demoServicesNote")}</p>
      <details className="rounded-2xl border-2 border-line bg-card p-3">
        <summary className="min-h-12 cursor-pointer py-2 font-semibold">{u("shareCaregiver")}: {caregiver}</summary>
        <pre className="mt-2 whitespace-pre-wrap font-sans text-sm">{summary}</pre>
      </details>
      <Btn variant="primary" className="w-full" onClick={share}>
        <Copy className="h-5 w-5" aria-hidden="true" /> {u("shareCaregiver")}
      </Btn>
      <p role="status" aria-live="polite" className="min-h-6 text-center font-semibold text-ok">
        {copied ? u("copied") : ""}
      </p>
      <div className="grid grid-cols-2 gap-3">
        <Btn variant="danger" onClick={onCancelAll}>{u("cancelAll")}</Btn>
        <Btn onClick={onNew}>{u("newRequest")}</Btn>
      </div>
    </div>
  );
}
