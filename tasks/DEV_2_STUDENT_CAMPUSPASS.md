# Developer 2 — Student Experience and CampusPass

**Branch:** `feat/student-campuspass` (after reviewed foundation)

## Responsibilities
- CampusPass student membership and eligibility display.
- Student offer discovery and category filters.
- Offer detail and transparent discount/cashback breakdown.
- Purchase checkout UI and status refresh.
- Student reward history and payout request form.
- Retain SatsMeal student meal discovery, claim, QR and voucher history.

## Owned areas
`src/app/perks/`, `src/components/student/`, `src/features/campus-pass/`, student offer/purchase/reward UI. Existing `/student` SatsMeal routes must remain working until an approved route migration.

## Acceptance
- Unverified student cannot access student-only offers/purchases.
- Student sees only eligible campus offers.
- All price/reward values are server-provided and clearly labelled.
- Checkout handles pending, paid, expired, failed and unknown states.
- Student reward history distinguishes earned, reserved, paid and unknown.
- Payout form validates input and never exposes provider credentials.
- SatsMeal student claim and QR behavior remains unchanged.

## Coding-agent prompt
Read `AGENTS.md`, product spec, API contracts, UI/UX, security and SatsMeal preservation docs. Inspect existing routes before changing them. Implement CampusPass, offer discovery, checkout presentation and rewards history. Do not calculate authoritative price or cashback in the browser. Keep student identity private. Preserve the SatsMeal student journey. Add tests for verification states, empty offers, expired offers, payment pending and payout errors. Report exact test results; do not commit/push without approval.
