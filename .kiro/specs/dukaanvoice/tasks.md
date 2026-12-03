# Tasks — DukaanVoice (Kiroween 2026, Frankenstein)

- [x] 1. Scaffold the project
  - [x] 1.1 Create the repo layout: `client/` (Vite + React + TS), `server/`
    (Node + Express + TypeScript), `server/data/shop.db` (SQLite, seeded).
  - [x] 1.2 Seed kirana demo stock (rice, dal, oil, sugar, spices, soaps,
    biscuits) with prices, stock levels, reorder levels and suppliers.

- [x] 2. Backend APIs
  - [x] 2.1 `GET /api/inventory`, `GET /api/inventory/:id` — stock levels.
  - [x] 2.2 `POST /api/command` — accept a transcript, call Gemini 2.5 Flash
    for intent + structured action, execute against SQLite, return the action
    and a spoken reply in the owner's language.
  - [x] 2.3 `GET /api/ledger` — sales + credit, dues by customer.
  - [x] 2.4 `POST /api/orders` — supplier order draft from low-stock items.

- [x] 3. Frontend
  - [x] 3.1 Dashboard: today's sales, low-stock list, outstanding credit,
    pending orders.
  - [x] 3.2 Voice bar: Web Speech API (te-IN / hi-IN / en-IN), big mic button,
    transcript shown, typed fallback.
  - [x] 3.3 Spoken confirmation after every action (speechSynthesis).
  - [x] 3.4 Language toggle: Telugu / Hindi / English for UI labels.

- [x] 4. Demo flows (must all work end to end)
  - [x] 4.1 "Rice 20 kg aipoyindi?" → stock reply + low-stock warning.
  - [x] 4.2 "Ramesh ki Rs. 500 udhar raayi." → credit logged, dashboard updates.
  - [x] 4.3 Low stock → supplier order draft → confirm → order recorded.
  - [x] 4.4 "Evaru entha bokki?" → dues by customer with totals.

- [ ] 5. Deploy + submit
  - [x] 5.1 Deploy to a public URL (Render or Antideploy), no login for demo.
  - [x] 5.2 Push the public GitHub repo (open-source license, `/.kiro` at root).
  - [x] 5.3 Record the <3 min demo video (screen capture + narration).
  - [x] 5.4 Write the description + the "how I used Kiro" write-up.
  - [ ] 5.5 Submit on Devpost before 5 Dec 2026, 3:30 AM IST.

## Build notes (3 Dec 2026)

- Built spec-driven from this directory: requirements → design → tasks,
  executed task by task. Kiro CLI 3.8.1 installed on the build VM; the
  device-flow login was started and awaits the account owner's one-tap
  approval in the browser (code in the build log) — the headless Kiro agent
  run did not happen before the build because the login was not confirmed.
  See `SUBMISSION.md` for the full, honest "how Kiro was used" write-up.
- Gemini 2.5 Flash intent extraction is live in `server/src/gemini.ts` and
  verified against the Gemini API; it runs only when `GEMINI_API_KEY` is set
  on the deployment. Without a key, the deterministic parser in
  `server/src/parser.ts` handles the demo commands, so the demo always works.
