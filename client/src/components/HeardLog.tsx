"use client";

import type { HeardEntry } from "@/lib/extract";
import type { Lang } from "@/lib/schema";
import { ui } from "@/lib/i18n";
import { Btn, Sheet } from "./ui";
import { Keyboard, LayoutGrid, Mic } from "lucide-react";

const SOURCE_ICON = { voice: Mic, text: Keyboard, board: LayoutGrid } as const;
const VIA_STYLE: Record<HeardEntry["via"], string> = {
  llm: "bg-brand-soft text-brand",
  keywords: "bg-accent-soft text-ink",
  command: "bg-ok-soft text-ok",
  rejected: "bg-danger-soft text-danger",
  language: "bg-brand-soft text-brand",
  tap: "bg-line/50 text-ink",
};

/** "What Sahaz heard" (PRD §5.3): every transcript and its extracted JSON. Local and clearable. */
export function HeardLog({ log, lang, turns, onClear, onClose }: { log: HeardEntry[]; lang: Lang; turns: number; onClear: () => void; onClose: () => void }) {
  const u = (k: Parameters<typeof ui>[1]) => ui(lang, k);
  return (
    <Sheet title={u("heardLog")} onClose={onClose} closeLabel={u("close")}>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-semibold">
          {u("turns")}: <span className="font-mono">{turns}</span>
        </p>
        <Btn variant="danger" onClick={onClear} disabled={!log.length}>
          {u("clear")}
        </Btn>
      </div>
      {log.length === 0 ? (
        <p className="text-muted">{u("emptyLog")}</p>
      ) : (
        <ol className="space-y-3">
          {[...log].reverse().map((e) => (
            <li key={e.id} className="rounded-2xl border-2 border-line bg-card p-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                {(() => { const I = SOURCE_ICON[e.source]; return <I className="h-4 w-4 text-brand" aria-hidden="true" />; })()}
                <span className="font-semibold">{e.source}</span>
                <span className={`rounded-full px-2 py-0.5 font-mono text-xs font-bold ${VIA_STYLE[e.via]}`}>{e.via}</span>
                <span className="ml-auto text-muted">{new Date(e.at).toLocaleTimeString()}</span>
              </div>
              <p className="mt-1 text-base font-semibold">“{e.text}”</p>
              {e.note && <p className="text-sm text-muted">{e.note}</p>}
              <pre className="mt-2 overflow-x-auto rounded-xl bg-ink p-2 font-mono text-xs text-paper">{JSON.stringify(e.json, null, 2)}</pre>
            </li>
          ))}
        </ol>
      )}
    </Sheet>
  );
}
