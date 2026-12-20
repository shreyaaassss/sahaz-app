"use client";

import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { DISABILITIES } from "@/lib/store";
import { t, type AppKey } from "@/lib/i18n/app";
import { DISABILITY_ICON } from "./Onboarding";
import { SiteShell, useSiteLang } from "./SiteShell";
import { PAGES } from "@/lib/i18n/pages";

function Page({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <SiteShell>
      <article className="mx-auto max-w-3xl space-y-8 px-4 py-10">
        <header className="space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight">{title}</h1>
          {intro && <p className="text-lg text-muted">{intro}</p>}
        </header>
        {children}
      </article>
    </SiteShell>
  );
}

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-h` : undefined} className="scroll-mt-24 space-y-3">
      <h2 id={id ? `${id}-h` : undefined} className="text-2xl font-bold">{title}</h2>
      <div className="space-y-3 text-lg leading-relaxed">{children}</div>
    </section>
  );
}

export function HelpPage() {
  const { lang } = useSiteLang();
  const P = PAGES[lang];
  return (
    <Page title={t(lang, "navHelp")} intro={t(lang, "welcomeSub")}>
      <Section id="start" title={t(lang, "howItWorks")}>
        <ol className="list-decimal space-y-2 pl-6">
          <li>{t(lang, "how1")}</li>
          <li>{t(lang, "how2")}</li>
          <li>{t(lang, "how3")}</li>
        </ol>
      </Section>

      <Section id="needs" title={t(lang, "forEveryone")}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {DISABILITIES.map((d) => {
            const Icon = DISABILITY_ICON[d];
            return (
              <li key={d} className="flex gap-3 rounded-2xl border-2 border-line bg-card p-4 text-base">
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
                <span>
                  <span className="block font-bold">{t(lang, `d_${d}` as AppKey)}</span>
                  <span className="text-muted">{t(lang, `d_${d}_x` as AppKey)}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="shortcuts" title={t(lang, "shortcuts")}>
        <table className="w-full overflow-hidden rounded-2xl border-2 border-line bg-card text-base">
          <caption className="sr-only">{t(lang, "shortcuts")}</caption>
          <thead className="bg-brand-soft text-left">
            <tr><th scope="col" className="p-3">{P.key}</th><th scope="col" className="p-3">{P.action}</th></tr>
          </thead>
          <tbody>
            {P.keys.map(([k, v]) => (
              <tr key={k} className="border-t border-line">
                <td className="p-3"><kbd className="rounded-lg border-2 border-line bg-paper px-2 py-0.5 font-mono font-bold">{k}</kbd></td>
                <td className="p-3">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="faq" title={P.faq}>
        <div className="space-y-2">
          {P.qa.map(([q, a]) => (
            <details key={q} className="group rounded-2xl border-2 border-line bg-card">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-lg font-semibold">
                {q}
                <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="px-4 pb-4 text-base text-muted">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <Section title={t(lang, "reportBarrier")}>
        <p>{t(lang, "reportHint")}</p>
        <Link to="/report" className="inline-flex min-h-12 items-center rounded-2xl bg-brand px-5 font-bold text-white hover:bg-brand-dark">
          {t(lang, "reportBarrier")}
        </Link>
      </Section>
    </Page>
  );
}

export function AccessibilityPage() {
  const { lang } = useSiteLang();
  const P = PAGES[lang];
  return (
    <Page title={t(lang, "a11yStatement")} intro={P.a11yIntro}>
      <Section title={P.targetT}>
        <p>{P.target}</p>
      </Section>
      <Section title={P.supportsT}>
        <ul className="list-disc space-y-2 pl-6">
          {P.supports.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </Section>
      <Section title={P.limitsT}>
        <ul className="list-disc space-y-2 pl-6">
          {P.limits.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </Section>
      <Section title={P.tellT}>
        <p>{P.tell}</p>
        <Link to="/report" className="inline-flex min-h-12 items-center rounded-2xl bg-brand px-5 font-bold text-white hover:bg-brand-dark">
          {t(lang, "reportBarrier")}
        </Link>
      </Section>
    </Page>
  );
}

export function PrivacyPage() {
  const { lang } = useSiteLang();
  return (
    <Page title={t(lang, "privacyTitle")} intro={t(lang, "privacy")}>
      {PAGES[lang].priv.map(([title, body]) => (
        <Section key={title} title={title}>
          <p>{body}</p>
        </Section>
      ))}
    </Page>
  );
}
