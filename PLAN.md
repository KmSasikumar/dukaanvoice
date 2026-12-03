# Kiroween 2026 — DukaanVoice build plan

## The idea (his own, from the DukaanVoice deck)

A voice-first business assistant for India's small shop owners, grounded in his dad's shop
(Sri Sasikumar Trader, Railway Kodur). The owner just speaks — in Telugu, Hindi or
English, mixed naturally — and the shop runs itself: stock checks, credit logging,
supplier orders, a dashboard for sales / stock / credit / dues.

## Why Frankenstein

The category asks for a chimera — seemingly incompatible technologies stitched into one
unexpectedly powerful app. DukaanVoice is exactly that: real-time voice AI + a shop
inventory/ledger backend + multilingual code-switched understanding + WhatsApp payment
reminders, in one app for a shop owner who has never typed in English.

## Deadline

**Friday 4 Dec 2026, 2:00 PM PT = Saturday 5 Dec 2026, 3:30 AM IST.** No extensions.
Decision needed tonight (2 Dec) so the build has all of 3 Dec + the night of 4/5 Dec.

## Submission requirements (verified from the official rules)

- Public, open-source GitHub repo (KmSasikumar) with `/.kiro` at the root, not gitignored.
- Working application URL (deploy on Render or Antideploy).
- Text description of features and functionality.
- Public YouTube demo video, under 3 minutes, showing the project working.
- A short write-up of how Kiro was used.
- Only new projects built during the submission period (30 Oct – 4 Dec 2026).
  DukaanVoice is an idea deck for Build with Gemini, not code — a fresh Kiro-built
  implementation is clean and eligible.
- Judged on five criteria, 20% each: Potential Impact, Technological Implementation
  (including how thoroughly Kiro is used), Design, Innovation/Idea, Presentation.
- Prizes: $100,000+ pool; 1st $30,000; Best Frankenstein $5,000. India is eligible.
  Solo entry, age of majority — both fine.

## Credits

- 4,000-credit code: requested 1 Dec 23:53 IST (in time), expected within 3 business
  days; watch is on laurel@devpost.com; redeem by 4 Dec, expire 31 Dec. **Not arrived yet.**
- Fallback: his Kiro Free plan is live (50 credits/month, 0 used, resets 1 Jan).
  The build proceeds on Kiro Free if the code hasn't landed; if it lands, use it.

## Stack (his own, from the deck)

- Frontend: React dashboard (Vite + TypeScript) — sales, stock, credit, dues at a glance.
- Backend: Node.js + Express REST APIs — inventory, ledger, orders.
- Data: SQLite for the prototype (seeded with realistic kirana demo stock).
- AI: Gemini 2.5 Flash for understanding + actions (his preferred provider); voice
  input via the browser Web Speech API with a typed fallback.
- Build tool: Kiro (specs, steering, agents) — the `/.kiro` directory is the proof.

## Prototype scope (what the demo shows)

1. Voice stock check — "Rice 20 kg aipoyindi?" → stock level spoken back.
2. Credit logging — "Ramesh ki Rs. 500 udhar raayi." → ledger updated, spoken confirmation.
3. Supplier order — low stock triggers a supplier order draft.
4. Dashboard — sales, stock, credit, dues, all from the same data.
5. Multilingual — Telugu / Hindi / English, code-switched, with a language toggle.

## Timeline (if he says yes tonight)

- 3 Dec daytime: build the app from the Kiro spec (in `.kiro/specs/dukaanvoice/`).
- 3 Dec evening: deploy to a working URL, test the voice flows end to end.
- 4 Dec: record the <3 min demo (screen capture + narration — no camera needed from
  him), write the description + Kiro write-up, push the public repo.
- 5 Dec before 3:30 AM IST: submit on Devpost (his account — the submission itself is
  his tap; everything else is prepared).

## What he has to do

- One tap: yes or no.
- Nothing else until the submission step, when he confirms the Devpost submit.
  No camera, no voice recording from him — the demo is a screen capture.
