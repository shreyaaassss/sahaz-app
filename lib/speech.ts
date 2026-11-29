"use client";

import { BCP47, type Lang, type ReplyLang } from "./schema";

/* Web Speech API wrapper (PRD §5.2). Recognition ends after 2s of silence. */

type SR = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
};

function SRCtor(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function speechSupport() {
  return {
    recognition: !!SRCtor(),
    synthesis: typeof window !== "undefined" && "speechSynthesis" in window,
  };
}

export type RecHandlers = {
  onStart?: () => void;
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (code: string) => void;
  onEnd: () => void;
};

const SILENCE_MS = 2000;

export class Recognizer {
  private rec: SR | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private finalText = "";
  private interim = "";
  private delivered = false;

  get active() {
    return this.rec !== null;
  }

  start(bcp47: string, h: RecHandlers) {
    const Ctor = SRCtor();
    if (!Ctor) {
      h.onError("not-supported");
      return;
    }
    this.abort();
    const rec = new Ctor();
    rec.lang = bcp47;
    // Android Chrome's continuous mode duplicates phrases ("I need I need to…"); there we let
    // the browser end on silence. Desktop keeps continuous mode with our 2-second silence timer.
    rec.continuous = !/Android/i.test(navigator.userAgent);
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    this.finalText = "";
    this.interim = "";
    this.delivered = false;

    const deliver = () => {
      if (this.delivered) return;
      this.delivered = true;
      const text = `${this.finalText} ${this.interim}`.trim();
      h.onFinal(text);
    };

    rec.onstart = () => h.onStart?.();
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) this.finalText += " " + r[0].transcript;
        else interim += r[0].transcript;
      }
      this.interim = interim;
      h.onInterim(`${this.finalText} ${interim}`.trim());
      // End capture after 2 seconds of silence.
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(() => this.stop(), SILENCE_MS);
    };
    rec.onerror = (e) => {
      if (e.error === "aborted") return;
      h.onError(e.error);
    };
    rec.onend = () => {
      if (this.timer) clearTimeout(this.timer);
      this.timer = null;
      const had = `${this.finalText} ${this.interim}`.trim();
      this.rec = null;
      if (had) deliver();
      h.onEnd();
    };
    this.rec = rec;
    try {
      rec.start();
    } catch {
      this.rec = null;
      h.onError("start-failed");
    }
  }

  stop() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    try {
      this.rec?.stop();
    } catch {
      /* ignore */
    }
  }

  abort() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    const rec = this.rec;
    this.rec = null;
    if (rec) {
      rec.onend = null;
      rec.onresult = null;
      rec.onerror = null;
      try {
        rec.abort();
      } catch {
        /* ignore */
      }
    }
  }
}

/* ------------------------------- TTS -------------------------------------- */

let voicesCache: SpeechSynthesisVoice[] = [];

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!speechSupport().synthesis) return Promise.resolve([]);
  const now = window.speechSynthesis.getVoices();
  if (now.length) {
    voicesCache = now;
    return Promise.resolve(now);
  }
  return new Promise((resolve) => {
    const done = () => {
      voicesCache = window.speechSynthesis.getVoices();
      resolve(voicesCache);
    };
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
}

function findVoice(bcp47: string): SpeechSynthesisVoice | null {
  const lc = bcp47.toLowerCase();
  const prefix = lc.split("-")[0];
  return (
    voicesCache.find((v) => v.lang.toLowerCase().replace("_", "-") === lc) ??
    voicesCache.find((v) => v.lang.toLowerCase().startsWith(prefix + "-") || v.lang.toLowerCase() === prefix) ??
    null
  );
}

/**
 * Which voice language to use for a reply language. Fallback per PRD §5.2:
 * mr → hi, everything else → en-IN. Returns `fellBackTo` when a fallback was needed.
 */
export function resolveVoice(r: ReplyLang): { bcp47: string; voice: SpeechSynthesisVoice | null; fellBackTo: Lang | null; textLang: ReplyLang } {
  const wanted = r === "hinglish" ? "en-IN" : BCP47[r];
  const v = findVoice(wanted);
  if (v || voicesCache.length === 0) return { bcp47: wanted, voice: v, fellBackTo: null, textLang: r };
  if (r === "mr") {
    const hiV = findVoice("hi-IN");
    if (hiV) return { bcp47: "hi-IN", voice: hiV, fellBackTo: "hi", textLang: "mr" };
  }
  return { bcp47: "en-IN", voice: findVoice("en-IN") ?? findVoice("en-US"), fellBackTo: r === "hinglish" ? null : "en", textLang: "en" };
}

let speakGen = 0;

/**
 * Speak text as a queue of short sentences. Chrome silently drops or cuts off long
 * utterances (~15s) and sometimes swallows an utterance queued right after cancel(),
 * so each sentence is spoken separately after a short pause.
 */
export function speak(text: string, bcp47: string, voice: SpeechSynthesisVoice | null, rate: number, onEnd: () => void): void {
  if (!speechSupport().synthesis || !text) {
    onEnd();
    return;
  }
  const synth = window.speechSynthesis;
  const gen = ++speakGen;
  synth.cancel();
  const chunks = text
    .replace(/…/g, ".")
    .split(/(?<=[.?!।])\s+/u)
    .map((c) => c.trim())
    .filter(Boolean);

  const next = (i: number) => {
    if (gen !== speakGen) return; // cancelled or superseded
    if (i >= chunks.length) {
      onEnd();
      return;
    }
    const u = new SpeechSynthesisUtterance(chunks[i]);
    u.lang = bcp47;
    if (voice) u.voice = voice;
    u.rate = rate;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(guard);
      next(i + 1);
    };
    u.onend = finish;
    u.onerror = finish;
    // Some browsers never fire onend; guard by an estimate of the sentence length.
    const guard = setTimeout(finish, 2500 + (chunks[i].length * 140) / rate);
    synth.speak(u);
  };
  setTimeout(() => next(0), 80);
}

export function cancelSpeech() {
  speakGen++;
  if (speechSupport().synthesis) window.speechSynthesis.cancel();
}

/** PRD §5.2: if recognition in a language is unsupported, mr-IN → hi-IN, others → en-IN. */
export function recognitionFallback(lang: Lang): Lang {
  return lang === "mr" ? "hi" : "en";
}
