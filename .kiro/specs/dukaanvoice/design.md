# Design — DukaanVoice (Kiroween 2026, Frankenstein)

## Overview

A single-page web app. The owner talks to it; it talks back. A React dashboard shows
the same data the voice commands act on. A Node/Express backend owns the inventory
and ledger. Gemini 2.5 Flash turns free-form multilingual speech into structured
actions.

## Architecture

```
Browser (React + Vite + TypeScript)
  ├─ Voice input: Web Speech API (te/te-IN, hi-IN, en-IN) + typed fallback
  ├─ Speech output: speechSynthesis confirmation after every action
  └─ Dashboard: sales / stock / credit / dues
        │ REST
Node.js + Express
  ├─ /api/command   — send transcript, get intent + action + spoken reply
  ├─ /api/inventory — list, get, update stock
  ├─ /api/ledger    — sales + credit entries, dues by customer
  └─ /api/orders    — supplier order drafts
        │
SQLite (prototype) — items, stock levels, sales, credit, orders
        │
Gemini 2.5 Flash — intent extraction + multilingual understanding
  (function-calling style: the model returns a structured action, the backend
  executes it against the SQLite store, then confirms in speech)
```

## Key decisions

- **SQLite, not Postgres, for the prototype** — zero setup, the demo runs anywhere,
  and the data model (items, sales, credit, orders) is small.
- **Web Speech API for voice in, speechSynthesis for voice out** — no API key, no
  latency, works in Chrome; Gemini handles understanding, not transcription.
- **Seeded demo stock** — realistic kirana items (rice, dal, oil, sugar, spices,
  soaps, biscuits) with reorder levels, so every demo flow has data.
- **No login for the demo** — the working URL opens straight into the shop.
- **Kiro specs drive the build** — this `.kiro/specs/dukaanvoice/` directory is the
  spec Kiro builds from, and it ships in the repo as the submission requires.

## Data model (SQLite)

- `items(id, name, name_te, name_hi, unit, price, stock, reorder_level, supplier)`
- `sales(id, item_id, qty, amount, at)`
- `credit(id, customer, amount, at, settled)`
- `orders(id, supplier, items_json, status, at)`

## What is NOT in the prototype

- Real WhatsApp Business API reminders (the deck's roadmap item — the demo shows
  the reminder text that would be sent, without sending).
- Real payments. Everything is demo data; no money moves.
