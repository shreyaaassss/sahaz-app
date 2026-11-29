# Sahaz — voice-first accessibility companion (prototype)

One spoken, typed or symbol-board request → three user-approved **demo** bookings
(ramp cab, step-free pickup point, hospital wheelchair assistance). Nothing real is booked.

## Run

```bash
npm install
cp .env.example .env.local   # add OPENAI_API_KEY (optional)
npm run dev                  # http://localhost:3000
npm test                     # business rules, parser, 3 acceptance runs, checklist
```

Use **Chrome** (desktop or Android) for voice. Other browsers fall back to text and the board.

## App structure

| Route | Screen |
| --- | --- |
| `/` | Public website: what Sahaz is, who it's for, how it works |
| `/welcome` | First run: language → disability needs → name and caregiver |
| `/home` | Dashboard: talk to Sahaz, services, upcoming trip, barrier reports, Medical ID |
| `/report` | Report an accessibility barrier (place, type, photo) |
| `/delivery/medicine`, `/delivery/groceries` | Demo medicine and grocery orders |
| `/help`, `/accessibility`, `/privacy` | Help and FAQ with keyboard shortcuts, accessibility statement, privacy |
| `/assistant` | The Sahaz bot (voice, text, symbol board) |
| `/trips` | Booked demo trips: share with caregiver, cancel |
| `/profile` | Needs, language, text size, speech, contrast, caregiver, demo tools, reset |

Each need changes how the app behaves (`settingsFor` in `lib/store.ts`):
wheelchair → ramp-only, never asked again · blind/low vision → read aloud, hands-free, large high-contrast text ·
Deaf/hard of hearing → no audio needed, vibration on new messages · speech difficulty → board first ·
memory/learning → simple mode, slower speech · hand/arm → voice first, larger buttons · caregiver → booking for someone else.
The profile is stored on this device only (localStorage) and can be erased from Profile.

Every app page has an **Emergency** button (call caregiver, call 112, share location, Medical ID) and an
**Accessibility** button (language, text size, high contrast, easy-to-read font, reduce motion, underline links).

Live: https://sahaz-app.vercel.app

**Every service is a demo.** Real providers are not connected: each booking says so and shows demo
contacts (driver, vehicle, station desk, hospital attendant, store delivery partner). All demo phone
numbers use the invalid `+91 00000 …` range so they can never reach a real person.

## How it works

```
voice / text / board
   → command words (local, 8 languages)      lib/commands.ts
   → unclear-transcript check                lib/unclear.ts
   → LLM extraction (server, temp 0, strict) app/api/extract/route.ts
       └─ fallback: keyword parser           lib/keywordParser.ts
   → one JSON object → state machine         lib/machine.ts
   → accessibility filter on mock data       lib/rules.ts, lib/mockData.ts
```

The LLM only fills fields. Every option comes from the mock data, and QuickGo Sedan / Gate 3
are filtered out in code for wheelchair users.

## Demo script (PRD §12)

1. **English:** "I need to visit a hospital tomorrow. Find an accessible cab, a pickup point, and arrange
   wheelchair assistance at the hospital." → Ruby Hall → 9:30 → Gate 1 → Confirm (5 turns).
2. **Hinglish:** "kal hospital jaana hai, ramp wali cab chahiye" → Jehangir → das baje → gate 1 → haan → haan.
3. **Board only:** Board → Cab, Hospital, Tomorrow, Wheelchair → Send → tap the options → Confirm.
4. **Edge cases:** "Change time to 10" on the plan. Settings → "Demo: no ramp cabs available".
   "switch to Marathi" mid-flow. Stop / Cancel / Help. Open 🧾 to show what Sahaz heard (JSON per turn).
