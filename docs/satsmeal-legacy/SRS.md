# SatsMeal — Software Requirements Specification

**Version:** 1.0 | **Date:** 17 December 2026

Priorities: P0 required for demo; P1 after end-to-end P0; P2 post-hackathon. Requirements are proposed acceptance criteria, not completed features.

| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| FR-01 | Public landing, clear calls to action and real aggregate metrics | P0 | Sponsor and student can reach correct flow; sandbox labeled |
| FR-02 | Authentication and role routing | P0 | Authenticated users cannot access another role's private resources |
| FR-03 | University/vendor/meal catalog | P0 | Only active approved vendors and packages are selectable |
| FR-04 | Sponsorship checkout | P0 | Server computes positive integer total from package and bounded quantity; price snapshotted |
| FR-05 | Lightning invoice and QR/copy | P0 | Fixed amount invoice returned only after provider creation; expiry visible |
| FR-06 | Settlement verification and receipt | P0 | Provider lookup confirms correct wallet, incoming invoice, hash, amount and settlement |
| FR-07 | Atomic issuance | P0 | Exactly quantity entitlements issued once per settled sponsorship, even on retries |
| FR-08 | Sponsor impact | P0 | Sponsor sees only own purchase and aggregated statuses; no student identity |
| FR-09 | Student eligibility | P0 | Only approved students of relevant university can claim |
| FR-10 | Meal discovery | P0 | Funded available inventory by eligible campus |
| FR-11 | Claim | P0 | Concurrent claims cannot overbook; one claim or redemption per student per campus local day; one active claim at a time |
| FR-12 | Voucher QR | P0 | Random token issued only to claimant; hash stored; token rotation invalidates prior QR |
| FR-13 | Claim expiry | P0 | Expired reservation restores funded availability and invalidates old token |
| FR-14 | Vendor authentication | P0 | Only approved vendor staff can verify/redeem their vendor's vouchers |
| FR-15 | Scan and manual entry | P0 | Camera scanner or manual token entry; no camera required for fallback |
| FR-16 | Verify then redeem | P0 | Verification is read-only; redemption rechecks current state in transaction |
| FR-17 | Replay protection | P0 | Exactly one successful redemption under simultaneous requests |
| FR-18 | Public impact | P0 | Derived from settled/issued and redeemed records; no fake stats |
| FR-19 | Admin approval and suspension | P0 (seeded/admin ops) | No self-assigned privileged role; controlled test accounts; suspended actors denied |
| FR-20 | Audit | P0 | Record settlement, claim, release, redeem and approval events without secrets |
| FR-21 | Vendor self-service package management | P1 | Approved staff can edit future offers; old sponsorship snapshots immutable |
| FR-22 | Admin interface | P1 | Approve/suspend accounts and inspect reconciliation exceptions |
| FR-23 | Accessibility and Hausa | P1 localization, P0 basic accessibility | English complete; Hausa text reviewed before release |
| FR-24 | Multi-campus expansion | P1 | Campus-scoped catalogs, student eligibility and vendor accounts |
| FR-25 | iPayBTC native integration | P2 | Authorized, documented endpoints; verified payment and identity binding |
| FR-26 | Refunds, disputes, recurring payments, fiat quotes | P2 | Separate reviewed operating and financial controls |

## Non-functional requirements

| ID | Requirement | Acceptance |
|---|---|---|
| NFR-01 | Payment integrity | No client or unsigned event can fund entitlements; amounts integer, provider units validated |
| NFR-02 | Atomic database operations | Settlement, issuance, claim, expiry and redemption each use transactions with constraints |
| NFR-03 | Privacy | Public responses omit identifiers; no real student documents collected in demo |
| NFR-04 | Authorization | Server validates identity and membership on every private request; RLS and restricted RPC privileges |
| NFR-05 | Usability | Mobile at 360px, keyboard accessible, readable states, clear non-color feedback |
| NFR-06 | Connectivity | Safe pending state, retry and refresh; offline reads may be stale; no offline redemption |
| NFR-07 | Reliability | Idempotent writes, bounded retry, no automatic recreation of uncertain invoices |
| NFR-08 | Observability | Structured redacted logs and request IDs; no wallet secrets or raw voucher tokens |
| NFR-09 | Maintainability | Shared contracts, documented setup, typed modules, reviewed PRs and tests |
| NFR-10 | Test safety | Synthetic data and isolated sandbox; explicit mock labeling; no mainnet or production credentials |

## Key use cases

UC-01 Sponsor selects approved meal, quantity, creates invoice, pays via sandbox payer, waits for independently verified settlement, sees funded meal count. Failure: pending or unknown status, no vouchers; repeat check returns same settled purchase.

UC-02 Approved student signs in, selects available campus meal, claims, gets token/QR; on refresh rotates token. Failure: exhausted, ineligible, already claimed today or invalid session; no inventory change.

UC-03 Authorized vendor scans QR, sees meal description, confirms handover, redeems. Failure: wrong vendor, expired, revoked or replayed token; no success. Two concurrent redeems produce exactly one redemption record.

UC-04 Reservation expires; backend safely returns entitlement to available stock; original token invalid. For fairness, a successful claim consumes the daily quota even if it expires; the funded entitlement returns to the pool for another eligible student.

UC-05 Sponsor sees 3 funded, 1 redeemed, remaining 2 after demo. No identity or raw token appears. Public dashboard labels sandbox or seeded data.

UC-06 Admin reviews a payment lookup timeout or late settlement; never releases reserved capacity solely on local timeout. Operational refund/manual resolution is outside automated MVP.
