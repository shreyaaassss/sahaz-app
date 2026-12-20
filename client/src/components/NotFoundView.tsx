"use client";

import { Link } from "react-router-dom";
import { Logo } from "./Brand";
import { useSiteLang } from "./SiteShell";
import { t } from "@/lib/i18n/app";
import { PAGES } from "@/lib/i18n/pages";

export function NotFoundView() {
  const { lang } = useSiteLang();
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-6 p-6 text-center">
      <Logo size="lg" />
      <h1 className="text-3xl font-extrabold">{t(lang, "notFound")}</h1>
      <p className="text-lg text-muted">{PAGES[lang].notFoundSub}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/home" className="inline-flex min-h-12 items-center rounded-2xl bg-brand px-5 font-bold text-white hover:bg-brand-dark">{PAGES[lang].goHome}</Link>
        <Link to="/help" className="inline-flex min-h-12 items-center rounded-2xl border-2 border-line bg-card px-5 font-bold hover:border-brand">{t(lang, "navHelp")}</Link>
      </div>
    </main>
  );
}
