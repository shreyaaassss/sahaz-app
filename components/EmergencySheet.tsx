"use client";

import { useState } from "react";
import { HeartPulse, MapPin, Phone, PhoneCall } from "lucide-react";
import type { AppData } from "@/lib/store";
import { ui } from "@/lib/i18n";
import { t } from "@/lib/i18n/app";
import { Sheet } from "./ui";

/**
 * One tap from any page: call the caregiver (simulated), dial 112 (a real tel: link the user taps),
 * share location (simulated) and show the Medical ID to whoever is helping.
 */
export function EmergencySheet({ data, onClose }: { data: AppData; onClose: () => void }) {
  const lang = data.settings.lang;
  const name = data.settings.caregiver || "Meena";
  const med = data.profile.medical;
  const [status, setStatus] = useState("");
  const rows: [string, string][] = [
    [t(lang, "bloodGroup"), med.bloodGroup],
    [t(lang, "conditions"), med.conditions],
    [t(lang, "medicines"), med.medicines],
    [t(lang, "allergies"), med.allergies],
    [t(lang, "medNotes"), med.notes],
  ];
  const filled = rows.filter(([, v]) => v.trim());

  return (
    <Sheet title={t(lang, "emergency")} onClose={onClose} closeLabel={ui(lang, "close")}>
      <p className="mb-4 text-base text-muted">{t(lang, "emergencyHint")}</p>
      <div className="grid gap-3">
        <button
          type="button"
          onClick={() => setStatus(t(lang, "sosCalling", { name }))}
          className="flex min-h-16 items-center gap-3 rounded-2xl bg-danger px-4 text-left text-lg font-bold text-white hover:brightness-110"
        >
          <PhoneCall className="h-6 w-6 shrink-0" aria-hidden="true" />
          {t(lang, "callName", { name })}
        </button>
        <a href="tel:112" className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-danger bg-card px-4 text-lg font-bold text-danger hover:bg-danger-soft">
          <Phone className="h-6 w-6 shrink-0" aria-hidden="true" />
          {t(lang, "call112")}
        </a>
        <button
          type="button"
          onClick={() => setStatus(t(lang, "locationShared", { name }))}
          className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-line bg-card px-4 text-left text-lg font-bold hover:border-brand"
        >
          <MapPin className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
          {t(lang, "shareLocation", { name })}
        </button>
      </div>
      <p role="status" aria-live="assertive" className="mt-3 min-h-7 text-center font-semibold text-danger">{status}</p>

      <section aria-labelledby="medid" className="mt-2 rounded-2xl border-2 border-line bg-card p-4">
        <h3 id="medid" className="flex items-center gap-2 text-lg font-bold">
          <HeartPulse className="h-5 w-5 text-danger" aria-hidden="true" /> {t(lang, "medicalId")}
          {data.profile.name && <span className="font-normal text-muted">· {data.profile.name}</span>}
        </h3>
        {filled.length ? (
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            {filled.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="font-semibold text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-1 text-muted">{t(lang, "medicalHint")}</p>
        )}
      </section>
    </Sheet>
  );
}
