# Developer 3 — Merchant Offers, QR Redemption and SatsMeal Vendor

**Branch:** `feat/merchant-offers` (after reviewed foundation)

## Responsibilities
- Merchant dashboard and own-offer management.
- Offer creation/edit/submit workflow.
- Campaign budget display and remaining budget.
- Purchase QR verification and fulfilment confirmation.
- Merchant redemption history.
- Preserve SatsMeal vendor dashboard, meal QR verification and one-time redemption.

## Owned areas
`src/app/merchant/`, `src/components/merchant/`, `src/features/offers/`, merchant API routes and redemption UI. Existing `/vendor` SatsMeal routes remain intact until reviewed.

## Acceptance
- Merchant can access only its own offers and purchases.
- Offer cannot be activated without required approval.
- Budget never appears negative.
- Verify is read-only.
- Redeem rechecks purchase, payment, vendor and token in a transaction.
- Double scan and concurrent redemption produce one success.
- Merchant cannot see unnecessary student identity.
- SatsMeal vendor redemption still works and replay is rejected.

## Coding-agent prompt
Read `AGENTS.md`, product spec, database design, API contracts, security and SatsMeal preservation docs. Inspect existing vendor implementation first. Build merchant dashboard and offer management, QR verification and fulfilment. Do not treat QR scan as payment confirmation. Server must verify purchase is paid and belongs to this merchant before redemption. Use one-time hashed tokens and idempotent database transactions. Preserve existing SatsMeal vendor routes and redemption. Add tests for wrong merchant, expired code, replay and concurrent redemption. Report actual results; do not commit/push without approval.
