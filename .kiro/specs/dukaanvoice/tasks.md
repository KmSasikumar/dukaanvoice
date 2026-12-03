# Tasks — DukaanVoice (Kiroween 2026, Frankenstein)

- [ ] 1. Scaffold the project
  - [ ] 1.1 Create the repo layout: `client/` (Vite + React + TS), `server/`
    (Node + Express + TypeScript), `server/data/shop.db` (SQLite, seeded).
  - [ ] 1.2 Seed kirana demo stock (rice, dal, oil, sugar, spices, soaps,
    biscuits) with prices, stock levels, reorder levels and suppliers.

- [ ] 2. Backend APIs
  - [ ] 2.1 `GET /api/inventory`, `GET /api/inventory/:id` — stock levels.
  - [ ] 2.2 `POST /api/command` — accept a transcript, call Gemini 2.5 Flash
    for intent + structured action, execute against SQLite, return the action
    and a spoken reply in the owner's language.
  - [ ] 2.3 `GET /api/ledger` — sales + credit, dues by customer.
  - [ ] 2.4 `POST /api/orders` — supplier order draft from low-stock items.

- [ ] 3. Frontend
  - [ ] 3.1 Dashboard: today's sales, low-stock list, outstanding credit,
    pending orders.
  - [ ] 3.2 Voice bar: Web Speech API (te-IN / hi-IN / en-IN), big mic button,
    transcript shown, typed fallback.
  - [ ] 3.3 Spoken confirmation after every action (speechSynthesis).
  - [ ] 3.4 Language toggle: Telugu / Hindi / English for UI labels.

- [ ] 4. Demo flows (must all work end to end)
  - [ ] 4.1 "Rice 20 kg aipoyindi?" → stock reply + low-stock warning.
  - [ ] 4.2 "Ramesh ki Rs. 500 udhar raayi." → credit logged, dashboard updates.
  - [ ] 4.3 Low stock → supplier order draft → confirm → order recorded.
  - [ ] 4.4 "Evaru entha bokki?" → dues by customer with totals.

- [ ] 5. Deploy + submit
  - [ ] 5.1 Deploy to a public URL (Render or Antideploy), no login for demo.
  - [ ] 5.2 Push the public GitHub repo (open-source license, `/.kiro` at root).
  - [ ] 5.3 Record the <3 min demo video (screen capture + narration).
  - [ ] 5.4 Write the description + the "how I used Kiro" write-up.
  - [ ] 5.5 Submit on Devpost before 5 Dec 2026, 3:30 AM IST.
