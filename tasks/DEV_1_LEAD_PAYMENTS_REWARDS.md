# Developer 1 — Technical Lead, Payments and Rewards

**Branch:** `feat/payments-rewards` (after reviewed foundation)

## Responsibilities
- Safe rebrand and shared project foundation.
- Shared auth/role guard, database migrations and generated types.
- Merchant payment adapter and settlement verification.
- Purchase intent, idempotency and campaign budget reservation.
- Cashback calculation and reward ledger.
- Dedicated reward payout adapter and unknown/reconciliation state.
- Preserve original SatsMeal sponsor/payment workflow.

## Owned areas
`src/lib/payments/`, `src/features/purchases/`, `src/features/rewards/`, shared migrations, shared types/auth, payment/reward API routes and CI. Coordinate shared files before editing.

## Acceptance
- Server calculates price and cashback.
- Purchase creation is idempotent.
- Budget reservation is atomic.
- Incoming payment verified against wallet, hash, direction, amount and settled state.
- Cashback created once only after payment and fulfilment requirements.
- Payout uses separate sandbox wallet and accurate status.
- Ambiguous payout never blindly retries.
- Existing SatsMeal sponsorship flow remains functional.

## Coding-agent prompt
Read `AGENTS.md` and all relevant docs. Inspect the actual repository and installed SDK before coding. Implement only shared foundation and payment/reward tasks. Do not invent iPayBTC APIs or Alby SDK method signatures. Use separate sandbox merchant-receiving and reward-payout wallet connections. Keep secrets server-only. Add atomic SQL transactions and idempotency. Verify incoming settlement independently. Reserve budgets and rewards safely. Reconcile unknown states without duplicate payments. Preserve SatsMeal. Run actual tests and report exact results. Do not commit, push or merge without approval.
