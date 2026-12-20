"use client";

import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { app, DISABILITIES, settingsFor, type AppData, type Disability } from "@/lib/store";
import { LANGS } from "@/lib/schema";
import { DICTS, ui } from "@/lib/i18n";
import { t, type AppKey } from "@/lib/i18n/app";
import { Btn } from "./ui";
import { Accessibility, ArrowLeft, ArrowRight, Brain, Check, Ear, Eye, Hand, Lock, MessageSquareText, Users, type LucideIcon } from "lucide-react";
import { Logo } from "./Brand";

export const DISABILITY_ICON: Record<Disability, LucideIcon> = {
  mobility: Accessibility, vision: Eye, hearing: Ear, speech: MessageSquareText, cognitive: Brain, dexterity: Hand, caregiver: Users,
};

export function DisabilityPicker({ lang, value, onChange }: { lang: AppData["settings"]["lang"]; value: Disability[]; onChange: (v: Disability[]) => void }) {
  return (
    <div className="grid gap-2">
      {DISABILITIES.map((d) => {
        const on = value.includes(d);
        const Icon = DISABILITY_ICON[d];
        return (
          <label
            key={d}
            className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 transition-colors ${on ? "border-brand bg-brand-soft" : "border-line bg-card hover:border-brand"}`}
          >
            <input
              type="checkbox"
              className="h-6 w-6 shrink-0 accent-brand"
              checked={on}
              onChange={() => onChange(on ? value.filter((x) => x !== d) : [...value, d])}
            />
            <span aria-hidden="true" className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${on ? "bg-brand text-white" : "bg-brand-soft text-brand"}`}>
              <Icon className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-lg font-bold leading-tight">{t(lang, `d_${d}` as AppKey)}</span>
              <span className="block text-sm text-muted">{t(lang, `d_${d}_x` as AppKey)}</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

/** First run: language → needs → about you. Each step is one screen with one main action. */
export function Onboarding({ data }: { data: AppData }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState(data.settings.lang);
  const [needs, setNeeds] = useState<Disability[]>(data.profile.disabilities);
  const [name, setName] = useState(data.profile.name);
  const [caregiver, setCaregiver] = useState(data.settings.caregiver);
  const [relation, setRelation] = useState(data.settings.relation);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Focus moves to each new step's heading for screen readers.
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  // Preview the language choice immediately.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const finish = () => {
    const settings = settingsFor(needs, { ...data.settings, lang, caregiver: caregiver.trim() || "Meena", relation: relation.trim() || "daughter" });
    app.completeOnboarding({ name: name.trim(), disabilities: needs }, settings);
    navigate("/home", { replace: true });
  };

  const total = 3;
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-lg flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <Logo size="md" />
        <p className="text-sm font-semibold text-muted">{t(lang, "step", { n: String(step + 1), total: String(total) })}</p>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className="h-full bg-brand transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} />
      </div>

      {step === 0 && (
        <section className="flex flex-1 flex-col gap-4">
          <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-extrabold leading-tight outline-none">{t(lang, "welcomeTitle")}</h1>
          <p className="text-lg">{t(lang, "welcomeSub")}</p>
          <fieldset className="mt-2">
            <legend className="mb-3 text-lg font-bold">{ui(lang, "chooseLanguage")}</legend>
            <div className="grid grid-cols-2 gap-2">
              {LANGS.map((l) => (
                <label key={l} lang={l} className={`flex min-h-14 cursor-pointer items-center justify-center rounded-2xl border-2 text-lg font-bold ${l === lang ? "border-brand bg-brand text-white" : "border-line bg-card hover:border-brand"}`}>
                  <input type="radio" name="lang" className="sr-only" checked={l === lang} onChange={() => setLang(l)} />
                  {DICTS[l].name}
                </label>
              ))}
            </div>
          </fieldset>
        </section>
      )}

      {step === 1 && (
        <section className="flex flex-1 flex-col gap-3">
          <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-extrabold leading-tight outline-none">{t(lang, "needsTitle")}</h1>
          <p className="text-base text-muted">{t(lang, "needsHint")}</p>
          <DisabilityPicker lang={lang} value={needs} onChange={setNeeds} />
        </section>
      )}

      {step === 2 && (
        <section className="flex flex-1 flex-col gap-4">
          <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-extrabold leading-tight outline-none">{t(lang, "aboutTitle")}</h1>
          <label className="block">
            <span className="mb-1 block font-semibold">{t(lang, "yourName")}</span>
            <input className="min-h-14 w-full rounded-2xl border-2 border-line bg-card px-4 text-lg" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
          </label>
          <p className="text-base text-muted">{t(lang, "aboutHint")}</p>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block font-semibold">{ui(lang, "caregiverName")}</span>
              <input className="min-h-14 w-full rounded-2xl border-2 border-line bg-card px-4 text-lg" value={caregiver} onChange={(e) => setCaregiver(e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1 block font-semibold">{ui(lang, "caregiverRelation")}</span>
              <input className="min-h-14 w-full rounded-2xl border-2 border-line bg-card px-4 text-lg" value={relation} onChange={(e) => setRelation(e.target.value)} />
            </label>
          </div>
          <p className="rounded-2xl bg-brand-soft p-3 text-sm font-semibold"><Lock className="mr-1 inline h-4 w-4" aria-hidden="true" />{t(lang, "privacy")}</p>
        </section>
      )}

      <div className="sticky bottom-0 grid grid-cols-[auto_1fr] gap-3 bg-paper pb-4 pt-2">
        <Btn onClick={() => setStep((s) => s - 1)} disabled={step === 0} className={step === 0 ? "invisible" : ""}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" /> {t(lang, "back")}
        </Btn>
        {step < total - 1 ? (
          <Btn variant="primary" className="py-4 text-xl" onClick={() => setStep((s) => s + 1)}>
            {t(lang, "next")} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Btn>
        ) : (
          <Btn variant="primary" className="py-4 text-xl" onClick={finish}>
            <Check className="h-5 w-5" aria-hidden="true" /> {t(lang, "finish")}
          </Btn>
        )}
      </div>
    </main>
  );
}
