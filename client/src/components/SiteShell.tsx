"use client";

import { Link } from "react-router-dom";
import { useState, type ReactNode } from "react";
import { Accessibility, ArrowRight } from "lucide-react";
import { useApp, DEFAULT_SETTINGS, type AppData } from "@/lib/store";
import type { Lang } from "@/lib/schema";
import { t } from "@/lib/i18n/app";
import { Logo } from "./Brand";
import { A11yPanel } from "./A11yPanel";

/** Language for public pages: the user's choice once loaded, English before that. */
export function useSiteLang(): { lang: Lang; data: AppData | null } {
  const data = useApp();
  return { lang: data?.settings.lang ?? DEFAULT_SETTINGS.lang, data };
}

/** Public website frame: header with navigation, footer with legal and help links. */
export function SiteShell({ children }: { children: ReactNode }) {
  const { lang, data } = useSiteLang();
  const [a11y, setA11y] = useState(false);
  const appHref = data?.onboarded ? "/home" : "/welcome";
  const nav = [
    { href: "/#how", label: t(lang, "howItWorks") },
    { href: "/accessibility", label: t(lang, "a11yStatement") },
    { href: "/help", label: t(lang, "navHelp") },
  ];
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4">
          <Link to="/" className="inline-flex min-h-12 shrink-0 items-center rounded-xl" aria-label="Sahaz">
            <Logo size="sm" />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {nav.map((n) => (
              <Link key={n.href} to={n.href} className="inline-flex min-h-12 items-center rounded-xl px-3 font-semibold text-muted hover:bg-brand-soft hover:text-ink">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            {data && (
              <button
                type="button"
                onClick={() => setA11y(true)}
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-line bg-card text-brand hover:border-brand"
                aria-label={t(lang, "a11yMenu")}
                title={t(lang, "a11yMenu")}
              >
                <Accessibility className="h-6 w-6" aria-hidden="true" />
              </button>
            )}
            <Link to={appHref} className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-2xl bg-brand px-3 font-bold text-white hover:bg-brand-dark sm:px-4">
              {data?.onboarded ? t(lang, "openApp") : t(lang, "getStarted")}
              <ArrowRight className="h-5 w-5 max-[380px]:hidden" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <nav aria-label="Main (mobile)" className="flex flex-wrap gap-1.5 px-3 pb-2 md:hidden">
          {nav.map((n) => (
            <Link key={n.href} to={n.href} className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-line bg-card px-3 text-sm font-semibold">
              {n.label}
            </Link>
          ))}
        </nav>
      </header>

      <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>

      <footer className="border-t border-line bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[2fr_1fr_1fr]">
          <div className="space-y-3">
            <Logo size="sm" />
            <p className="max-w-sm text-muted">{t(lang, "welcomeSub")}</p>
            <p className="text-sm font-semibold">{t(lang, "prototype")}</p>
          </div>
          <nav aria-label="Product" className="space-y-1">
            <p className="mb-2 font-bold">Sahaz</p>
            <FooterLink href={appHref}>{data?.onboarded ? t(lang, "openApp") : t(lang, "getStarted")}</FooterLink>
            <FooterLink href="/#how">{t(lang, "howItWorks")}</FooterLink>
            <FooterLink href="/report">{t(lang, "reportBarrier")}</FooterLink>
          </nav>
          <nav aria-label="Support" className="space-y-1">
            <p className="mb-2 font-bold">{t(lang, "navHelp")}</p>
            <FooterLink href="/help">{t(lang, "navHelp")}</FooterLink>
            <FooterLink href="/accessibility">{t(lang, "a11yStatement")}</FooterLink>
            <FooterLink href="/privacy">{t(lang, "privacyTitle")}</FooterLink>
          </nav>
        </div>
        <p className="border-t border-line px-4 py-4 text-center text-sm text-muted">© Sahaz · Prototype</p>
      </footer>
      {a11y && data && <A11yPanel data={data} onClose={() => setA11y(false)} />}
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link to={href} className="flex min-h-11 items-center text-muted hover:text-ink hover:underline">
      {children}
    </Link>
  );
}
