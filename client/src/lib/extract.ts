import { matchCommand } from "./commands";
import { detectLanguage, keywordParse } from "./keywordParser";
import { ExtractResponseSchema, isEmptyExtraction, type Extraction, type ReplyLang } from "./schema";
import { hasAny, normalize } from "./text";
import { today, tomorrow } from "./date";
import { unclearReason } from "./unclear";
import type { Event, Field } from "./machine";
import type { Lang } from "./schema";

export type Source = "voice" | "text" | "board";
export type Via = "command" | "rejected" | "llm" | "keywords" | "language" | "tap";

export type HeardEntry = {
  id: number;
  at: number;
  source: Source;
  text: string;
  via: Via;
  json: unknown;
  note?: string;
};

const HOME_WORDS = ["home", "ghar", "ghara", "घर", "वीडु", "வீடு", "veedu", "ఇల్లు", "ইল্লু", "বাড়ি", "ઘર", "ಮನೆ", "mane"];

type Ctx = { asking: Field | null; now?: Date; useLLM?: boolean };

async function llmExtract(text: string, ctx: Ctx): Promise<{ extraction: Extraction; lang: ReplyLang | null } | null> {
  if (ctx.useLLM === false) return null;
  const now = ctx.now ?? new Date();
  try {
    const res = await fetch("/api/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, today: today(now), tomorrow: tomorrow(now), asking: ctx.asking }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const parsed = ExtractResponseSchema.safeParse({ extraction: data.extraction, dominant_language: data.dominant_language });
    if (!parsed.success) return null;
    return { extraction: parsed.data.extraction, lang: parsed.data.dominant_language };
  } catch {
    return null;
  }
}

/** Fill in fields the LLM left null when the deterministic parser is sure (never overrides the LLM). */
function union(primary: Extraction, backup: Extraction): Extraction {
  const out = { ...primary };
  for (const k of Object.keys(out) as (keyof Extraction)[]) {
    if (out[k] === null && backup[k] !== null) (out as Record<string, unknown>)[k] = backup[k];
  }
  return out;
}

/**
 * One pipeline for every input mode (PRD §8, §11):
 * command words → unclear-transcript check → LLM extraction → keyword-parser fallback.
 * Everything downstream reads only the resulting Event.
 */
export async function interpret(
  text: string,
  source: Source,
  ctx: Ctx,
): Promise<{ event: Event | { type: "switchLanguage"; lang: Lang }; entry: Omit<HeardEntry, "id" | "at"> }> {
  const now = ctx.now ?? new Date();
  const base = { source, text };
  const lang = source === "board" ? null : detectLanguage(text);

  const cmd = matchCommand(text);
  if (cmd) {
    if (cmd.kind === "language") {
      return { event: { type: "switchLanguage", lang: cmd.lang }, entry: { ...base, via: "language", json: { switch_language: cmd.lang } } };
    }
    if (cmd.kind === "yes") return { event: { type: "yes", lang }, entry: { ...base, via: "command", json: { command: "yes" } } };
    if (cmd.kind === "no") {
      const extraction = keywordParse(text, now);
      return { event: { type: "no", lang, extraction }, entry: { ...base, via: "command", json: { command: "no", extraction } } };
    }
    if (cmd.command === "change") {
      const llm = cmd.short ? null : await llmExtract(text, ctx);
      const kw = keywordParse(text, now);
      const extraction = llm ? union(llm.extraction, kw) : kw;
      return {
        event: { type: "command", command: "change", extraction, lang },
        entry: { ...base, via: "command", json: { command: "change", extraction }, note: llm ? "change + LLM" : "change + keywords" },
      };
    }
    return { event: { type: "command", command: cmd.command, lang }, entry: { ...base, via: "command", json: { command: cmd.command } } };
  }

  const reason = unclearReason(text);
  if (reason) return { event: { type: "unclear", reason }, entry: { ...base, via: "rejected", json: { unclear: reason } } };

  const kw = keywordParse(text, now);
  // Board sentences are built from fixed tiles, so the deterministic parser is exact.
  const llm = source === "board" ? null : await llmExtract(text, ctx);
  let extraction = llm ? union(llm.extraction, kw) : kw;
  // The local detector is reliable on script and on short neutral answers ("Ruby Hall", "9:30");
  // the LLM's label only fills in when the detector has no opinion on a longer message.
  let replyLang = lang ?? (normalize(text).split(" ").length > 2 ? llm?.lang ?? null : null);
  // Romanized Hindi is Hinglish: reply in Latin script, not Devanagari.
  if (replyLang === "hi" && !/[\u0900-\u097F]/.test(text)) replyLang = "hinglish";

  const norm = normalize(text);
  if (isEmptyExtraction(extraction) && hasAny(norm, HOME_WORDS)) {
    return { event: { type: "input", extraction, lang: replyLang, unsupported: "home" }, entry: { ...base, via: llm ? "llm" : "keywords", json: extraction, note: "home trips not in demo" } };
  }
  extraction = { ...extraction };
  return {
    event: { type: "input", extraction, lang: replyLang },
    entry: {
      ...base,
      via: llm ? "llm" : "keywords",
      json: { ...extraction, dominant_language: replyLang },
      note: llm ? undefined : source === "board" ? "board → keyword parser" : "LLM unavailable → keyword parser",
    },
  };
}
