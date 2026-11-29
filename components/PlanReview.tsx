"use client";

import type { Field, Plan } from "@/lib/machine";
import type { Lang } from "@/lib/schema";
import { DICTS, ui } from "@/lib/i18n";
import { relativeDay, displayTime } from "@/lib/date";
import { ORIGIN } from "@/lib/mockData";
import { Btn, DemoLabel } from "./ui";
import { Accessibility, Check, HandHelping, MapPin, type LucideIcon } from "lucide-react";

export function dayLabel(date: string, lang: Lang) {
  const rel = relativeDay(date);
  const d = new Date(`${date}T00:00:00`);
  const pretty = d.toLocaleDateString(lang === "en" ? "en-IN" : `${lang}-IN`, { day: "numeric", month: "short" });
  return rel ? `${DICTS[lang].words[rel]} · ${pretty}` : pretty;
}

function Card({ icon: Icon, title, onEdit, editLabel, children }: { icon: LucideIcon; title: string; onEdit?: () => void; editLabel: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border-2 border-line bg-card p-4" aria-label={title}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Icon className="h-6 w-6" />
          </span>
          <h3 className="text-lg font-bold">{title}</h3>
        </div>
        {onEdit && (
          <Btn variant="ghost" onClick={onEdit} className="text-brand underline underline-offset-4" aria-label={`${editLabel}: ${title}`}>
            {editLabel}
          </Btn>
        )}
      </div>
      <div className="mt-2 pl-14 text-base">{children}</div>
    </section>
  );
}

export function PlanReview({
  plan, lang, onEdit, onConfirm, onChange, onCancel, busy,
}: {
  plan: Plan; lang: Lang; onEdit: (f: Field) => void; onConfirm: () => void; onChange: () => void; onCancel: () => void; busy: boolean;
}) {
  const d = DICTS[lang];
  const u = (k: Parameters<typeof ui>[1]) => ui(lang, k);
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">{u("planTitle")}</h2>
      <div className="flex items-center justify-between gap-2 rounded-2xl bg-brand-soft px-4 py-3">
        <p className="text-base font-semibold">
          {dayLabel(plan.date, lang)} · {displayTime(plan.time)}
          <br />
          <span className="font-normal">{ORIGIN} → {plan.hospital}</span>
        </p>
        <Btn variant="ghost" className="text-brand underline underline-offset-4" onClick={() => onEdit("change_what")} aria-label={`${u("edit")}: ${plan.hospital}, ${displayTime(plan.time)}`}>
          {u("edit")}
        </Btn>
      </div>

      <Card icon={Accessibility} title={u("cardCab")} editLabel={u("edit")} onEdit={() => onEdit("cab")}>
        <p className="font-semibold">{plan.cab.name}</p>
        <dl className="mt-1 grid grid-cols-2 gap-x-3 text-muted">
          <dt>{u("fare")}</dt>
          <dd className="font-semibold text-ink">₹{plan.cab.fare}</dd>
          <dt>{u("eta")}</dt>
          <dd className="font-semibold text-ink">{plan.cab.etaMin} {u("min")}</dd>
        </dl>
      </Card>

      <Card icon={MapPin} title={u("cardPickup")} editLabel={u("edit")} onEdit={() => onEdit("pickup")}>
        <p className="font-semibold">{plan.pickup.name}</p>
        <ul className="mt-1 flex flex-wrap gap-2">
          {plan.pickup.features.map((f) => (
            <li key={f} className="rounded-full bg-ok-soft px-3 py-0.5 text-sm font-semibold text-ok"><Check className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />{d.words.feature[f]}</li>
          ))}
        </ul>
      </Card>

      <Card icon={HandHelping} title={u("cardAssist")} editLabel={u("edit")} onEdit={() => onEdit("assistance")}>
        <p className="font-semibold">{plan.assistance ? u("assistDesc") : u("assistNone")}</p>
        <p className="text-muted">{plan.hospital}</p>
      </Card>

      <DemoLabel text={u("demoLabel")} />

      <Btn variant="primary" className="w-full py-4 text-xl" onClick={onConfirm} disabled={busy}>
        <Check className="h-6 w-6" aria-hidden="true" /> {u("confirm")}
      </Btn>
      <div className="grid grid-cols-2 gap-3">
        <Btn onClick={onChange} disabled={busy}>{u("change")}</Btn>
        <Btn variant="danger" onClick={onCancel} disabled={busy}>{u("cancel")}</Btn>
      </div>
    </div>
  );
}
