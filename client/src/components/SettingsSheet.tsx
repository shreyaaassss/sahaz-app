"use client";

import { LANGS } from "@/lib/schema";
import { DICTS, ui } from "@/lib/i18n";
import type { Settings } from "@/lib/store";
import type { LucideIcon } from "lucide-react";
import { t } from "@/lib/i18n/app";
import { Sheet } from "./ui";

export function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={String(o.v)} className={`flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-2xl border-2 px-4 font-semibold ${value === o.v ? "border-brand bg-brand text-white" : "border-line bg-card"}`}>
            <input type="radio" className="sr-only" checked={value === o.v} onChange={() => onChange(o.v)} name={label} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Toggle({ label, hint, checked, onChange, icon: Icon }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; icon?: LucideIcon }) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 border-line bg-card p-3 hover:border-brand">
      {Icon && <Icon className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />}
      <span className="flex-1">
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-7 w-12 shrink-0 cursor-pointer accent-brand" />
    </label>
  );
}

export function SettingsSheet({ settings, onChange, onClose }: { settings: Settings; onChange: (p: Partial<Settings>) => void; onClose: () => void }) {
  const lang = settings.lang;
  const u = (k: Parameters<typeof ui>[1]) => ui(lang, k);
  return (
    <Sheet title={u("settings")} onClose={onClose} closeLabel={u("close")}>
      <div className="space-y-5">
        <Segmented label={u("language")} value={lang} options={LANGS.map((l) => ({ v: l, label: DICTS[l].name }))} onChange={(v) => onChange({ lang: v })} />
        <Segmented
          label={u("speechSpeed")}
          value={settings.rate}
          options={[{ v: 0.8, label: u("slow") }, { v: 1, label: u("normal") }, { v: 1.25, label: u("fast") }]}
          onChange={(v) => onChange({ rate: v })}
        />
        <Segmented
          label={u("fontSize")}
          value={settings.fontScale}
          options={[{ v: 1, label: "A" }, { v: 1.15, label: "A+" }, { v: 1.3, label: "A++" }, { v: 1.5, label: "A+++" }]}
          onChange={(v) => onChange({ fontScale: v })}
        />
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block font-semibold">{u("caregiverName")}</span>
            <input className="min-h-12 w-full rounded-2xl border-2 border-line bg-card px-3 text-base" value={settings.caregiver} onChange={(e) => onChange({ caregiver: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-semibold">{u("caregiverRelation")}</span>
            <input className="min-h-12 w-full rounded-2xl border-2 border-line bg-card px-3 text-base" value={settings.relation} onChange={(e) => onChange({ relation: e.target.value })} />
          </label>
        </div>
        <Toggle label={t(lang, "speakReplies")} checked={settings.speakReplies} onChange={(v) => onChange({ speakReplies: v })} />
        <Toggle label={u("handsFree")} checked={settings.handsFree} onChange={(v) => onChange({ handsFree: v })} />
        <Toggle label={u("rampToggle")} hint={u("rampToggleHint")} checked={settings.rampCabsDisabled} onChange={(v) => onChange({ rampCabsDisabled: v })} />
      </div>
    </Sheet>
  );
}
