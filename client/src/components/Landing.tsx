"use client";

import { Link } from "react-router-dom";
import { ArrowRight, CircleCheck, Keyboard, Languages, LayoutGrid, Mic, ShieldCheck, Siren, type LucideIcon } from "lucide-react";
import { DISABILITIES } from "@/lib/store";
import { DICTS, ui } from "@/lib/i18n";
import { t, type AppKey } from "@/lib/i18n/app";
import { DISABILITY_ICON } from "./Onboarding";
import { SiteShell, useSiteLang } from "./SiteShell";

/** A static preview of the assistant, so visitors see the flow before starting. */
function PhonePreview({ lang }: { lang: keyof typeof DICTS }) {
  const d = DICTS[lang];
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-sm">
      <div className="pointer-events-none absolute -inset-4 -z-10 rounded-[3rem] bg-gradient-to-br from-brand-soft via-accent-soft/50 to-transparent blur-2xl" />
      <div className="rounded-[2.75rem] border-[6px] border-ink/90 bg-paper p-5 shadow-[0_24px_60px_-15px_rgba(14,79,74,0.22)] ring-1 ring-black/5">
        <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-line" />
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted">
          <Mic className="h-4 w-4 text-brand" /> {d.ui.statusListening}
          <span className="bars ml-1 text-brand"><span /><span /><span /></span>
        </div>
        <div className="rounded-3xl bg-brand p-4 text-white shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/80">{d.ui.sahaz}</p>
          <p className="mt-1 text-lg font-bold leading-snug">
            {d.say.readback({ wheelchair: true, day: "tomorrow", assist: true }, { caregiver: "", relation: "" })} {d.say["ask.destination"]({}, { caregiver: "", relation: "" })}
          </p>
        </div>
        <div className="mt-3 grid gap-2">
          {["Ruby Hall Clinic", "Jehangir Hospital"].map((h) => (
            <div key={h} className="rounded-2xl border-2 border-line bg-card px-4 py-3 font-semibold shadow-2xs">{h}</div>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-center">
          <div className="mic-live flex h-16 w-16 items-center justify-center rounded-full bg-brand text-white shadow-lg">
            <Mic className="h-8 w-8" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function Landing() {
  const { lang, data } = useSiteLang();
  const appHref = data?.onboarded ? "/home" : "/welcome";
  const ways: { Icon: LucideIcon; title: string }[] = [
    { Icon: Mic, title: ui(lang, "micIdle") },
    { Icon: Keyboard, title: ui(lang, "typeHere").replace("…", "") },
    { Icon: LayoutGrid, title: ui(lang, "board") },
  ];
  const promises: { Icon: LucideIcon; text: string }[] = [
    { Icon: ShieldCheck, text: t(lang, "how3") },
    { Icon: CircleCheck, text: t(lang, "d_mobility_x") },
    { Icon: Languages, text: `${DICTS.en.name}, ${DICTS.hi.name}, ${DICTS.mr.name}, ${DICTS.ta.name}, ${DICTS.te.name}, ${DICTS.bn.name}, ${DICTS.gu.name}, ${DICTS.kn.name}` },
    { Icon: Siren, text: t(lang, "emergencyHint") },
  ];

  return (
    <SiteShell>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20">
        <div className="space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" /> {t(lang, "prototype")}
          </p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">{ui(lang, "tagline")}</h1>
          <p className="text-xl text-muted">{t(lang, "welcomeSub")}</p>
          <div className="flex flex-wrap gap-3">
            <Link to={appHref} className="inline-flex min-h-14 items-center gap-2 rounded-2xl bg-brand px-6 text-lg font-bold text-white shadow-md hover:bg-brand-dark">
              {data?.onboarded ? t(lang, "openApp") : t(lang, "getStarted")} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link to="#how" className="inline-flex min-h-14 items-center rounded-2xl border-2 border-line bg-card px-6 text-lg font-bold hover:border-brand">
              {t(lang, "howItWorks")}
            </Link>
          </div>
          <ul className="flex flex-wrap gap-2" aria-label={t(lang, "talkHint")}>
            {ways.map(({ Icon, title }) => (
              <li key={title} className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-sm font-semibold">
                <Icon className="h-4 w-4 text-brand" aria-hidden="true" /> {title}
              </li>
            ))}
          </ul>
        </div>
        <PhonePreview lang={lang} />
      </section>

      <section aria-labelledby="who" className="border-y border-line bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 id="who" className="text-3xl font-extrabold tracking-tight">{t(lang, "forEveryone")}</h2>
          <p className="mt-2 max-w-2xl text-lg text-muted">{t(lang, "needsHint")}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DISABILITIES.map((d) => {
              const Icon = DISABILITY_ICON[d];
              return (
                <li key={d} className="rounded-3xl border-2 border-line bg-paper p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md">
                  <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-3 text-lg font-bold">{t(lang, `d_${d}` as AppKey)}</h3>
                  <p className="mt-1 text-muted">{t(lang, `d_${d}_x` as AppKey)}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="how" aria-labelledby="how-h" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14">
        <h2 id="how-h" className="text-3xl font-extrabold tracking-tight">{t(lang, "howItWorks")}</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {(["how1", "how2", "how3"] as const).map((k, i) => (
            <li key={k} className="rounded-3xl border-2 border-line bg-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md">
              <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-lg font-extrabold text-ink">{i + 1}</span>
              <p className="mt-4 text-lg font-semibold">{t(lang, k)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Sahaz" className="bg-brand text-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-14 md:grid-cols-2">
          <ul className="space-y-4">
            {promises.map(({ Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-lg">
                <Icon className="mt-1 h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col justify-center gap-4 rounded-3xl bg-white/10 p-6">
            <p className="text-2xl font-extrabold">{t(lang, "welcomeTitle")}</p>
            <Link to={appHref} className="inline-flex min-h-14 w-fit items-center gap-2 rounded-2xl bg-accent px-6 text-lg font-bold text-ink hover:brightness-95">
              {data?.onboarded ? t(lang, "openApp") : t(lang, "getStarted")} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
