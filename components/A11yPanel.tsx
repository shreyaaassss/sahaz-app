"use client";

import { Contrast, Rabbit, Type, Underline } from "lucide-react";
import { app, type AppData } from "@/lib/store";
import { LANGS } from "@/lib/schema";
import { DICTS, ui } from "@/lib/i18n";
import { t } from "@/lib/i18n/app";
import { Segmented, Toggle } from "./SettingsSheet";
import { Sheet } from "./ui";

/** Quick display options, reachable from every page header. */
export function A11yPanel({ data, onClose }: { data: AppData; onClose: () => void }) {
  const s = data.settings;
  const lang = s.lang;
  const set = app.updateSettings;
  return (
    <Sheet title={t(lang, "a11yMenu")} onClose={onClose} closeLabel={ui(lang, "close")}>
      <div className="space-y-5">
        <Segmented label={ui(lang, "language")} value={lang} options={LANGS.map((l) => ({ v: l, label: DICTS[l].name }))} onChange={(v) => set({ lang: v })} />
        <Segmented
          label={ui(lang, "fontSize")}
          value={s.fontScale}
          options={[{ v: 1, label: "A" }, { v: 1.15, label: "A+" }, { v: 1.3, label: "A++" }, { v: 1.5, label: "A+++" }]}
          onChange={(v) => set({ fontScale: v })}
        />
        <Toggle icon={Contrast} label={t(lang, "highContrast")} checked={s.highContrast} onChange={(v) => set({ highContrast: v })} />
        <Toggle icon={Type} label={t(lang, "readableFont")} checked={s.readableFont} onChange={(v) => set({ readableFont: v })} />
        <Toggle icon={Rabbit} label={t(lang, "reduceMotion")} checked={s.reduceMotion} onChange={(v) => set({ reduceMotion: v })} />
        <Toggle icon={Underline} label={t(lang, "underlineLinks")} checked={s.underlineLinks} onChange={(v) => set({ underlineLinks: v })} />
      </div>
    </Sheet>
  );
}
