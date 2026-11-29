"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { DISABILITIES } from "@/lib/store";
import { t, type AppKey } from "@/lib/i18n/app";
import { DISABILITY_ICON } from "./Onboarding";
import { SiteShell, useSiteLang } from "./SiteShell";

function Page({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <SiteShell>
      <article className="mx-auto max-w-3xl space-y-8 px-4 py-10">
        <header className="space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight">{title}</h1>
          {intro && <p className="text-lg text-muted">{intro}</p>}
        </header>
        {children}
      </article>
    </SiteShell>
  );
}

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-h` : undefined} className="scroll-mt-24 space-y-3">
      <h2 id={id ? `${id}-h` : undefined} className="text-2xl font-bold">{title}</h2>
      <div className="space-y-3 text-lg leading-relaxed">{children}</div>
    </section>
  );
}

const FAQ: [string, string][] = [
  ["Do I have to speak to use Sahaz?", "No. Every step works by voice, by typing, or by tapping symbols on the board. The board needs no reading or speech at all."],
  ["Will Sahaz book something without asking me?", "Never. Sahaz always shows the plan and waits for you to say yes or press Confirm. You can change any detail or cancel at any time."],
  ["I use a wheelchair. Could I be sent a car without a ramp?", "No. Cars without ramps and pickup points with stairs are removed before you ever see them. If no accessible cab is free, Sahaz tells you and offers another time instead."],
  ["Sahaz did not understand me. What can I do?", "Say it again a little slower, or type it. After two attempts Sahaz opens typing and the symbol board for you. Short answers like “Ruby Hall” or “9:30” work well."],
  ["Which languages can I use?", "English, Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati and Kannada. You can mix languages, for example Hinglish, and switch at any time without losing your progress."],
  ["Which browser should I use for voice?", "Chrome on Android or on a computer works best. On iPhone and in Firefox, voice may not work, so use typing or the board."],
  ["How do I get help quickly?", "Press the red Emergency button at the top of any page, or say “Help” or “मदद” at any time. You can call your caregiver, dial 112, and show your Medical ID."],
  ["Is anything really booked?", "Not yet. Sahaz is a prototype. Cabs, drivers, hospitals and calls are all simulated, and every booking is labelled as a demo."],
];

export function HelpPage() {
  const { lang } = useSiteLang();
  return (
    <Page title={t(lang, "navHelp")} intro={t(lang, "welcomeSub")}>
      <Section id="start" title={t(lang, "howItWorks")}>
        <ol className="list-decimal space-y-2 pl-6">
          <li>{t(lang, "how1")}</li>
          <li>{t(lang, "how2")}</li>
          <li>{t(lang, "how3")}</li>
        </ol>
      </Section>

      <Section id="needs" title={t(lang, "forEveryone")}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {DISABILITIES.map((d) => {
            const Icon = DISABILITY_ICON[d];
            return (
              <li key={d} className="flex gap-3 rounded-2xl border-2 border-line bg-card p-4 text-base">
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
                <span>
                  <span className="block font-bold">{t(lang, `d_${d}` as AppKey)}</span>
                  <span className="text-muted">{t(lang, `d_${d}_x` as AppKey)}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="shortcuts" title={t(lang, "shortcuts")}>
        <table className="w-full overflow-hidden rounded-2xl border-2 border-line bg-card text-base">
          <caption className="sr-only">{t(lang, "shortcuts")}</caption>
          <thead className="bg-brand-soft text-left">
            <tr><th scope="col" className="p-3">Key</th><th scope="col" className="p-3">Action (on the Sahaz screen)</th></tr>
          </thead>
          <tbody>
            {[["M", "Start or stop listening"], ["B", "Open or close the symbol board"], ["H", "Help: offer to call your caregiver"], ["Esc", "Stop Sahaz talking and pause"], ["Tab", "Move between buttons; Enter or Space to press"]].map(([k, v]) => (
              <tr key={k} className="border-t border-line">
                <td className="p-3"><kbd className="rounded-lg border-2 border-line bg-paper px-2 py-0.5 font-mono font-bold">{k}</kbd></td>
                <td className="p-3">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="faq" title="FAQ">
        <div className="space-y-2">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-2xl border-2 border-line bg-card">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-lg font-semibold">
                {q}
                <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="px-4 pb-4 text-base text-muted">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <Section title={t(lang, "reportBarrier")}>
        <p>{t(lang, "reportHint")}</p>
        <Link href="/report" className="inline-flex min-h-12 items-center rounded-2xl bg-brand px-5 font-bold text-white hover:bg-brand-dark">
          {t(lang, "reportBarrier")}
        </Link>
      </Section>
    </Page>
  );
}

export function AccessibilityPage() {
  const { lang } = useSiteLang();
  return (
    <Page title={t(lang, "a11yStatement")} intro="Sahaz is built for people with disabilities first. This statement explains what we support, what we know does not work yet, and how to tell us about problems.">
      <Section title="Our target">
        <p>We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA, and to follow the W3C guidance for mobile accessibility. Sahaz is a prototype and has not yet been audited by an independent tester or tested with a full pilot group.</p>
      </Section>
      <Section title="What Sahaz supports">
        <ul className="list-disc space-y-2 pl-6">
          <li>Three equal ways to ask: voice, typing and a symbol board. No step needs speech, and no step needs sight.</li>
          <li>Screen readers: every control has a label, the conversation uses live regions, and focus moves to each new question.</li>
          <li>Keyboard: every action works with the keyboard, with visible focus, a skip link, and shortcuts on the Sahaz screen.</li>
          <li>Large touch targets (at least 48 by 48 pixels) with space between them. No swipes, long presses or dragging.</li>
          <li>Text size up to 150%, a high-contrast theme, an easy-to-read font (Atkinson Hyperlegible), reduced motion and underlined links, from the Accessibility button on every page.</li>
          <li>Status is shown with text and icons, never by colour alone. Spoken replies can be turned off; new messages then vibrate.</li>
          <li>Help is always in the same place: the Emergency button at the top of every app screen.</li>
          <li>Eight Indian languages with mixed-language input, and details you entered once are not asked again.</li>
          <li>No time limits on decisions. If you go quiet, Sahaz asks once, then pauses until you press Resume.</li>
        </ul>
      </Section>
      <Section title="Known limitations">
        <ul className="list-disc space-y-2 pl-6">
          <li>Voice depends on the browser’s speech engine. It works best in Chrome; Safari on iPhone and Firefox have limited or no support, and some languages may fall back to Hindi or English voices.</li>
          <li>Speech recognition is less accurate in noisy places and for some regional accents. Sahaz repeats key details back and offers typing and the board.</li>
          <li>Help, FAQ and this statement are currently in English only.</li>
          <li>All bookings, drivers, hospitals and calls are simulated.</li>
        </ul>
      </Section>
      <Section title="Tell us about a problem">
        <p>If something is hard to use, please tell us what you were trying to do and what happened. You can also report physical barriers at places you visit.</p>
        <Link href="/report" className="inline-flex min-h-12 items-center rounded-2xl bg-brand px-5 font-bold text-white hover:bg-brand-dark">
          {t(lang, "reportBarrier")}
        </Link>
      </Section>
    </Page>
  );
}

export function PrivacyPage() {
  const { lang } = useSiteLang();
  return (
    <Page title={t(lang, "privacyTitle")} intro={t(lang, "privacy")}>
      <Section title="What stays on your device">
        <p>Your profile (name, needs, caregiver), Medical ID, settings, trips and barrier reports are saved only in this browser. They are not sent to a server or shared with anyone.</p>
        <p>The “What Sahaz heard” log exists only for the current visit and can be cleared at any time.</p>
      </Section>
      <Section title="What is sent to understand you">
        <p>When you speak or type a request, the text of that one message is sent to our server so a language model can pick out details like the hospital and time. It is not stored. Your profile and Medical ID are never sent. Voice is turned into text by your browser’s own speech service.</p>
      </Section>
      <Section title="Sharing">
        <p>Nothing is shared unless you choose to. “Share with caregiver” copies a summary for you to paste yourself. Calls and location sharing are simulated in this prototype.</p>
      </Section>
      <Section title="Deleting your data">
        <p>Open Profile and choose “Reset Sahaz on this device”. This erases your profile, Medical ID, trips and reports from this browser.</p>
      </Section>
    </Page>
  );
}
