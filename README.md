# Sahaz — Voice-First Accessibility Companion (MERN Stack)

Sahaz is a full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** accessibility companion designed to help people with mobility, vision, hearing, speech, cognitive, or dexterity disabilities—and their caregivers—independently book accessible transport, hospital wheelchair assistance, and daily essentials in **8 Indian languages** (English, Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati, and Kannada).

> **Note:** All bookings, delivery orders, and emergency contacts in this prototype use simulated demo providers and invalid `+91 00000 …` phone numbers so no real bookings or calls are triggered.

---

## Problem Statement & Core Workflows

Navigating hospital visits, accessible transport, and daily errands is fragmented and often inaccessible for persons with disabilities. Sahaz solves this with one unified, adaptive interface:

1. **Adaptive Onboarding (`/welcome`)**: Captures language preference, disability needs (e.g., mobility, vision, hearing, speech, cognitive, dexterity, caregiver), and caregiver contact—automatically configuring high-contrast mode, font scaling, speech rate, hands-free listening, or symbol-board-first mode.
2. **Voice, Text & Symbol-Board Assistant (`/assistant`)**: One spoken, typed, or symbol-board request coordinates three user-approved demo bookings (ramp-equipped cab, step-free pickup point, and hospital wheelchair assistance) with strict accessibility guardrails (never offering inaccessible sedans or stairs/Gate 3 to wheelchair users).
3. **Trips & Caregiver Sharing (`/trips`)**: View active and cancelled trips persisted in MongoDB, cancel bookings, or share trip summaries with a caregiver.
4. **Accessibility Barrier Reporting (`/report`)**: Log physical barriers (stairs, broken lifts, inaccessible toilets, parking, signage) with optional photo attachments stored in MongoDB.
5. **Medicine & Grocery Demo Delivery (`/delivery/medicine`, `/delivery/groceries`)**: Place and manage accessible doorstep delivery orders.
6. **Profile, Medical ID & Accessibility Controls (`/profile`, `/help`, `/accessibility`, `/privacy`)**: Manage Medical ID (blood group, conditions, medicines, allergies) for emergency responders, adjust display/speech preferences, or reset all stored data.

---

## Technologies Used

- **MongoDB & Mongoose**: Persistent storage for user profiles, accessibility settings, Medical IDs, trips, barrier reports, and delivery orders.
- **Express.js & Node.js**: RESTful API server (`server/`) with Zod request validation, CORS, centralized error handling, and optional OpenAI structured extraction (`/api/extract`).
- **React.js 19 & Vite**: Single-page frontend (`client/`) with `react-router-dom` v7, Tailwind CSS v4, Lucide icons, Web Speech API (recognition + synthesis), and multi-script Google Fonts (`Noto Sans` + Indic scripts + `Atkinson Hyperlegible Next`).
- **TypeScript & Vitest + Supertest**: End-to-end type safety and automated unit + API integration tests.

---

## Application Architecture

```
sahaz-app/
├── package.json                  # Root workspace scripts (dev, build, start, test)
├── .env.example                  # Environment variable template
├── client/                       # React.js + Vite + Tailwind CSS v4 frontend
│   ├── index.html                # Multi-script typography & metadata
│   ├── vite.config.ts            # Dev server (port 5173) + /api proxy to Express
│   └── src/
│       ├── App.tsx               # React Router routes
│       ├── components/           # Adaptive UI views, shells, symbol board, sheets
│       ├── lib/                  # State machine, rules, i18n (8 langs), keyword parser, API store
│       └── tests/core.test.ts    # 85 domain, parser, rule & state-machine tests
└── server/                       # Node.js + Express.js + MongoDB backend
    └── src/
        ├── index.ts              # Server bootstrap & MongoDB connection
        ├── app.ts                # Express middleware, routes & production static serving
        ├── config/db.ts          # Mongoose connection helper
        ├── models/               # UserProfile, Trip, BarrierReport, DeliveryOrder
        ├── routes/               # /api/health, /api/profile, /api/trips, /api/reports, /api/orders, /api/extract
        ├── validation/schemas.ts # Zod schemas for request validation
        └── middleware/           # 404 & centralized error handler
```

### REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check API and MongoDB connection status |
| `GET` | `/api/profile/:clientId` | Fetch or initialize user profile, settings, and Medical ID |
| `PUT` | `/api/profile/:clientId` | Update onboarding status, profile, medical ID, or settings |
| `DELETE` | `/api/profile/:clientId` | Delete user profile and all associated trips, reports, and orders |
| `GET` | `/api/trips?clientId=...` | List trips for a user |
| `POST` | `/api/trips` | Create a new trip booking |
| `PATCH` | `/api/trips/:id` | Update trip status (`active` / `cancelled`) |
| `DELETE` | `/api/trips/:id` | Delete a trip |
| `GET` | `/api/reports?clientId=...` | List accessibility barrier reports |
| `POST` | `/api/reports` | Submit a new barrier report |
| `DELETE` | `/api/reports/:id` | Delete a barrier report |
| `GET` | `/api/orders?clientId=...` | List medicine/grocery delivery orders |
| `POST` | `/api/orders` | Create a new delivery order |
| `PATCH` | `/api/orders/:id` | Cancel or update an order |
| `POST` | `/api/extract` | Server-side LLM extraction (falls back to client keyword parser if `OPENAI_API_KEY` is unset) |

