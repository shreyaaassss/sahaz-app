"use client";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState, type ReactNode } from "react";
import { Accessibility, House, LifeBuoy, Mic, Siren, Ticket, UserRound } from "lucide-react";
import { useApp, type AppData } from "@/lib/store";
import { BCP47 } from "@/lib/schema";
import { t } from "@/lib/i18n/app";
import { Logo } from "./Brand";
import { A11yPanel } from "./A11yPanel";
import { EmergencySheet } from "./EmergencySheet";

/** Applies the user's display settings to the whole document. */
export function AppEffects() {
  const data = useApp();
  useEffect(() => {
    if (!data) return;
    const html = document.documentElement;
    const s = data.settings;
    html.style.fontSize = `${s.fontScale * 100}%`;
    html.lang = BCP47[s.lang];
    html.classList.toggle("hc", s.highContrast);
    html.classList.toggle("font-readable", s.readableFont);
    html.classList.toggle("reduce-motion", s.reduceMotion);
    html.classList.toggle("underline-links", s.underlineLinks);
  }, [data]);
  return null;
}

function Loading() {
  return (
    <div className="flex min-h-dvh items-center justify-center" aria-busy="true" aria-live="polite">
      <Logo size="lg" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

/** Loads app data and sends first-time users to onboarding. */
export function Gate({ children, requireOnboarded = true }: { children: (d: AppData) => ReactNode; requireOnboarded?: boolean }) {
  const data = useApp();
  const navigate = useNavigate();
  const needsOnboarding = !!data && requireOnboarded && !data.onboarded;
  useEffect(() => {
    if (needsOnboarding) navigate("/welcome", { replace: true });
  }, [needsOnboarding, navigate]);
  if (!data || needsOnboarding) return <Loading />;
  return <>{children(data)}</>;
}

const NAV = [
  { href: "/home", key: "navHome", Icon: House },
  { href: "/assistant", key: "navSahaz", Icon: Mic },
  { href: "/trips", key: "navTrips", Icon: Ticket },
  { href: "/help", key: "navHelp", Icon: LifeBuoy },
  { href: "/profile", key: "navProfile", Icon: UserRound },
] as const;

/**
 * Header actions shared by every app page. Help sits in the same place on every page (WCAG 2.2, 3.2.6 Consistent Help).
 */
export function HeaderActions({ data }: { data: AppData }) {
  const lang = data.settings.lang;
  const [sos, setSos] = useState(false);
  const [a11y, setA11y] = useState(false);
  return (
    <>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setA11y(true)}
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-line bg-card text-brand hover:border-brand"
          aria-label={t(lang, "a11yMenu")}
          title={t(lang, "a11yMenu")}
        >
          <Accessibility className="h-6 w-6" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setSos(true)}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-2xl bg-danger px-3 font-bold text-white hover:brightness-110 max-[360px]:px-2.5"
        >
          <Siren className="h-5 w-5" aria-hidden="true" />
          <span>{t(lang, "emergency")}</span>
        </button>
      </div>
      {sos && <EmergencySheet data={data} onClose={() => setSos(false)} />}
      {a11y && <A11yPanel data={data} onClose={() => setA11y(false)} />}
    </>
  );
}

/** App page frame: header, main landmark, bottom tab bar. */
export function Shell({ data, title, children }: { data: AppData; title?: string; children: ReactNode }) {
  const lang = data.settings.lang;
  const path = useLocation().pathname;
  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col">
      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-2 border-b border-line bg-paper/95 px-3 py-2 backdrop-blur sm:px-4">
        <Link to="/home" className="inline-flex min-h-12 shrink-0 items-center rounded-xl" aria-label={`Sahaz, ${t(lang, "navHome")}`}>
          <Logo size="sm" />
        </Link>
        <HeaderActions data={data} />
      </header>
      <main id="main" tabIndex={-1} className="flex-1 space-y-6 px-4 pb-10 pt-5 outline-none">
        {title && <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>}
        {children}
      </main>
      <nav aria-label="Sahaz" className="sticky bottom-0 z-30 grid grid-cols-5 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        {NAV.map(({ href, key, Icon }) => {
          const current = path.startsWith(href);
          return (
            <Link
              key={href}
              to={href}
              aria-current={current ? "page" : undefined}
              className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold sm:text-sm ${current ? "text-brand" : "text-muted hover:text-ink"}`}
            >
              {current && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-1 rounded-b-full bg-brand" />}
              <Icon className="h-6 w-6" strokeWidth={current ? 2.5 : 2} aria-hidden="true" />
              <span>{t(lang, key)}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
