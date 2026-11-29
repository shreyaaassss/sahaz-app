"use client";

import { useState } from "react";
import type { Lang } from "@/lib/schema";
import { DICTS, ui } from "@/lib/i18n";
import { TILE_IDS, type TileId } from "@/lib/i18n/types";
import { Btn } from "./ui";
import { Accessibility, Car, CircleCheck, CircleX, Delete, Hand, Hospital, House, LifeBuoy, MessageSquareText, Pill, SendHorizontal, ShoppingBasket, Sun, Sunrise, type LucideIcon } from "lucide-react";

const SYMBOL: Record<TileId, LucideIcon> = {
  cab: Car, hospital: Hospital, medicine: Pill, groceries: ShoppingBasket, help: LifeBuoy, yes: CircleCheck,
  no: CircleX, today: Sun, tomorrow: Sunrise, wheelchair: Accessibility, home: House, stop: Hand,
};
const TONE: Partial<Record<TileId, string>> = { yes: "text-ok", no: "text-danger", stop: "text-danger", help: "text-danger" };

/**
 * Symbol board (FR-10). Tiles build a sentence; Send feeds the same pipeline as voice and text.
 * Tiles send canonical tokens so the deterministic parser reads them exactly; labels are localized.
 */
export function Board({ lang, onSend }: { lang: Lang; onSend: (text: string) => void }) {
  const [sentence, setSentence] = useState<TileId[]>([]);
  const d = DICTS[lang];
  const u = (k: Parameters<typeof ui>[1]) => ui(lang, k);

  const send = () => {
    if (!sentence.length) return;
    onSend(sentence.join(" "));
    setSentence([]);
  };

  return (
    <section aria-label={u("board")} className="space-y-3">
      <div className="rounded-2xl border-2 border-brand bg-card p-3">
        <p className="text-sm font-semibold text-muted" id="sentence-label">{u("sentence")}</p>
        <p aria-live="polite" aria-labelledby="sentence-label" className="min-h-9 text-xl font-bold">
          {sentence.length ? (
            <span className="flex flex-wrap gap-2">
              {sentence.map((id) => {
                const Icon = SYMBOL[id];
                return (
                  <span key={id} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-soft px-2 py-1">
                    <Icon className="h-5 w-5 text-brand" aria-hidden="true" />
                    {d.tiles[id]}
                  </span>
                );
              })}
            </span>
          ) : (
            <span className="font-normal text-muted">{u("boardHint")}</span>
          )}
        </p>
        <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
          <Btn variant="primary" onClick={send} disabled={!sentence.length}>
            <SendHorizontal className="h-5 w-5" aria-hidden="true" /> {u("send")}
          </Btn>
          <Btn onClick={() => setSentence((s) => s.slice(0, -1))} disabled={!sentence.length} aria-label={u("clear")}>
            <Delete className="h-5 w-5" aria-hidden="true" /> {u("clear")}
          </Btn>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {TILE_IDS.map((id) => {
          const Icon = SYMBOL[id];
          return (
          <button
            key={id}
            type="button"
            onClick={() => setSentence((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))}
            aria-pressed={sentence.includes(id)}
            className={`flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 text-center font-bold transition-colors ${
              sentence.includes(id) ? "border-brand bg-brand-soft" : "border-line bg-card hover:border-brand"
            }`}
          >
            <Icon aria-hidden="true" className={`h-9 w-9 ${TONE[id] ?? "text-brand"}`} strokeWidth={1.75} />
            <span className="text-base leading-tight">{d.tiles[id]}</span>
          </button>
          );
        })}
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-muted">{u("presets")}</p>
        <div className="flex flex-col gap-2">
          {d.presets.map((p) => (
            <Btn key={p} className="justify-start text-left" onClick={() => onSend(p)}>
              <MessageSquareText className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" /> {p}
            </Btn>
          ))}
        </div>
      </div>
    </section>
  );
}