---

## Setup & Installation

### Prerequisites
- **Node.js** >= 18
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/sahaz`) or a MongoDB Atlas URI

### Installation

```bash
git clone https://github.com/shreyaaassss/sahaz-app.git
cd sahaz-app
npm run install:all
cp .env.example .env.local
```

Edit `.env.local` if you want to customize `MONGO_URI`, `PORT` (defaults to `5001`), or add an optional `OPENAI_API_KEY`.

---

## Running & Testing the Application

### Development (React + Express concurrently)
```bash
npm run dev
```
- **React Frontend**: `http://localhost:5173`
- **Express API**: `http://localhost:5001` (proxied via `/api` from Vite)

### Production Build & Start
```bash
npm run build
npm start
```
In production (`NODE_ENV=production`), Express serves both the `/api/*` endpoints and the built React bundle from `client/dist`.

### Run Automated Tests
```bash
npm test
```
- **Client (`client/src/tests/core.test.ts`)**: 85 tests covering accessibility business rules, 8-language command words, keyword parser, state machine, and acceptance flows.
- **Server (`server/tests/api.test.ts`)**: 7 integration tests verifying MongoDB persistence, Zod validation, CRUD operations, 404 error handling, and `/api/extract` fallback behavior.

---

## Screenshots

| Landing Page | Adaptive Accessibility Modes |
| :---: | :---: |
| ![Landing Page](docs/screenshots/landing.jpg) | ![Accessibility Modes](docs/screenshots/accessibility-modes.jpg) |

| Onboarding (8 Indian Languages) | Onboarding (Needs Selection) |
| :---: | :---: |
| ![Onboarding Language](docs/screenshots/onboarding-language.jpg) | ![Onboarding Needs](docs/screenshots/onboarding-needs.jpg) |

| Home Dashboard (High-Contrast Mode) |
| :---: |
| ![Home Dashboard](docs/screenshots/home-dashboard.jpg) |

---

## Known Limitations

- **Simulated Providers**: All cab, hospital assistance, and delivery bookings are demo simulations; no external third-party booking APIs are called.
- **Browser Voice Support**: Voice recognition relies on the browser Web Speech API (best supported in Chrome on desktop and Android; other browsers gracefully fall back to text and symbol board).
- **LLM Extraction**: Requires `OPENAI_API_KEY` in `.env.local`; without it, `/api/extract` returns `503` and the frontend automatically falls back to the built-in multilingual keyword parser.

---

## AI Development Experience (Code0 VS Code Extension)

During development, the **Code0 (`frigga.code0`)** VS Code extension was used across the following activities:

1. **MERN Codebase Indexing & Architecture Mapping**
   - **How Code0 helped:** Indexed the monorepo (`client/` and `server/`) locally to trace how React views (`client/src/components/`), `store.ts` state synchronization, and Express routes (`server/src/routes/`) connect.
   - **Independently verified:** Inspected `server/src/app.ts` and `client/vite.config.ts` to confirm `/api` proxy routing in development and static bundle serving in production.
   - **Outcome:** Clear separation between the React frontend and Express/MongoDB backend with consistent REST endpoints.

2. **Backend Validation & Error-Handling Review (`trips.ts` & `errorHandler.ts`)**
   - **How Code0 helped:** Reviewed `server/src/routes/trips.ts` and `server/src/middleware/errorHandler.ts` to verify HTTP status codes for invalid payloads (`400` via Zod), missing trip IDs (`404` via `HttpError`), and duplicate trip ID handling.
   - **Independently verified:** Checked Zod schemas in `server/src/validation/schemas.ts` and ran `npm --prefix server run test` to confirm all 6 Express + MongoDB integration tests pass.
   - **Outcome:** Confirmed predictable JSON error responses across all API routes.

3. **Edge-Case API Test Generation (`server/tests/api.test.ts`)**
   - **How Code0 helped:** Generated a Vitest + Supertest edge-case test checking that `PATCH /api/trips/nonexistent-id` returns `404` (`trip_not_found`).
   - **Independently verified:** Integrated the test into `server/tests/api.test.ts` and ran `npm test` across both `client/` (85 tests) and `server/` (7 tests) to confirm all suites pass against MongoDB.
   - **Outcome:** Strengthened API error-handling coverage and verified `tsc` build succeeds cleanly.

![CodeZero VS Code Extension in Action](docs/screenshots/code0-usage.jpg)
