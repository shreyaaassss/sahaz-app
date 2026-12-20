"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Info, X } from "lucide-react";

type Variant = "primary" | "secondary" | "danger" | "ghost" | "accent";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark border-brand",
  secondary: "bg-card text-ink border-line hover:border-brand hover:bg-brand-soft",
  danger: "bg-card text-danger border-danger/40 hover:bg-danger-soft",
  ghost: "bg-transparent text-ink border-transparent hover:bg-brand-soft",
  accent: "bg-accent text-ink border-accent hover:brightness-95",
};

/** Every control is at least 48px tall with spacing (PRD §10, WCAG 2.5.8). */
export function Btn({
  variant = "secondary",
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-12 items-center ${className.includes("justify-") ? "" : "justify-center"} gap-2 rounded-2xl border-2 px-4 py-2 text-base font-semibold transition-colors disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function DemoLabel({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-2 rounded-xl border border-accent bg-accent-soft px-3 py-2 text-sm font-semibold text-ink" role="note">
      <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
      {text}
    </p>
  );
}

/** Modal sheet: traps nothing, but closes on Escape and returns focus to the opener. */
export function Sheet({ title, onClose, closeLabel, children }: { title: string; onClose: () => void; closeLabel: string; children: ReactNode }) {
  const opener = useRef<Element | null>(null);
  useEffect(() => {
    opener.current = document.activeElement;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [onClose]);
  // Portal to <body>: a sticky header with backdrop blur would otherwise clip this fixed overlay.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-paper p-5 shadow-2xl sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={closeLabel} autoFocus className="inline-flex h-12 w-12 items-center justify-center rounded-2xl hover:bg-brand-soft">
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
