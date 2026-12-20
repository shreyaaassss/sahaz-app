"use client";

import { Link } from "react-router-dom";
import { useState } from "react";
import { app, type AppData } from "@/lib/store";
import { t } from "@/lib/i18n/app";
import { ui } from "@/lib/i18n";
import { displayTime } from "@/lib/date";
import { Shell } from "./AppShell";
import { caregiverSummary } from "./Confirmation";
import { dayLabel } from "./PlanReview";
import { Btn, DemoLabel } from "./ui";
import { Accessibility, Car, Copy, HandHelping, MapPin, Mic } from "lucide-react";
import { DemoContact } from "./DemoContact";
import { OrderCard } from "./DemoOrderView";
import { HOSPITAL_DESKS, STATION_DESK } from "@/lib/mockData";

export function TripsView({ data }: { data: AppData }) {
  const lang = data.settings.lang;
  const [copied, setCopied] = useState<string | null>(null);

  async function share(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard can be blocked */
    }
    setCopied(id);
    setTimeout(() => setCopied(null), 2500);
  }

  return (
    <Shell data={data} title={t(lang, "tripsTitle")}>
      <DemoLabel text={t(lang, "demoServicesNote")} />
      {data.trips.length === 0 && data.orders.length > 0 ? null : data.trips.length === 0 ? (
        <div className="space-y-4 rounded-3xl border-2 border-dashed border-line p-6 text-center">
          <p className="text-lg">{t(lang, "noTrips")}</p>
          <Link to="/assistant?go=hospital" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-brand px-5 font-bold text-white">
            <Mic className="h-5 w-5" aria-hidden="true" /> {t(lang, "talk")}
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {data.trips.map((trip) => {
            const active = trip.status === "active";
            const summary = caregiverSummary(trip.plan, trip.bookings, lang, data.settings.caregiver);
            return (
              <li key={trip.id} className={`rounded-3xl border-2 p-4 ${active ? "border-ok/50 bg-card" : "border-line bg-paper opacity-80"}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-bold">
                      {dayLabel(trip.plan.date, lang)} · {displayTime(trip.plan.time)}
                    </p>
                    <p>{trip.plan.pickup.name} → {trip.plan.hospital}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${active ? "bg-ok-soft text-ok" : "bg-danger-soft text-danger"}`}>
                    {active ? t(lang, "active") : t(lang, "cancelledTrip")}
                  </span>
                </div>
                <ul className="mt-3 space-y-1 text-base">
                  <li className="flex items-center gap-2"><Accessibility className="h-5 w-5 text-brand" aria-hidden="true" /> {trip.plan.cab.name} · {ui(lang, "driver")}: {trip.plan.cab.driver} · ₹{trip.plan.cab.fare}</li>
                  {trip.bookings.map((b) => (
                    <li key={b.id} className="flex items-center gap-2 font-mono text-sm">
                      {(() => { const I = b.kind === "cab" ? Car : b.kind === "pickup" ? MapPin : HandHelping; return <I className="h-4 w-4 text-muted" aria-hidden="true" />; })()}
                      {b.id}
                    </li>
                  ))}
                </ul>
                {active && (
                  <>
                    <DemoContact lang={lang} role={ui(lang, "driver")} name={`${trip.plan.cab.driver} · ${trip.plan.cab.vehicle}`} phone={trip.plan.cab.phone} />
                    <DemoContact lang={lang} role={t(lang, "stationDesk")} name={trip.plan.pickup.name} phone={STATION_DESK.phone} />
                    {trip.plan.assistance && HOSPITAL_DESKS[trip.plan.hospital] && (
                      <DemoContact lang={lang} role={t(lang, "hospitalDesk")} name={HOSPITAL_DESKS[trip.plan.hospital].attendant} phone={HOSPITAL_DESKS[trip.plan.hospital].phone} />
                    )}
                  </>
                )}
                {active && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Btn onClick={() => share(trip.id, summary)}><Copy className="h-5 w-5" aria-hidden="true" /> {ui(lang, "shareCaregiver")}</Btn>
                    <Btn variant="danger" onClick={() => app.cancelTrip(trip.id)}>{ui(lang, "cancelAll")}</Btn>
                  </div>
                )}
                <p role="status" aria-live="polite" className="mt-1 min-h-6 text-center font-semibold text-ok">
                  {copied === trip.id ? ui(lang, "copied") : ""}
                </p>
              </li>
            );
          })}
        </ul>
      )}
      {data.orders.length > 0 && (
        <section aria-labelledby="orders-h" className="space-y-3">
          <h2 id="orders-h" className="text-2xl font-bold">{t(lang, "myOrders")}</h2>
          <ul className="space-y-3">
            {data.orders.map((o) => (
              <li key={o.id}>
                <OrderCard order={o} data={data} onCancel={() => app.cancelOrder(o.id)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </Shell>
  );
}
