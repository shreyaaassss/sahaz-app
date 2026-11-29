"use client";

import { useEffect, useRef, useState } from "react";
import { useSahaz, type Banner } from "@/lib/useSahaz";
import { DICTS, renderPart, ui } from "@/lib/i18n";
import type { Lang } from "@/lib/schema";
import { displayTime, relativeDay } from "@/lib/date";
import { Board } from "./Board";
import { Confirmation } from "./Confirmation";
import { HeardLog } from "./HeardLog";
import { PlanReview } from "./PlanReview";
import { SettingsSheet } from "./SettingsSheet";
import { Logo } from "./Brand";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AppData } from "@/lib/store";
import { t } from "@/lib/i18n/app";
import { Btn } from "./ui";
import { EmergencySheet } from "./EmergencySheet";
import {
  Accessibility, ArrowLeft, CalendarDays, Car, ChevronRight, CircleCheck, CircleDot, Clock, Hand, HandHelping, Hospital, Keyboard,
  Languages, LayoutGrid, LifeBuoy, LoaderCircle, MapPin, Mic, MicOff, Pause, Play, ScrollText, SendHorizontal, Settings, Siren,
  Sparkles, Square, Volume2, VolumeX, X, type LucideIcon,
} from "lucide-react";

const STATUS_ICON = {
  idle: CircleDot, listening: Mic, understanding: Sparkles, speaking: Volume2, paused: Pause, planning: LoaderCircle, booking: LoaderCircle, booked: CircleCheck,
} as const;

function StatusLine({ status, lang }: { status: keyof typeof STATUS_ICON; lang: Lang }) {
  const key = {
    idle: "statusIdle", listening: "statusListening", understanding: "statusUnderstanding", speaking: "statusSpeaking",
    paused: "statusPaused", planning: "statusPlanning", booking: "statusBooking", booked: "statusBooked",
  }[status] as Parameters<typeof ui>[1];
  const busy = status === "listening" || status === "understanding" || status === "speaking" || status === "planning" || status === "booking";
  return (
    // State is shown in text and icon, not colour alone (PRD §10).
    <p role="status" aria-live="polite" className="flex items-center gap-2 text-base font-semibold text-muted">
      {(() => {
        const I = STATUS_ICON[status];
        return <I aria-hidden="true" className={`h-5 w-5 ${status === "planning" || status === "booking" ? "animate-spin" : ""} ${status === "booked" ? "text-ok" : "text-brand"}`} />;
      })()}
      <span>{ui(lang, key)}</span>
      {busy && (
        <span aria-hidden="true" className="bars ml-1 text-brand">
          <span /><span /><span />
        </span>
      )}
    </p>
  );
}

