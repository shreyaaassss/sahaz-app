"use client";

import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n/app";

/** First focusable element on every page (WCAG 2.4.1 Bypass Blocks), in the user's language. */
export function SkipLink() {
  const lang = useApp()?.settings.lang ?? "en";
  return (
    <a href="#main" className="sr-only z-[100] rounded-xl bg-brand px-4 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
      {t(lang, "skipToMain")}
    </a>
  );
}
