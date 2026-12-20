"use client";

import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { app, settingsFor, type AppData, type Disability } from "@/lib/store";
import { LANGS } from "@/lib/schema";
import { DICTS, ui } from "@/lib/i18n";
import { t } from "@/lib/i18n/app";
import { Shell } from "./AppShell";
import { DisabilityPicker } from "./Onboarding";
import { Segmented, Toggle } from "./SettingsSheet";
import { Btn } from "./ui";
import { Car, Contrast, HeartPulse, LayoutGrid, Lock, Mic, Rabbit, Sparkles, Type, Underline, Volume2 } from "lucide-react";

export function ProfileView({ data }: { data: AppData }) {
  const { settings, profile } = data;
  const lang = settings.lang;
  const navigate = useNavigate();
  const [armed, setArmed] = useState(false);
  const set = app.updateSettings;

  // Changing needs re-applies the recommended preferences for them (each can still be changed below).
  const changeNeeds = (d: Disability[]) => {
    app.updateProfile({ disabilities: d });
    set(settingsFor(d, settings));
  };

  return (
    <Shell data={data} title={t(lang, "profileTitle")}>
      <label className="block">
        <span className="mb-1 block font-semibold">{t(lang, "yourName")}</span>
        <input className="min-h-12 w-full rounded-2xl border-2 border-line bg-card px-3 text-lg" value={profile.name} onChange={(e) => app.updateProfile({ name: e.target.value })} />
      </label>

      <section className="space-y-2">
        <h2 className="text-xl font-bold">{t(lang, "yourNeeds")}</h2>
        <p className="text-sm text-muted">{t(lang, "needsHint")}</p>
        <DisabilityPicker lang={lang} value={profile.disabilities} onChange={changeNeeds} />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold">{t(lang, "howSahazWorks")}</h2>
        <Segmented label={ui(lang, "language")} value={lang} options={LANGS.map((l) => ({ v: l, label: DICTS[l].name }))} onChange={(v) => set({ lang: v })} />
        <Segmented
          label={ui(lang, "fontSize")}
          value={settings.fontScale}
          options={[{ v: 1, label: "A" }, { v: 1.15, label: "A+" }, { v: 1.3, label: "A++" }, { v: 1.5, label: "A+++" }]}
          onChange={(v) => set({ fontScale: v })}
        />
        <Segmented
          label={ui(lang, "speechSpeed")}
          value={settings.rate}
          options={[{ v: 0.8, label: ui(lang, "slow") }, { v: 1, label: ui(lang, "normal") }, { v: 1.25, label: ui(lang, "fast") }]}
          onChange={(v) => set({ rate: v })}
        />
        <Toggle icon={Volume2} label={t(lang, "speakReplies")} checked={settings.speakReplies} onChange={(v) => set({ speakReplies: v })} />
        <Toggle icon={Mic} label={ui(lang, "handsFree")} checked={settings.handsFree} onChange={(v) => set({ handsFree: v })} />
        <Toggle icon={LayoutGrid} label={t(lang, "boardFirst")} checked={settings.boardFirst} onChange={(v) => set({ boardFirst: v })} />
        <Toggle icon={Sparkles} label={t(lang, "simpleMode")} checked={settings.simpleMode} onChange={(v) => set({ simpleMode: v })} />
        <Toggle icon={Contrast} label={t(lang, "highContrast")} checked={settings.highContrast} onChange={(v) => set({ highContrast: v })} />
        <Toggle icon={Type} label={t(lang, "readableFont")} checked={settings.readableFont} onChange={(v) => set({ readableFont: v })} />
        <Toggle icon={Rabbit} label={t(lang, "reduceMotion")} checked={settings.reduceMotion} onChange={(v) => set({ reduceMotion: v })} />
        <Toggle icon={Underline} label={t(lang, "underlineLinks")} checked={settings.underlineLinks} onChange={(v) => set({ underlineLinks: v })} />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">{t(lang, "aboutTitle")}</h2>
        <p className="text-sm text-muted">{t(lang, "aboutHint")}</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block font-semibold">{ui(lang, "caregiverName")}</span>
            <input className="min-h-12 w-full rounded-2xl border-2 border-line bg-card px-3 text-base" value={settings.caregiver} onChange={(e) => set({ caregiver: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block font-semibold">{ui(lang, "caregiverRelation")}</span>
            <input className="min-h-12 w-full rounded-2xl border-2 border-line bg-card px-3 text-base" value={settings.relation} onChange={(e) => set({ relation: e.target.value })} />
          </label>
        </div>
      </section>

      <section id="medical" className="scroll-mt-24 space-y-3">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <HeartPulse className="h-6 w-6 text-danger" aria-hidden="true" /> {t(lang, "medicalId")}
        </h2>
        <p className="text-sm text-muted">{t(lang, "medicalHint")}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["bloodGroup", "allergies", "conditions", "medicines"] as const).map((k) => (
            <label key={k} className="block">
              <span className="mb-1 block font-semibold">{t(lang, k)}</span>
              <input
                className="min-h-12 w-full rounded-2xl border-2 border-line bg-card px-3 text-base"
                value={profile.medical[k]}
                onChange={(e) => app.updateMedical({ [k]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <label className="block">
          <span className="mb-1 block font-semibold">{t(lang, "medNotes")}</span>
          <textarea
            rows={3}
            className="w-full rounded-2xl border-2 border-line bg-card p-3 text-base"
            value={profile.medical.notes}
            onChange={(e) => app.updateMedical({ notes: e.target.value })}
          />
        </label>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">{t(lang, "demoTools")}</h2>
        <Toggle icon={Car} label={ui(lang, "rampToggle")} hint={ui(lang, "rampToggleHint")} checked={settings.rampCabsDisabled} onChange={(v) => set({ rampCabsDisabled: v })} />
        <p className="flex items-center gap-2 text-sm font-semibold"><Lock className="h-4 w-4" aria-hidden="true" /> {t(lang, "privacy")}</p>
        <Btn
          variant="danger"
          className="w-full"
          onClick={() => {
            if (!armed) {
              setArmed(true);
              setTimeout(() => setArmed(false), 4000);
              return;
            }
            app.reset();
            navigate("/", { replace: true });
          }}
        >
          {armed ? t(lang, "resetConfirm") : t(lang, "reset")}
        </Btn>
      </section>
    </Shell>
  );
}
