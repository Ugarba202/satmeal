# SatsMeal — Project Foundation

**Version:** 1.0 | **Date:** 17 December 2026 | **Status:** Team-approved concept; proposed implementation decisions.

## 1. Problem and opportunity

Some Nigerian university students struggle to afford meals. Alumni and organizations willing to support them need practical ways to fund specific assistance and see how it is used. Existing meal donation models demonstrate the concept is not entirely new. SatsMeal proposes an interoperable Lightning-funded meal entitlement system designed for campus vendors and private student access.

Do not claim national prevalence figures or user validation without evidence. Conduct a small, consent-based pilot interview with students, vendors and potential sponsors; record anonymized themes, not identities or hardship stories.

## 2. Mission, vision and positioning

Mission: enable simple, accountable meal sponsorship without requiring recipients to use a Bitcoin wallet. Vision: start at Nigerian universities and expand globally through campus communities. Tagline: Small sats. Real meals. Better futures.

SatsMeal is not a wallet, generic crowdfunding site, new token, or a claim of a trustless food delivery system. Lightning is the payment rail; PostgreSQL records entitlements and redemptions. Vendors still need to honor the meals they sell.

## 3. Actors and value

| Actor | Job to be done | Benefit |
|---|---|---|
| Sponsor/alumnus | Fund a known quantity of meals and see status | Clear purpose and aggregate impact |
| Eligible student | Find and privately claim a funded meal | No Bitcoin payment or public hardship story |
| Vendor/staff | Receive prepayment and redeem valid vouchers | New sales, simple reconciliation |
| Campus coordinator/admin | Approve eligibility and vendors; address disputes | Fair allocation and accountable operations |
| iPayBTC (proposed) | Offer meal sponsorship alongside existing wallet services | Potential usage, merchant onboarding and social impact |

## 4. Operating model (locked for MVP)

Direct vendor prepayment: a sponsor buys a package at a participating vendor. The invoice is created against that vendor's authorized receiving account. SatsMeal records the purchase but does not hold user balances or initiate payouts. Use one preconfigured sandbox vendor for the primary demo. An additional simulated vendor may be seeded for wrong-vendor tests. No production payout or escrow implementation.

Vendor receives payment upfront and agrees to supply the meals. Capacity must be allocated before checkout. Pending or uncertain invoices hold their reserved capacity until reconciled; late settlement must be honored or explicitly resolved. A claimed meal expiring goes back to available funded stock, not back to unfunded inventory. No automated refunds in MVP; unresolved exceptions go to admin review. The pilot requires written vendor agreements, refund/dispute policies, privacy review, appropriate compliance advice and capacity/price agreements before real money is accepted.

## 5. Scope gates

P0 release: one working sandbox sponsorship, eligible student, approved vendor, safe claim/redemption, replay rejection, aggregate impact, authentication and minimal pre-seeded/admin-approved roles. P1 if time: multiple universities/vendors, self-service package management, English/Hausa, QR/manual fallback polish, sponsor receipts/shareable impact, richer admin views. P2: real onboarding, fiat quotes, recurring support, reconciliation operations, dispute management, native iPayBTC API integration, additional languages.

No AI chatbot, NFT, token, on-chain student information, custody or offline redemption. A responsive web application is the agreed recommendation, not a native app.

## 6. Metrics and acceptance

- Paid meals = sum of entitlements issued by verified settled sponsorships, not invoice totals.
- Available, claimed and redeemed meals partition funded entitlements (subject to approved exceptional states).
- Redemption count reflects recorded vendor handover, not independently verified consumption.
- Report actual demo/test numbers separately from real pilot impact.
- Pilot target to validate, not promise: one vendor, one campus, small consent-based cohort; measure successful redemptions, errors, time to claim, vendor willingness and sponsor feedback.

## 7. Competition positioning

One narrative: payment becomes an entitlement, then a one-time meal redemption. Live security rejection is a differentiator. iPayBTC gains a complementary use case; do not claim an approved partnership or official judging criteria. See demo guide for pitch and evidence boundaries.
