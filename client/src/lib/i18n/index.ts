import type { Lang, ReplyLang } from "../schema";
import type { Part } from "../machine";
import { PICKUP_POINTS } from "../mockData";
import type { Ctx, Dict, SayDict, SayKey, UiKey } from "./types";
import { cab, rs, t } from "./helpers";
import { en } from "./en";
import { hi, hinglish } from "./hi";
import { mr } from "./mr";
import { ta } from "./ta";
import { te } from "./te";
import { bn } from "./bn";
import { gu } from "./gu";
import { kn } from "./kn";

export const DICTS: Record<Lang, Dict> = { en, hi, mr, ta, te, bn, gu, kn };
const SAY: Record<ReplyLang, SayDict> = { ...DICTS, hinglish };

export function ui(lang: Lang, key: UiKey, vars?: Record<string, string>): string {
  let s = DICTS[lang].ui[key] ?? en.ui[key];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
  return s;
}

/** Render one localizable part. Literal / data-driven labels are handled here. */
export function renderPart(part: Part, lang: ReplyLang, ctx: Ctx): string {
  const d = SAY[lang];
  const p = part.p ?? {};
  switch (part.k) {
    case "lit":
      return String(p.text);
    case "time":
      return t(String(p.t));
    case "pickupOpt": {
      const pick = PICKUP_POINTS.find((x) => x.name === p.name)!;
      return `${pick.name} · ${pick.features.map((f) => d.words.feature[f]).join(", ")}`;
    }
    case "cabOpt": {
      const c = cab(String(p.id));
      return `${c.name} · ${rs(c.fare)} · ${c.etaMin} min`;
    }
  }
  const fn = d.say[part.k as SayKey] ?? en.say[part.k as SayKey];
  return fn ? fn(p, ctx) : part.k;
}

/** Sentences start with a capital letter ("kal hospital…" → "Kal hospital…"); other scripts are unchanged. */
const capitalize = (x: string) => x.replace(/^[a-z]/, (c) => c.toUpperCase());

export function render(parts: Part[], lang: ReplyLang, ctx: Ctx): string {
  return parts.map((p) => capitalize(renderPart(p, lang, ctx))).join(" ");
}

/** The UI language used for chrome when replies are in Hinglish. */
export const uiLangFor = (r: ReplyLang, fallback: Lang): Lang => (r === "hinglish" ? fallback : r);

export { SAY };
export type { Ctx };
