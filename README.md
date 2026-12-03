# DukaanVoice — Voice-first shop assistant for kirana stores

Built with [Kiro](https://kiro.dev) for **Kiroween 2026** (Frankenstein category).

DukaanVoice is a voice-first business assistant for India's small kirana shop owners.
The owner just speaks — in Telugu, Hindi or English, mixed naturally — and the shop
runs itself: stock checks, sales and credit logging, supplier orders, and a dashboard
for sales, stock, credit and dues.

> **Demo data is fictional.** The shop, stock, customers and amounts are made-up
> demo data for the prototype. No real business data, no real money.

## Why Frankenstein

Seemingly incompatible technologies stitched into one unexpectedly powerful app:
real-time voice AI + a shop inventory/ledger backend + multilingual code-switched
understanding + a dashboard — for a shop owner who has never typed in English.

## Features

- **Voice commands** — Web Speech API (te-IN / hi-IN / en-IN) with a typed fallback.
  Speak naturally: *"Biyyam entha undi?"*, *"Ramesh ki Rs. 500 udhar raayi"*,
  *"Evaru entha bokki?"*, *"Order low stock items"*.
- **Spoken confirmations** — every action is read back with speechSynthesis before
  and after it happens.
- **Stock checks** — quantity, unit, and a low-stock warning below the reorder level.
- **Sales & credit ledger** — voice-logged sales update stock; credit is recorded
  per customer; dues listed with totals; settle with one tap.
- **Supplier orders** — low stock becomes a draft order (supplier, items, quantities);
  confirm to record it.
- **Dashboard** — today's sales, low stock, outstanding credit, pending orders.
- **Language toggle** — Telugu / Hindi / English UI labels.
- **AI understanding** — Gemini 2.5 Flash extracts intent from free-form multilingual
  speech when `GEMINI_API_KEY` is set; a deterministic on-device parser covers the
  demo commands when it is not, so the demo always works.

## Stack

- Frontend: React + Vite + TypeScript
- Backend: Node.js + Express + TypeScript
- Data: SQLite (`server/data/shop.db`, seeded on first boot)
- AI: Gemini 2.5 Flash (optional) + deterministic fallback parser
- Built from: Kiro specs in [`.kiro/specs/dukaanvoice`](.kiro/specs/dukaanvoice)

## Try the no-key demo

New here? Follow the [first-tester guide](docs/first-tester-guide.md) for a local demo with fictional data, sample prompts in three languages, and a simple way to share feedback.

## Run locally

```bash
# backend (serves the API on :3001)
cd server && npm install && npm run build && npm start

# frontend dev server (proxies /api to :3001)
cd client && npm install && npm run dev

# production: build the client, then the server serves it on one port
cd client && npm run build
cd ../server && npm run build && npm start
```

Set `GEMINI_API_KEY` in the environment to enable Gemini intent extraction;
without it the deterministic parser handles the demo commands.

## Project layout

```
.kiro/specs/dukaanvoice/   Kiro spec: requirements, design, tasks
client/                    React + Vite + TypeScript dashboard
server/                    Node + Express + TypeScript API + SQLite
  src/db.ts                SQLite schema + fictional kirana seed data
  src/parser.ts            Deterministic multilingual intent parser
  src/gemini.ts            Gemini 2.5 Flash intent extraction (optional)
  src/index.ts             Express app + REST API
```

## API

| Method | Endpoint | Purpose |
| ------ | -------- | ------- |
| GET | `/api/health` | Health + Gemini status |
| GET | `/api/inventory` | Stock levels |
| GET | `/api/dashboard` | Sales, low stock, credit, orders |
| GET | `/api/ledger` | Sales + credit + dues |
| POST | `/api/command` | `{transcript}` → intent, action, spoken reply |
| GET/POST | `/api/orders` | List / draft order from low stock |
| POST | `/api/orders/:id/confirm` | Confirm a draft order |
| POST | `/api/credit/:id/settle` | Mark a credit entry settled |

## License

MIT — see [LICENSE](LICENSE).
