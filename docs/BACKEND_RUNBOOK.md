# SatsPerks Backend Runbook — students, merchants, sponsors, and how sats work

## What runs today (hackathon demo backend)

There is now a real server backend in this repo (no Supabase project needed to demo):

| Layer | Where | What it does |
|---|---|---|
| Shared demo store | `src/lib/demo-store.ts` | Server-side workflow state + purchases + rewards + campaign budget (in-memory, single dev-server process) |
| Transition rules | `src/lib/workflow-machine.ts` | Server recomputes reward amounts, payout locks, meal eligibility. Client patches (incl. tampered `earnedRewardSats`) are validated, never trusted |
| API routes | `src/app/api/v1/**` | Offers, purchase intents, payment checks, redemption, rewards, payouts, demo state/reset (see contracts in `docs/04_API_CONTRACTS.md`) |
| Payment providers | `src/lib/payments/providers.ts` | Mock provider (default) or real Alby NWC sandbox wallets when env vars are set |
| Frontend sync | `src/data/mock/demo-workflow.tsx` | Browser optimistically applies, server validates and wins; polls every 2.5s so merchant/sponsor actions in another tab/window appear for the student. Falls back to local state if the API is unreachable |

**Reset everything:** orange **Reset demo** button (student home) or `curl -X POST localhost:3000/api/v1/demo/reset`.

### Per-actor behaviour in the demo
- **Student:** sees CampusPass + deals; starts a purchase; payment is simulated server-side (mock) or a real invoice when a merchant NWC wallet is configured; after merchant handover a reward appears in the ledger; claim pays the full entry once.
- **Merchant:** confirms handover with the one-time code. Server enforces: paid first, code single-use, replay rejected, reward written once, budget (500 sats demo campaign) checked server-side and never overspent.
- **Sponsor (SatsMeal):** `Simulate settlement` funds exactly the selected quantity server-side; student claim requires funded stock + daily limit; vendor redemption once; sponsor Impact shows aggregate counts only (no identities).
- **Admin:** local review demos (unchanged); production admin needs the Supabase auth/RLS path below.

### Known demo limitations (honest list)
- Demo actor is fixed server-side (`student-demo-01` / demo merchant). Real Supabase Auth sessions replace this — see below.
- Store is in-memory: restarting the dev server resets purchases/rewards (workflow also has a localStorage cache). Vercel serverless would need the Postgres store.
- API redemption code is returned to the purchase owner until redeemed (demo usability). Production: return token once, store hash only (already hashed in store).
- Mock invoices are labelled `mock-invoice:…` and cannot be paid. Mock payouts accept only `DEMO-INVOICE-<amount>-SATS`.

## How sats actually flow

**Money in (student → merchant):** `POST /api/v1/purchases {offerId}` + `Idempotency-Key` → server computes price/discount/cashback, checks funded budget, creates invoice via merchant provider → student pays (wallet app / iPayBTC future) → `POST .../check-payment` looks the invoice up with the merchant wallet and verifies direction + exact msats + hash server-side → purchase `paid`, one-time code issued → merchant redeems code → purchase `completed`, budget spent, one reward-ledger entry `earned`.

**Money out (platform → student):** `POST /api/v1/rewards/payouts {rewardLedgerId, lightningInvoice}` + `Idempotency-Key` → entry reserved → payout wallet pays the full entry amount → `paid` only on provider success. Timeout/ambiguity → `payout_unknown`, locked forever until reconciled (never auto-retry). Definitive failure releases the entry for a new attempt.

Amounts are integer sats server-side; NWC uses msats (`amountSats × 1000`, safe-integer checked).

## Turn on real (sandbox) sats with Alby — step by step

No code change needed; set server-only env vars in `.env.local` and restart `npm run dev`:

1. Create **three separate Alby sandbox/test wallets** (or Alby Hub instances): payer (you, for testing), **merchant receiver**, **reward payout**. Never reuse one connection for both directions; never mainnet funds for the hackathon.
2. For merchant + reward wallets, create an **NWC connection** and copy its `nostr+walletconnect://…` URL.
3. Set:
   - `MERCHANT_NWC_URL=<merchant wallet NWC URL>` (make_invoice + lookup_invoice only)
   - `REWARD_PAYOUT_NWC_URL=<reward wallet NWC URL>` (pay_invoice only)
   - Remove/leave empty the alias `ALBY_VENDOR_NWC_URL` unless it points at the same merchant wallet.
4. Restart the dev server. `GET /api/v1/demo/state` now reports `"paymentModes":{"merchant":"alby_nwc","payout":"alby_nwc"}` and the guide bar shows the backend connected.
5. Merchant invoices become real BOLT11 invoices (`amount` in msats via NIP-47 `make_invoice`); `check-payment` performs a real `lookup_invoice`. Note: the browser demo's "Simulate paid" button is mock-only — in Alby mode pay the invoice from the payer wallet, then check payment (API/curl or wire the checkout QR next).
6. For payouts, submit a real BOLT11 invoice whose amount **exactly equals** the reward (validated/decoded server-side, expiry checked). The reward wallet pays it via NIP-47 `pay_invoice`.

Also promote the transitive decoder before production: `npm i @getalby/lightning-tools` (currently resolved via `@getalby/sdk`).

## Turn on Supabase Postgres (production path)

1. Create a **separate dev/test Supabase project** (never production data for hackathon tests).
2. Apply the retained SatsMeal migrations first (core tables: `profiles`, `universities`, `vendors`, …).
3. Apply `supabase/migrations/20261218000000_satsperks_v1.sql` (offers, purchases, offer_payments, offer_redemptions, reward_ledger, reward_payouts; RLS enabled; client writes denied by policy absence).
4. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only).
5. Replace `src/lib/demo-store.ts` internals with Supabase queries / SQL transactions (budget reservation, fulfilment+reward issuance, payout reserve) keeping `src/lib/workflow-machine.ts` rules; replace the fixed demo actor with the verified Supabase session + role/membership checks (RLS **and** server authorization).
6. Test with the acceptance matrix in `docs/10_TESTING_AND_DEMO.md` (authz, atomic budget, settlement verification, replay, payout-unknown) against isolated test data.

## Curl smoke test (mock mode, whole sats loop)

```bash
B=http://127.0.0.1:3000/api/v1
curl -X POST $B/demo/reset
curl -X POST $B/purchases -H 'Content-Type: application/json' -H 'Idempotency-Key: demo-key-0001' -d '{"offerId":"offer-demo-01"}'
curl -X POST $B/purchases/<id>/simulate-paid        # mock only; in Alby mode pay the invoice instead
curl -X POST $B/purchases/<id>/check-payment
curl -X POST $B/offer-redemptions/redeem -H 'Content-Type: application/json' -d '{"code":"SP-XXXXXX"}'
curl $B/rewards/me
curl -X POST $B/rewards/payouts -H 'Content-Type: application/json' -H 'Idempotency-Key: payout-key-001' -d '{"rewardLedgerId":"<id>","lightningInvoice":"DEMO-INVOICE-9-SATS"}'
```
