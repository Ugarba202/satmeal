# 11 — Roadmap and Acceptance Criteria

## Phase 0 — Rebrand safely
- Inspect actual local repo and GitHub remote.
- Rename GitHub repo and local folder without deleting history.
- Update package metadata, README and app metadata.
- Preserve SatsMeal tables, routes and docs.
- Add SatsPerks docs and shared agent instructions.
- Run existing checks.

## Phase 1 — Shared foundation
- Confirm role model and API contracts.
- Additive database migrations.
- RLS and server-side auth guards.
- Shared UI tokens and layouts.
- Offer, purchase, payment and reward types.
- Test environment and CI.

Exit: all three developers can clone, install and run the same project; migration applies to isolated DB; no secrets committed.

## Phase 2 — Core SatsPerks vertical slice
- One campus and one merchant.
- Two/three approved offers.
- CampusPass demo approval.
- Create purchase intent and reserve cashback budget.
- Generate merchant invoice and verify sandbox settlement.
- Merchant confirms fulfilment through one-time QR.
- Create one cashback ledger entry.
- Student requests payout to a test invoice.
- Show accurate payout status.

Exit: one complete purchase and cashback path passes all critical tests.

## Phase 3 — Retained SatsMeal path
- Confirm original sponsor checkout.
- Confirm exact voucher issuance after settlement.
- Student claims meal and receives private QR.
- Vendor redeems once.
- Sponsor sees aggregate impact.

Exit: no SatsMeal regression.

## Phase 4 — Polish and pitch
- Responsive UI and accessible states.
- Merchant dashboard and offer budget display.
- Clear demo labels and fallback recording.
- Rehearse pitch and questions.
- Record known integration limitations.

## P0 acceptance
- One approved student can see eligible offers.
- One purchase can be created idempotently.
- Server calculates all amounts.
- Merchant payment settlement is independently verified.
- Merchant redemption is single-use.
- Cashback budget cannot be overspent.
- Reward ledger records one eligible reward.
- Reward payout is accurately reported.
- SatsMeal capability remains preserved and tested.
- No private keys, NWC URIs or service-role keys reach the browser.
- No mock is represented as a real payment.

## P1 acceptance
- Multiple campuses and merchants.
- Merchant self-service offer management.
- Sponsored non-meal perks.
- Group deals and referrals.
- Hausa localization and additional accessibility polish.
- Better reporting and reconciliation.

## Go/no-go gates
- Do not start parallel feature coding until shared contracts and migrations are agreed.
- Do not demonstrate payout success unless provider confirms it.
- Do not claim native iPayBTC integration until official technical access is provided.
- Do not add extra features until the core purchase → settlement → redemption → reward flow works.
