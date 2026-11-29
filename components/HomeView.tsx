"use client";

import Link from "next/link";
import { ArrowRight, Car, ChevronRight, Flag, HeartPulse, Hospital, Mic, Pill, ShoppingBasket, Smartphone, Ticket, type LucideIcon } from "lucide-react";
import type { AppData } from "@/lib/store";
import { t, type AppKey } from "@/lib/i18n/app";
import { displayTime } from "@/lib/date";
import { Shell } from "./AppShell";
import { DISABILITY_ICON } from "./Onboarding";
import { dayLabel } from "./PlanReview";

type Service = { href?: string; Icon: LucideIcon; title: string; desc: string };

export function HomeView({ data }: { data: AppData }) {
  const { settings, profile } = data;
  const lang = settings.lang;
  const upcoming = data.trips.find((x) => x.status === "active");

  const services: Service[] = [
    { href: "/assistant?go=hospital", Icon: Hospital, title: t(lang, "svcHospital"), desc: t(lang, "svcHospitalX") },
    { href: "/assistant?go=cab", Icon: Car, title: t(lang, "svcCab"), desc: t(lang, "svcCabX") },
    { href: "/delivery/medicine", Icon: Pill, title: t(lang, "svcMedicine"), desc: t(lang, "medHint") },
    { href: "/delivery/groceries", Icon: ShoppingBasket, title: t(lang, "svcGroceries"), desc: t(lang, "groHint") },
  ];

  return (
    <Shell data={data}>
      <section>
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight">
          {t(lang, "hello")}
          {profile.name ? `, ${profile.name}` : ""}
        </h1>
        <p className="mt-1 text-lg text-muted">{t(lang, "homeSub")}</p>
      </section>

      <p role="note" className="rounded-2xl border border-accent bg-accent-soft px-3 py-2 text-sm font-semibold">{t(lang, "demoServicesNote")}</p>

      <Link href="/assistant" className="group flex items-center gap-4 rounded-3xl bg-brand p-5 text-white shadow-lg transition-colors hover:bg-brand-dark">
        <span aria-hidden="true" className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/15 ring-4 ring-white/10">
          <Mic className="h-10 w-10" />
        </span>
        <span className="flex-1">
          <span className="block text-2xl font-extrabold">{t(lang, "talk")}</span>
          <span className="block text-base text-white/90">{t(lang, "talkHint")}</span>
        </span>
        <ArrowRight className="h-7 w-7 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>

      {upcoming && (
        <Link href="/trips" className="flex items-center gap-4 rounded-3xl border-2 border-ok/40 bg-ok-soft p-4">
          <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ok text-white">
            <Ticket className="h-6 w-6" />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-bold uppercase tracking-wide text-ok">{t(lang, "upcoming")}</span>
            <span className="block text-lg font-bold">
              {dayLabel(upcoming.plan.date, lang)} · {displayTime(upcoming.plan.time)}
            </span>
            <span className="block text-base">{upcoming.plan.pickup.name} → {upcoming.plan.hospital}</span>
            <span className="block text-sm text-muted">{upcoming.plan.cab.name} · {upcoming.plan.cab.driver}</span>
          </span>
          <ChevronRight className="h-6 w-6 shrink-0 text-ok" aria-hidden="true" />
        </Link>
      )}

      <section aria-labelledby="svc-h">
        <h2 id="svc-h" className="mb-3 text-xl font-bold">{t(lang, "services")}</h2>
        <ul className="grid grid-cols-2 gap-3">
          {services.map(({ href, Icon, title, desc }) => (
            <li key={title}>
              {href ? (
                <Link href={href} className="flex h-full min-h-36 flex-col gap-2 rounded-3xl border-2 border-line bg-card p-4 hover:border-brand hover:shadow-sm">
                  <span className="flex items-start justify-between gap-2">
                    <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-bold">{t(lang, "demoBadge")}</span>
                  </span>
                  <span className="text-lg font-bold leading-tight">{title}</span>
                  <span className="line-clamp-2 text-sm text-muted">{desc}</span>
                </Link>
              ) : (
                <div aria-disabled="true" className="flex h-full min-h-36 flex-col gap-2 rounded-3xl border-2 border-dashed border-line p-4">
                  <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-line/40 text-muted">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="text-lg font-bold leading-tight">{title}</span>
                  <span className="w-fit rounded-full bg-accent-soft px-2 text-sm font-semibold">{desc}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Link href="/report" className="flex items-center gap-3 rounded-3xl border-2 border-line bg-card p-4 hover:border-brand">
          <Flag className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
          <span className="flex-1">
            <span className="block font-bold">{t(lang, "reportBarrier")}</span>
            <span className="block text-sm text-muted">{t(lang, "reportHint")}</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
        </Link>
        <Link href="/profile#medical" className="flex items-center gap-3 rounded-3xl border-2 border-line bg-card p-4 hover:border-brand">
          <HeartPulse className="h-6 w-6 shrink-0 text-danger" aria-hidden="true" />
          <span className="flex-1">
            <span className="block font-bold">{t(lang, "medicalId")}</span>
            <span className="block text-sm text-muted">{t(lang, "medicalHint")}</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
        </Link>
      </section>

      {profile.disabilities.length > 0 && (
        <section aria-labelledby="needs-h">
          <div className="mb-2 flex items-center justify-between">
            <h2 id="needs-h" className="text-xl font-bold">{t(lang, "yourNeeds")}</h2>
            <Link href="/profile" className="inline-flex min-h-12 items-center px-2 font-semibold text-brand underline underline-offset-4">
              {t(lang, "navProfile")}
            </Link>
          </div>
          <ul className="flex flex-wrap gap-2">
            {profile.disabilities.map((d) => {
              const Icon = DISABILITY_ICON[d];
              return (
                <li key={d} className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3 py-1.5 text-sm font-semibold">
                  <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
                  {t(lang, `d_${d}` as AppKey)}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <p className="flex items-start gap-2 rounded-2xl bg-brand-soft p-3 text-sm">
        <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
        {t(lang, "installApp")}
      </p>
    </Shell>
  );
}
