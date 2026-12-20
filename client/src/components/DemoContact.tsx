import { Phone } from "lucide-react";
import type { Lang } from "@/lib/schema";
import { t } from "@/lib/i18n/app";

/**
 * A demo contact line. The number is shown as text, not a tel: link: every demo number
 * is deliberately invalid (+91 00000…) and must never dial a real person.
 */
export function DemoContact({ lang, role, name, phone }: { lang: Lang; role: string; name: string; phone: string }) {
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-paper px-3 py-2 text-sm">
      <Phone className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
      <span className="font-semibold">{role}:</span>
      <span>{name}</span>
      <span className="font-mono font-bold tracking-wide">{phone}</span>
      <span className="rounded-full bg-accent-soft px-2 text-xs font-semibold">{t(lang, "demoNumber")}</span>
    </p>
  );
}
