# Requirements — DukaanVoice (Kiroween 2026, Frankenstein)

## Introduction

DukaanVoice is a voice-first business assistant for India's small kirana shop owners.
The owner speaks in Telugu, Hindi or English (often mixed) and the app acts: it checks
stock, logs sales and credit, drafts supplier orders, and shows a dashboard of sales,
stock, credit and dues. Built with Kiro during the Kiroween 2026 submission period
(30 Oct – 4 Dec 2026). Grounded in a real shop: Sri Sasikumar Trader, Railway Kodur.

## Requirements

### Requirement 1 — Voice command understanding

**User Story:** As a shop owner, I want to speak a command in Telugu, Hindi or English
(mixed naturally), so that I can run my shop without typing.

#### Acceptance Criteria

1. WHEN the owner speaks a command in Telugu, Hindi, English or a mix of them, THE
   system SHALL transcribe it and identify the intent (stock check, sale, credit log,
   supplier order, dues query).
2. WHEN the intent is identified, THE system SHALL confirm the understood action back
   to the owner in speech before acting, so nothing happens silently.
3. WHEN speech recognition is unavailable, THE system SHALL offer a typed command box
   that accepts the same commands.

### Requirement 2 — Stock check

**User Story:** As a shop owner, I want to ask about stock by voice, so that I know
what is running low before a customer asks.

#### Acceptance Criteria

1. WHEN the owner asks about an item's stock, THE system SHALL reply with the current
   quantity, unit and a low-stock warning if below the reorder level.
2. WHEN an item is not found, THE system SHALL say so and offer the closest matches.

### Requirement 3 — Sales and credit ledger

**User Story:** As a shop owner, I want sales and customer credit logged by voice, so
that nothing is forgotten at the end of the day.

#### Acceptance Criteria

1. WHEN the owner logs a sale by voice, THE system SHALL record the item, quantity,
   amount and time, and update stock.
2. WHEN the owner logs credit ("Ramesh ki Rs. 500 udhar"), THE system SHALL record
   the customer, amount and date in the ledger.
3. WHEN the owner asks who owes what, THE system SHALL list outstanding credit by
   customer with totals.

### Requirement 4 — Supplier orders

**User Story:** As a shop owner, I want low stock to become a supplier order, so that
I never discover a stock-out too late.

#### Acceptance Criteria

1. WHEN stock of an item falls below its reorder level, THE system SHALL flag it on
   the dashboard and offer a supplier order draft.
2. WHEN the owner confirms, THE system SHALL record the order with supplier, items
   and quantities.

### Requirement 5 — Dashboard

**User Story:** As a shop owner, I want one screen showing sales, stock, credit and
dues, so that I can see the whole shop at a glance.

#### Acceptance Criteria

1. THE dashboard SHALL show today's sales, low-stock items, outstanding credit and
   pending supplier orders.
2. THE dashboard SHALL update immediately after any voice-logged action.

### Requirement 6 — Deployment and submission

**User Story:** As the developer, I want the app deployed at a public URL with its
source in a public repo, so that it meets the Kiroween submission requirements.

#### Acceptance Criteria

1. THE repository SHALL be public, open-source licensed, with a `/.kiro` directory
   at the root that is not gitignored.
2. THE application SHALL be reachable at a public URL with no login required for the
   demo.
3. THE submission SHALL include a public demo video under 3 minutes and a write-up
   of how Kiro was used.
