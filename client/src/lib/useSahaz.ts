"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import { initialState, newBookingIds, reducer, type Field, type Option, type State } from "./machine";
import { interpret, type HeardEntry, type Source } from "./extract";
import { BCP47, type Lang, type ReplyLang } from "./schema";
import { DICTS, render, renderPart } from "./i18n";
import { simulate } from "./mockData";
import { app, type Profile, type Settings } from "./store";
import { cancelSpeech, loadVoices, Recognizer, recognitionFallback, resolveVoice, speak, speechSupport } from "./speech";

export type Banner = { id: string; kind: "micDenied" | "noSpeech" | "langFallback" | "noisy"; vars?: Record<string, string> };

const INACTIVITY_MS = 8000;
export type { Settings };

/** Details the user declared in their profile pre-fill the conversation (never guessed). */
const presetFor = (p: Profile) => (p.disabilities.includes("mobility") ? { mobility_need: "wheelchair" as const } : {});

export function useSahaz(settings: Settings, profile: Profile, autoStart: boolean) {
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    initialState(settings.lang, 0, { rampCabsDisabled: settings.rampCabsDisabled, preset: presetFor(profile) }),
  );
  // Arriving from inside the app counts as a user gesture, so Sahaz can greet straight away.
  const [started, setStarted] = useState(autoStart);
  const [listening, setListening] = useState(false);
  const [understanding, setUnderstanding] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [log, setLog] = useState<HeardEntry[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [voiceOK, setVoiceOK] = useState(true);
  const [recLang, setRecLang] = useState<Lang | null>(null);

  const [dismissed, setDismissed] = useState<Set<string>>(() => new Set());

  // Latest values for timers and speech callbacks, which outlive a render.
  const stateRef = useRef(state);
  const settingsRef = useRef(settings);
  const startedRef = useRef(started);
  const voiceOKRef = useRef(voiceOK);
  const recRef = useRef<Recognizer | null>(null);
  const logId = useRef(0);
  const inactivity = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prompted = useRef(false);
  const announcedFallback = useRef(new Set<string>());

  const ctx = useMemo(() => ({ caregiver: settings.caregiver || "Meena", relation: settings.relation || "daughter" }), [settings.caregiver, settings.relation]);
  const ctxRef = useRef(ctx);
  const submitRef = useRef<(text: string, source: Source, quiet?: boolean) => void>(() => {});
  const startListeningRef = useRef<(lang?: Lang) => void>(() => {});
  useLayoutEffect(() => {
    stateRef.current = state;
    settingsRef.current = settings;
    startedRef.current = started;
    voiceOKRef.current = voiceOK;
    ctxRef.current = ctx;
  });

  /* ------------------------------ setup ----------------------------------- */

  useEffect(() => {
    const sup = speechSupport();
    if (!sup.recognition) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVoiceOK(false);
      setBanners((b) => [...b, { id: "noSpeech", kind: "noSpeech" }]);
    }
    loadVoices();
    recRef.current = new Recognizer();
    return () => {
      recRef.current?.abort();
      cancelSpeech();
    };
  }, []);

  const setSettings = useCallback((patch: Partial<Settings>) => {
    app.updateSettings(patch);
    if (patch.lang) {
      setRecLang(null);
      dispatch({ type: "setLang", lang: patch.lang });
    }
    if (patch.rampCabsDisabled !== undefined) {
      dispatch({ type: "settingsChanged", settings: { rampCabsDisabled: patch.rampCabsDisabled, preset: presetFor(profile) } });
    }
  }, [profile]);

  const addBanner = useCallback((b: Banner) => setBanners((list) => (list.some((x) => x.id === b.id) ? list : [...list, b])), []);
  const dismissBanner = useCallback((id: string) => {
    setBanners((list) => list.filter((b) => b.id !== id));
    setDismissed((d) => new Set(d).add(id));
  }, []);

  const addLog = useCallback((e: Omit<HeardEntry, "id" | "at">) => {
    setLog((l) => [...l, { ...e, id: ++logId.current, at: Date.now() }]);
  }, []);

  /* ---------------------------- inactivity -------------------------------- */

  const clearInactivity = useCallback(() => {
    if (inactivity.current) clearTimeout(inactivity.current);
    inactivity.current = null;
  }, []);

  const armInactivity = useCallback(() => {
    clearInactivity();
    const s = stateRef.current;
    if (!startedRef.current || s.paused || ["booked", "cancelled", "planning", "booking"].includes(s.phase)) return;
    inactivity.current = setTimeout(() => {
      recRef.current?.abort();
      setListening(false);
      if (!prompted.current) {
        prompted.current = true;
        dispatch({ type: "inactivityPrompt" });
      } else {
        prompted.current = false;
        dispatch({ type: "pause", reason: "inactivity" });
      }
    }, INACTIVITY_MS);
  }, [clearInactivity]);

  const userActed = useCallback(() => {
    prompted.current = false;
    clearInactivity();
  }, [clearInactivity]);

  /* ------------------------------ listening ------------------------------- */

  const startListening = useCallback(
    (langOverride?: Lang) => {
      if (!voiceOKRef.current || !recRef.current) return;
      cancelSpeech();
      setSpeaking(false);
      const lang = langOverride ?? recLang ?? settingsRef.current.lang;
      setTranscript("");
      recRef.current.start(BCP47[lang], {
        onStart: () => setListening(true),
        onInterim: (t) => {
          setTranscript(t);
          userActed();
        },
        onFinal: (t) => {
          setTranscript(t);
          submitRef.current(t, "voice");
        },
        onError: (code) => {
          setListening(false);
          if (code === "not-allowed" || code === "service-not-allowed" || code === "not-supported") {
            setVoiceOK(false);
            addBanner({ id: "micDenied", kind: code === "not-supported" ? "noSpeech" : "micDenied" });
          } else if (code === "language-not-supported") {
            const fb = recognitionFallback(lang);
            setRecLang(fb);
            addBanner({ id: `rec-${lang}`, kind: "langFallback", vars: { from: DICTS[lang].name, to: DICTS[fb].name } });
            setTimeout(() => startListeningRef.current(fb), 300);
          } else if (code === "network" || code === "audio-capture") {
            addBanner({ id: "noSpeech", kind: "noSpeech" });
          }
          // "no-speech" is silence: the inactivity timer handles it.
        },
        onEnd: () => setListening(false),
      });
    },
    [recLang, addBanner, userActed],
  );

  useLayoutEffect(() => {
    startListeningRef.current = startListening;
  });

  const stopListening = useCallback(() => {
    recRef.current?.stop();
  }, []);

  /* ------------------------------- speaking ------------------------------- */

  const speakState = useCallback(
    (s: State) => {
      const st = settingsRef.current;
      const v = resolveVoice(s.replyLang);
      let text = render(s.parts, v.textLang, ctxRef.current);
      if (v.fellBackTo && !announcedFallback.current.has(s.replyLang)) {
        announcedFallback.current.add(s.replyLang);
        const from = s.replyLang === "hinglish" ? "Hindi" : DICTS[s.replyLang].name;
        const to = DICTS[v.fellBackTo].name;
        addBanner({ id: `tts-${s.replyLang}`, kind: "langFallback", vars: { from, to } });
        text = renderPart({ k: "speechFallback", p: { from, to } }, v.textLang, ctxRef.current) + " " + text;
      }
      if (!st.speakReplies) {
        // Deaf / hard-of-hearing: no audio needed; a vibration marks each new message.
        if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(120);
        armInactivity();
        return;
      }
      setSpeaking(true);
      speak(text, v.bcp47, v.voice, st.rate, () => {
        setSpeaking(false);
        const now = stateRef.current;
        if (now.utterance !== s.utterance) return; // superseded
        armInactivity();
        const terminal = ["booked", "cancelled", "planning", "booking"].includes(now.phase) || now.paused;
        // Short gap so the mic doesn't catch the tail of Sahaz's own voice.
        if (st.handsFree && voiceOKRef.current && !terminal && !now.forceText) {
          setTimeout(() => {
            if (stateRef.current.utterance === s.utterance && !stateRef.current.paused) startListeningRef.current();
          }, 400);
        }
      });
    },
    [addBanner, armInactivity],
  );

  // Speak every new Sahaz message (and re-speak after a language switch).
  useEffect(() => {
    if (!started) return;
    // During the 1-second provider check, stay quiet: the full plan is spoken a moment later,
    // and starting a sentence now would only get cut off (it is still shown on screen).
    if (state.phase === "planning") {
      cancelSpeech();
      return;
    }
    // Speech synthesis is the external system being synchronised here.
     
    speakState(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.utterance, started]);


  // Simulated providers: 1-second latency on every call.
  useEffect(() => {
    let cancelled = false;
    if (state.phase === "planning") simulate(null).then(() => !cancelled && dispatch({ type: "planReady" }));
    if (state.phase === "booking") simulate(null).then(() => !cancelled && dispatch({ type: "booked", ids: newBookingIds() }));
    return () => {
      cancelled = true;
    };
  }, [state.phase, state.utterance]);

  // Booked trips are saved to "My trips"; cancelling after booking cancels the saved trip too.
  const tripId = useRef<string | null>(null);
  useEffect(() => {
    if (state.phase === "booked" && state.plan && state.bookings) {
      const id = state.bookings[0].id;
      if (tripId.current !== id) {
        tripId.current = id;
        app.addTrip({ id, at: Date.now(), plan: state.plan, bookings: state.bookings, status: "active" });
      }
    }
    if (state.phase === "cancelled" && tripId.current) {
      app.cancelTrip(tripId.current);
      tripId.current = null;
    }
  }, [state.phase, state.plan, state.bookings]);

  /* ------------------------------ inputs ---------------------------------- */

  const submit = useCallback(
    async (text: string, source: Source, quiet = false) => {
      userActed();
      cancelSpeech();
      setSpeaking(false);
      if (source !== "voice") recRef.current?.abort();
      if (source !== "voice" && !quiet) setTranscript(text);
      setUnderstanding(true);
      dispatch({ type: "tick", now: Date.now() });
      try {
        const s = stateRef.current;
        const { event, entry } = await interpret(text, source, { asking: s.asking });
        addLog(entry);
        if (event.type === "switchLanguage") {
          setSettings({ lang: event.lang });
        } else {
          if (stateRef.current.paused && event.type !== "command") dispatch({ type: "resume" });
          dispatch(event);
        }
      } finally {
        setUnderstanding(false);
      }
    },
    [addLog, setSettings, userActed],
  );
  useLayoutEffect(() => {
    submitRef.current = submit;
  });

  const choose = useCallback(
    (option: Option) => {
      userActed();
      cancelSpeech();
      recRef.current?.abort();
      addLog({ source: "board", text: renderPart(option.label, stateRef.current.replyLang, ctxRef.current), via: "tap", json: option.payload });
      dispatch({ type: "tick", now: Date.now() });
      dispatch({ type: "option", option });
    },
    [addLog, userActed],
  );

  const edit = useCallback(
    (field: Field) => {
      userActed();
      cancelSpeech();
      addLog({ source: "board", text: `Edit ${field}`, via: "tap", json: { edit: field } });
      dispatch({ type: "edit", field });
    },
    [addLog, userActed],
  );

  const command = useCallback(
    (c: "stop" | "cancel" | "help" | "confirm" | "change") => {
      userActed();
      cancelSpeech();
      recRef.current?.abort();
      setListening(false);
      addLog({ source: "board", text: c, via: "tap", json: { command: c } });
      dispatch({ type: "command", command: c, lang: null });
    },
    [addLog, userActed],
  );

  const resume = useCallback(() => {
    userActed();
    dispatch({ type: "resume" });
  }, [userActed]);

  const start = useCallback(() => {
    dispatch({ type: "tick", now: Date.now() });
    setStarted(true);
    loadVoices();
  }, []);

  useEffect(() => {
    if (autoStart) {
      dispatch({ type: "tick", now: Date.now() });
      loadVoices();
    }
  }, [autoStart]);

  const micTap = useCallback(() => {
    userActed();
    if (listening) {
      stopListening();
      return;
    }
    // Tapping the mic interrupts Sahaz mid-reply.
    cancelSpeech();
    setSpeaking(false);
    if (stateRef.current.paused) dispatch({ type: "resume" });
    startListening();
  }, [listening, startListening, stopListening, userActed]);

  const clearLog = useCallback(() => setLog([]), []);

  const reset = useCallback(() => {
    userActed();
    cancelSpeech();
    recRef.current?.abort();
    setTranscript("");
    dispatch({ type: "reset" });
  }, [userActed]);

  const status: "listening" | "understanding" | "speaking" | "paused" | "planning" | "booking" | "booked" | "idle" =
    state.paused ? "paused"
    : listening ? "listening"
    : understanding ? "understanding"
    : state.phase === "planning" ? "planning"
    : state.phase === "booking" ? "booking"
    : speaking ? "speaking"
    : state.phase === "booked" ? "booked"
    : "idle";

  const replyText = render(state.parts, state.replyLang, ctx);
  // The noise fallback banner is derived from state (2 failed attempts open text/board).
  const visibleBanners: Banner[] = state.forceText && !dismissed.has("noisy") ? [...banners, { id: "noisy", kind: "noisy" }] : banners;

  return {
    state, settings, setSettings, started, start, status, listening, transcript, log, clearLog, banners: visibleBanners, dismissBanner,
    voiceOK, submit, choose, edit, command, resume, micTap, replyText, ctx, reset,
    replyLang: state.replyLang as ReplyLang,
  };
}
