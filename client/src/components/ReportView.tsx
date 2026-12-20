"use client";

import { useId, useRef, useState } from "react";
import { Accessibility, ArrowUpDown, Camera, CircleCheck, Ear, Flag, ParkingCircle, Toilet, TriangleAlert, type LucideIcon } from "lucide-react";
import { app, BARRIERS, type AppData, type Barrier } from "@/lib/store";
import { t, type AppKey } from "@/lib/i18n/app";
import { Shell } from "./AppShell";
import { Btn, DemoLabel } from "./ui";
import { ui } from "@/lib/i18n";

const BARRIER_ICON: Record<Barrier, LucideIcon> = {
  stairs: Accessibility, lift: ArrowUpDown, toilet: Toilet, parking: ParkingCircle, signage: Ear, other: TriangleAlert,
};

/** Report a physical accessibility barrier (inspired by the government's Sugamya Bharat app). */
export function ReportView({ data }: { data: AppData }) {
  const lang = data.settings.lang;
  const [place, setPlace] = useState("");
  const [barrier, setBarrier] = useState<Barrier>("stairs");
  const [details, setDetails] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(false);
  const placeRef = useRef<HTMLInputElement>(null);
  const errId = useId();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!place.trim()) {
      setError(true);
      placeRef.current?.focus();
      return;
    }
    app.addReport({ id: `R-${Date.now()}`, at: Date.now(), place: place.trim(), barrier, details: details.trim(), photo: photo ?? undefined });
    setPlace("");
    setDetails("");
    setPhoto(null);
    setError(false);
    setSaved(true);
  };

  return (
    <Shell data={data} title={t(lang, "reportBarrier")}>
      <p className="text-lg text-muted">{t(lang, "reportHint")}</p>
      <DemoLabel text={t(lang, "prototype")} />

      <form onSubmit={submit} noValidate className="space-y-5">
        <label className="block">
          <span className="mb-1 block text-lg font-semibold">{t(lang, "place")} *</span>
          <input
            ref={placeRef}
            value={place}
            onChange={(e) => {
              setPlace(e.target.value);
              setSaved(false);
            }}
            placeholder={t(lang, "placeHint")}
            aria-invalid={error}
            aria-describedby={error ? errId : undefined}
            required
            className={`min-h-14 w-full rounded-2xl border-2 bg-card px-4 text-lg ${error ? "border-danger" : "border-line"}`}
          />
          {error && (
            <span id={errId} className="mt-1 flex items-center gap-1.5 font-semibold text-danger">
              <TriangleAlert className="h-4 w-4" aria-hidden="true" /> {t(lang, "placeRequired")}
            </span>
          )}
        </label>

        <fieldset>
          <legend className="mb-2 text-lg font-semibold">{t(lang, "barrierType")}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {BARRIERS.map((b) => {
              const Icon = BARRIER_ICON[b];
              const on = barrier === b;
              return (
                <label key={b} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 ${on ? "border-brand bg-brand-soft" : "border-line bg-card hover:border-brand"}`}>
                  <input type="radio" name="barrier" className="h-5 w-5 accent-brand" checked={on} onChange={() => setBarrier(b)} />
                  <Icon className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
                  <span className="font-semibold">{t(lang, `b_${b}` as AppKey)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <label className="block">
          <span className="mb-1 block text-lg font-semibold">{t(lang, "describe")}</span>
          <textarea rows={3} value={details} onChange={(e) => setDetails(e.target.value)} className="w-full rounded-2xl border-2 border-line bg-card p-3 text-lg" />
        </label>

        <div>
          <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border-2 border-line bg-card px-4 font-semibold hover:border-brand">
            <Camera className="h-5 w-5 text-brand" aria-hidden="true" />
            {t(lang, "addPhoto")}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                // Keep a small preview only; large photos would not fit in device storage.
                const img = new Image();
                img.onload = () => {
                  const c = document.createElement("canvas");
                  const scale = Math.min(1, 480 / img.width);
                  c.width = img.width * scale;
                  c.height = img.height * scale;
                  c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
                  setPhoto(c.toDataURL("image/jpeg", 0.7));
                  URL.revokeObjectURL(img.src);
                };
                img.src = URL.createObjectURL(f);
              }}
            />
          </label>
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={t(lang, "addPhoto")} className="mt-3 max-h-48 rounded-2xl border-2 border-line" />
          )}
        </div>

        <Btn type="submit" variant="primary" className="w-full py-4 text-lg">
          <Flag className="h-5 w-5" aria-hidden="true" /> {t(lang, "submitReport")}
        </Btn>
        <p role="status" aria-live="polite" className="flex min-h-7 items-center justify-center gap-2 font-semibold text-ok">
          {saved && (
            <>
              <CircleCheck className="h-5 w-5" aria-hidden="true" /> {t(lang, "reportSaved")}
            </>
          )}
        </p>
      </form>

      {data.reports.length > 0 && (
        <section aria-labelledby="my-reports" className="space-y-3">
          <h2 id="my-reports" className="text-xl font-bold">{t(lang, "myReports")}</h2>
          <ul className="space-y-2">
            {data.reports.map((r) => {
              const Icon = BARRIER_ICON[r.barrier];
              return (
                <li key={r.id} className="flex gap-3 rounded-2xl border-2 border-line bg-card p-3">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
                  <div className="flex-1">
                    <p className="font-bold">{r.place}</p>
                    <p className="text-muted">{t(lang, `b_${r.barrier}` as AppKey)}{r.details ? ` · ${r.details}` : ""}</p>
                    <p className="text-sm text-muted">{new Date(r.at).toLocaleDateString(`${lang}-IN`)}</p>
                  </div>
                  {r.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.photo} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <p className="sr-only">{ui(lang, "demoLabel")}</p>
    </Shell>
  );
}
