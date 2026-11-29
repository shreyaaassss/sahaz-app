import { Accessibility } from "lucide-react";

/** Sahaz wordmark: brand tile + name. Purely visual; links around it carry the label. */
export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" | "xl" }) {
  const s = { sm: ["h-8 w-8", "h-5 w-5", "text-xl"], md: ["h-9 w-9", "h-5 w-5", "text-2xl"], lg: ["h-12 w-12", "h-7 w-7", "text-3xl"], xl: ["h-16 w-16", "h-9 w-9", "text-5xl"] }[size];
  return (
    <span className="inline-flex items-center gap-2.5">
      <span aria-hidden="true" className={`${s[0]} inline-flex shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-sm`}>
        <Accessibility className={s[1]} strokeWidth={2.25} />
      </span>
      <span className={`${s[2]} font-extrabold tracking-tight text-ink`}>
        Sahaz<span className="sr-only"> </span>
        <span lang="hi" className="ml-1.5 text-[0.6em] font-bold text-brand/80 max-[400px]:hidden">सहज</span>
      </span>
    </span>
  );
}