function BannerRow({ b, lang, onDismiss }: { b: Banner; lang: Lang; onDismiss: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border-2 border-accent bg-accent-soft p-3">
      {(() => {
        const I = b.kind === "langFallback" ? Languages : b.kind === "noisy" ? VolumeX : MicOff;
        return <I aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0" />;
      })()}
      <p className="flex-1 font-semibold">{ui(lang, b.kind === "noisy" ? "noisyBanner" : b.kind, b.vars)}</p>
      <button type="button" onClick={onDismiss} className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl hover:bg-white/60" aria-label={ui(lang, "close")}>
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function SahazApp({ data, autoStart, intent }: { data: AppData; autoStart: boolean; intent: string | null }) {
  const settings = data.settings;
  const s = useSahaz(settings, data.profile, autoStart);
  const { state } = s;
  const simple = settings.simpleMode;
  const router = useRouter();
  const lang = settings.lang;
  const u = (k: Parameters<typeof ui>[1], vars?: Record<string, string>) => ui(lang, k, vars);
  const [text, setText] = useState("");
  const [boardPref, setBoardPref] = useState<boolean | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const replyRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Board opens first for speech difficulty, and on noise fallback / mic denied, unless the user closed it.
  const boardOpen = boardPref ?? (settings.boardFirst || state.forceText || !s.voiceOK);

  // A service tile on Home starts the conversation with that request.
  const sentIntent = useRef(false);
  useEffect(() => {
    if (!s.started || !intent || sentIntent.current) return;
    sentIntent.current = true;
    if (intent === "hospital" || intent === "cab") s.submit(intent === "hospital" ? "cab hospital" : "cab", "board", true);
  }, [s.started, intent, s]);

  // Keyboard shortcuts (when not typing and no dialog is open): M mic, B board, H help, Esc stop.
  const sRef = useRef(s);
  const boardRef = useRef(boardOpen);
  useEffect(() => {
    sRef.current = s;
    boardRef.current = boardOpen;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || el.closest("input, textarea, select, [contenteditable=true]") || document.querySelector("[role=dialog]")) return;
      const k = e.key.toLowerCase();
      if (k === "m") sRef.current.micTap();
      else if (k === "b") setBoardPref(!boardRef.current);
      else if (k === "h") sRef.current.command("help");
      else if (e.key === "Escape") sRef.current.command("stop");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Focus moves to the new question after each turn (unless the user is typing).
  useEffect(() => {
    if (!s.started) return;
    const active = document.activeElement;
    if (active === inputRef.current || active?.closest("[role=dialog]")) return;
    replyRef.current?.focus({ preventScroll: false });
  }, [state.utterance, s.started]);

  if (!s.started) {
    // Opened directly (no earlier tap): the browser needs one gesture before Sahaz may speak.
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 p-6 text-center">
        <Logo size="xl" />
        <Btn variant="primary" className="w-full py-6 text-2xl" onClick={s.start} autoFocus>
          <Mic className="h-7 w-7" aria-hidden="true" /> {t(lang, "tapToStart")}
        </Btn>
        <Link href="/home" className="inline-flex min-h-12 items-center gap-2 py-3 font-semibold text-brand underline underline-offset-4">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" /> {t(lang, "backHome")}
        </Link>
      </div>
    );
  }

  const send = () => {
    const t = text.trim();
    if (!t) return;
    setText("");
    s.submit(t, "text");
  };

  const slots = state.slots;
  const chips: { Icon: LucideIcon; label: string }[] = [];
  if (slots.service === "cab" || slots.service === "hospital_assistance") chips.push({ Icon: Car, label: u("chipCab") });
  if (slots.mobility_need === "wheelchair") chips.push({ Icon: Accessibility, label: u("chipWheelchair") });
  if (slots.destination) chips.push({ Icon: Hospital, label: slots.destination === "hospital" ? DICTS[lang].tiles.hospital : slots.destination });
  if (slots.date) {
    const rel = relativeDay(slots.date);
    chips.push({ Icon: CalendarDays, label: rel ? DICTS[lang].words[rel] : slots.date });
  }
  if (slots.time) chips.push({ Icon: Clock, label: displayTime(slots.time) });
  if (slots.pickup) chips.push({ Icon: MapPin, label: slots.pickup });
  if (slots.assistance) chips.push({ Icon: HandHelping, label: slots.assistance === "wheelchair_at_entrance" ? u("chipAssist") : u("chipNoAssist") });

  const showPlan = state.plan && (state.phase === "confirming" || state.phase === "booking" || (state.phase === "planning" && state.plan));
  const showBooked = state.phase === "booked" && state.plan && state.bookings;
  const micLabel = s.listening ? u("micListening") : u("micIdle");

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col">
      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-2 border-b border-line bg-paper/95 px-3 py-2 backdrop-blur">
        <Link href="/home" className="inline-flex min-h-12 items-center gap-1.5 rounded-2xl pr-2" aria-label={t(lang, "backHome")}>
          <ArrowLeft className="h-6 w-6 text-brand" aria-hidden="true" />
          <Logo size="sm" />
        </Link>
        <div className="flex items-center gap-1">
          {!simple && (
            <button type="button" onClick={() => setLogOpen(true)} aria-label={u("heardLog")} title={u("heardLog")} className="inline-flex h-12 w-12 items-center justify-center rounded-2xl hover:bg-brand-soft">
              <ScrollText className="h-6 w-6" aria-hidden="true" />
            </button>
          )}
          <button type="button" onClick={() => setSettingsOpen(true)} aria-label={u("settings")} title={u("settings")} className="inline-flex h-12 w-12 items-center justify-center rounded-2xl hover:bg-brand-soft">
            <Settings className="h-6 w-6" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setSosOpen(true)} className="inline-flex h-12 items-center gap-1.5 rounded-2xl bg-danger px-3 font-bold text-white hover:brightness-110">
            <Siren className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">{t(lang, "emergency")}</span>
            <span className="sr-only sm:hidden">{t(lang, "emergency")}</span>
          </button>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="flex-1 space-y-4 px-4 pb-6 pt-3 outline-none">
        {s.banners.length > 0 && (
          <div className="space-y-2">
            {/* Speaking and listening can both fall back for the same language: show each message once. */}
            {s.banners
              .filter((b, i, all) => all.findIndex((x) => x.kind === b.kind && JSON.stringify(x.vars) === JSON.stringify(b.vars)) === i)
              .map((b) => (
                <BannerRow
                  key={b.id}
                  b={b}
                  lang={lang}
                  onDismiss={() => s.banners.filter((x) => x.kind === b.kind && JSON.stringify(x.vars) === JSON.stringify(b.vars)).forEach((x) => s.dismissBanner(x.id))}
                />
              ))}
          </div>
        )}

        <StatusLine status={s.status} lang={lang} />

        <section aria-label={u("reply")} className="rounded-3xl bg-brand p-5 text-white shadow-md">
          <p className="mb-1 text-sm font-semibold uppercase tracking-wide text-white/80">{u("sahaz")}</p>
          <h1 ref={replyRef} tabIndex={-1} aria-live="polite" className="text-2xl font-bold leading-snug outline-none" lang={s.replyLang === "hinglish" ? "hi-Latn" : s.replyLang}>
            {s.replyText}
          </h1>
        </section>

        {state.paused ? (
          <Btn variant="accent" className="w-full py-4 text-xl" onClick={s.resume}>
            <Play className="h-6 w-6" aria-hidden="true" /> {u("resume")}
          </Btn>
        ) : (
          state.options.length > 0 && (
            <div role="group" aria-label={u("options")} className="grid gap-2">
              {state.options.map((o) => (
                <Btn key={o.id} className="w-full justify-between py-3 text-left text-lg" onClick={() => ("go" in o.payload ? router.push(o.payload.go) : s.choose(o))}>
                  <span>{renderPart(o.label, s.replyLang, s.ctx)}</span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                </Btn>
              ))}
            </div>
          )
        )}

        {boardOpen && !showPlan && !showBooked && (
          <div className="rounded-3xl border-2 border-line bg-paper p-3">
            <Board lang={lang} onSend={(t) => s.submit(t, "board")} />
          </div>
        )}

        {chips.length > 0 && !showBooked && !simple && (
          <ul className="flex flex-wrap gap-2" aria-label={u("planTitle")}>
            {chips.map(({ Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-card px-3 py-1.5 text-base font-semibold">
                <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        )}

        {showPlan && state.plan && (
          <PlanReview
            plan={state.plan}
            lang={lang}
            busy={state.phase !== "confirming"}
            onEdit={s.edit}
            onConfirm={() => s.command("confirm")}
            onChange={() => s.command("change")}
            onCancel={() => s.command("cancel")}
          />
        )}

        {showBooked && state.plan && state.bookings && (
          <Confirmation plan={state.plan} bookings={state.bookings} lang={lang} caregiver={settings.caregiver} onCancelAll={() => s.command("cancel")} onNew={s.reset} />
        )}

        <section aria-label={u("you")} className="rounded-2xl border-2 border-line bg-card p-4">
          <p className="mb-1 text-sm font-semibold text-muted">{u("you")}</p>
          <p aria-live="polite" className="min-h-9 text-2xl font-semibold leading-snug">
            {s.transcript || <span className="text-lg font-normal text-muted">{u("transcriptEmpty")}</span>}
          </p>
        </section>
      </main>

      <div className="sticky bottom-0 z-30 border-t border-line bg-paper/95 px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3 backdrop-blur">
        {/* Stop, Cancel and Help work in every state (PRD §5.3). */}
        <div className="mb-3 grid grid-cols-3 gap-2">
          <Btn variant="danger" onClick={() => s.command("stop")} aria-keyshortcuts="Escape"><Hand className="h-5 w-5" aria-hidden="true" /> {u("stop")}</Btn>
          <Btn variant="danger" onClick={() => s.command("cancel")}><X className="h-5 w-5" aria-hidden="true" /> {u("cancel")}</Btn>
          <Btn variant="accent" onClick={() => s.command("help")} aria-keyshortcuts="H"><LifeBuoy className="h-5 w-5" aria-hidden="true" /> {u("help")}</Btn>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={s.micTap}
            disabled={!s.voiceOK}
            aria-pressed={s.listening}
            aria-label={micLabel}
            aria-keyshortcuts="M"
            className={`flex h-24 w-24 shrink-0 items-center justify-center rounded-full shadow-lg transition-colors disabled:cursor-not-allowed disabled:bg-line disabled:text-muted ${
              s.listening ? "mic-live bg-danger text-white" : "bg-brand text-white hover:bg-brand-dark"
            }`}
          >
            {s.listening ? <Square className="h-9 w-9 fill-current" aria-hidden="true" /> : <Mic className="h-11 w-11" aria-hidden="true" />}
          </button>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <label htmlFor="sahaz-text" className="sr-only">{u("typeHere")}</label>
              <input
                id="sahaz-text"
                ref={inputRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={u("typeHere")}
                autoComplete="off"
                className="min-h-12 min-w-0 flex-1 rounded-2xl border-2 border-line bg-card px-3 text-base placeholder:text-muted"
              />
              <Btn variant="primary" type="submit" aria-label={u("send")} className="px-3">
                <SendHorizontal className="h-5 w-5" aria-hidden="true" />
              </Btn>
            </form>
            <Btn onClick={() => setBoardPref(!boardOpen)} aria-expanded={boardOpen} aria-keyshortcuts="B" className="w-full">
              {boardOpen ? <Keyboard className="h-5 w-5" aria-hidden="true" /> : <LayoutGrid className="h-5 w-5" aria-hidden="true" />}
              {boardOpen ? u("keyboard") : u("board")}
            </Btn>
          </div>
        </div>
        <p className="mt-2 text-center text-sm font-semibold text-muted" aria-hidden="true">{micLabel}</p>
      </div>

      {settingsOpen && <SettingsSheet settings={settings} onChange={s.setSettings} onClose={() => setSettingsOpen(false)} />}
      {sosOpen && <EmergencySheet data={data} onClose={() => setSosOpen(false)} />}
      {logOpen && <HeardLog log={s.log} lang={lang} turns={state.turns} onClear={s.clearLog} onClose={() => setLogOpen(false)} />}
    </div>
  );
}
