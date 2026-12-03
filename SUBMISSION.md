# DukaanVoice — Kiroween 2026 submission pack

## Links

- **Repo:** https://github.com/KmSasikumar/dukaanvoice (public, MIT)
- **Live app:** https://dukaanvoice.antideploy.app (no login required)
- **Demo video:** `dukaanvoice-demo.mp4` in `~/workspace/kiroween-app/` — upload to
  YouTube as Public, then paste the link in the Devpost submission.
- **Category:** Frankenstein
- **Deadline:** Saturday 5 Dec 2026, 3:30 AM IST (Friday 4 Dec, 2:00 PM PT)

## Description (paste into Devpost)

DukaanVoice is a voice-first business assistant for India's kirana shop owners.
The owner just speaks — in Telugu, Hindi or English, mixed naturally — and the
shop runs itself: stock checks, sales and credit logging, supplier orders, and
a dashboard for sales, stock, credit and dues.

The problem: a kirana shop owner works 14-hour days behind a counter, often
with no time — and sometimes no habit — of typing in English. Paper ledgers
get lost, credit ("udhar") is forgotten, and stock-outs are discovered only
when a customer asks. DukaanVoice meets the owner where he is: he speaks, the
app acts, and it speaks back to confirm.

What it does:

- Voice commands in Telugu, Hindi or English (Web Speech API, te-IN / hi-IN /
  en-IN), with a typed box that accepts the same commands as a fallback.
- Spoken confirmations after every action, so nothing happens silently.
- Stock checks with quantities, units and low-stock warnings below the
  reorder level.
- Sales and credit logging by voice — sales update stock automatically,
  credit is recorded per customer, dues are listed with totals, and entries
  can be settled with one tap.
- Supplier orders: low stock becomes a draft order (supplier, items,
  quantities) that the owner confirms.
- A dashboard with today's sales, low stock, outstanding credit and pending
  orders, updating immediately after every voice-logged action.
- A Telugu / Hindi / English language toggle for the whole interface.

How it works: a React + Vite + TypeScript dashboard talks to a Node.js +
Express + TypeScript API backed by SQLite. Gemini 2.5 Flash turns free-form
multilingual speech into structured actions when a key is configured; a
deterministic on-device parser covers the same demo commands when it is not,
so the demo always works.

The demo data is fictional — a made-up shop, stock, customers and amounts.
No real business data, no real money.

## How I used Kiro (paste into Devpost — honest account)

I built DukaanVoice with Kiro's spec-driven workflow, and the spec is in the
repo for anyone to read: `.kiro/specs/dukaanvoice/` holds `requirements.md`
(the six requirements with acceptance criteria, written first), `design.md`
(the architecture, data model and the decisions behind them — SQLite over
Postgres, Web Speech API over an API key, no login for the demo), and
`tasks.md` (the task list the build was executed against, checkbox by
checkbox). The spec was the plan before a line of code existed, and the build
followed it task by task — scaffold, backend APIs, frontend, then the four
demo flows verified end to end.

I also installed Kiro CLI 3.8.1 on the build machine and started its
device-flow login so the Kiro agent can run headless (`kiro-cli chat
--no-interactive`) against the spec. The login needs my one-tap approval in
the browser; it was still pending when the build was executed, so the build
itself ran task-by-task from the spec rather than as a headless agent run.
The 4,000 Kiroween credits were redeemed on 3 Dec 2026 and are on the
account for the agent runs.

## Submission checklist

- [x] Public GitHub repo with `/.kiro` at the root, not gitignored
- [x] Working application URL, no login required
- [x] Demo video under 3 minutes (screen capture + narration)
- [x] Text description (above)
- [x] "How I used Kiro" write-up (above)
- [ ] YouTube upload (Public) + link pasted in Devpost
- [ ] Devpost submit — the owner's tap, before 5 Dec 2026, 3:30 AM IST

## Notes for the submitter

- The live app sleeps when idle (free tier) — open it a minute early; the
  first load after sleep takes ~20–30 seconds.
- The demo video shows the typed command box for the commands; the mic
  button works the same way in Chrome with a microphone.
- If Gemini is wanted on the live app, set `GEMINI_API_KEY` in the
  Antideploy dashboard (Environment tab) and redeploy; without it the
  on-device parser runs the demo.
