# DukaanVoice first-tester guide

DukaanVoice is a prototype for kirana shops. You can try it locally with fictional inventory and customer names, without a Gemini key or account. Start with typed commands so microphone support does not block the test.

## Start the demo

Use **Node.js 24** (which includes `node:sqlite`), npm, and Git. Run these commands in a fresh clone so the database starts with sample data:

```sh
git clone https://github.com/KmSasikumar/dukaanvoice.git
cd dukaanvoice
npm --prefix client ci
npm --prefix server ci
npm --prefix client run build
npm --prefix server run build
npm --prefix server start
```

Leave `GEMINI_API_KEY` unset. Open [http://localhost:3001](http://localhost:3001). If the dashboard does not load, check [http://localhost:3001/api/health](http://localhost:3001/api/health) for `ok: true` and `gemini: false`; report the first failing step. Run on a trusted local machine only. The prototype has state-changing demo endpoints and is not ready to expose publicly. Do not enter actual customer names, sales, balances, or inventory.

## Five-minute test

1. Type **How much rice is left?** Check whether the reply includes a quantity and unit.
2. Try the same thing in Telugu (**Biyyam entha undi?**) or Hindi (**Chawal kitna hai?**). Did the response make sense?
3. Type **Ramesh Rs. 500 udhar**. Check whether the fictional credit appears in the ledger. Then type **Who owes how much?**
4. Optionally try the microphone in a browser that supports speech recognition. If it fails, tell us what the browser transcribed and whether typing the same phrase works. Your browser may use a speech service when the microphone is enabled.

### If you're testing with a shopkeeper

Run the demo on your laptop. Let them pick a language and try one stock question and one fictional ledger entry without coaching. Ask: “What would you use again during a normal day?” and “What would stop you trusting this with a real transaction?” Record the answer without names, shop details, or real ledger entries.

## Share feedback

Reply to the person who invited you or [open a GitHub issue](https://github.com/KmSasikumar/dukaanvoice/issues/new) if you're comfortable sharing the result publicly. Include:

- OS, Node version, browser, and language
- Exact sample phrase (typed or spoken)
- Expected result and actual result
- One thing you'd change or would use again

Report real trials separately from intended usage. A setup attempt, a completed demo, and repeat use are different outcomes. Please don't share keys, logs with customer information, or screenshots with personal details.
