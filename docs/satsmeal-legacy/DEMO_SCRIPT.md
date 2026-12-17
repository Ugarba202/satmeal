# SatsMeal — Pitch, Demo and Validation

## Three-minute story (adjust to official limit)

| Time | Presenter | Action |
|---|---|---|
| 0:00–0:30 | D1 | Explain food insecurity and accountable support; use genuine validated evidence only |
| 0:30–0:45 | D1 | Introduce SatsMeal and the sponsor/student/vendor model |
| 0:45–1:15 | D1 | Create 3-meal invoice (illustrative 300 test sats); pay with separate sandbox payer; independently verify settlement |
| 1:15–1:40 | D2 | Sign in as eligible demo student, claim a funded meal, display QR |
| 1:40–2:05 | D3 | Verify QR, confirm simulated handover, redeem |
| 2:05–2:20 | D3 | Scan same code again; show rejection and no extra record |
| 2:20–2:45 | D1/D3 | Show funded=3, redeemed=1, remaining=2 (only if actual demo counts); sponsor sees no identity |
| 2:45–3:00 | D1 | Show proposed iPayBTC integration and pilot plan |

## Pitch draft

Some university students attend lectures on empty stomachs because they cannot afford meals. Meanwhile, alumni and organizations willing to help need simple, accountable ways to fund specific assistance. SatsMeal connects sponsors, students and local food vendors. A sponsor pays a Lightning invoice; verified payment creates a fixed number of meal entitlements; eligible students claim a private voucher and participating vendors redeem it once. Sponsors track aggregate redemptions without exposing student identities. We are not building another Bitcoin wallet. We are giving people a meaningful reason to use one. We propose integrating this service into iPayBTC, bringing campus merchants, alumni and students into a practical Bitcoin economy. Small sats. Real meals. Better futures.

Only describe implemented features as working. Say “sandbox” for sandbox, “simulation” for mocks. Recorded redemption is vendor attestation, not independently verified food consumption. No official partnership claim. No guaranteed competition win.

## Before demo

- Confirm rules, timing, accounts, provider connectivity, deployment and HTTPS camera. Open separate browser profiles for sponsor/student/vendor.
- Use clean demo dataset with zero funded; seed only catalog and authorized identities. Verify provider credentials and sandbox payer funds (test units). Never show wallet connection URL.
- Record a backup of actual working flow and actual results. Keep isolated mock fallback explicitly labeled. If provider fails, explain limitations rather than fake settlement.
- Check replay scenario and impact counts, phone view and manual entry. Prepare architecture diagram and repository link once published.

## Validation today (only allowed activities)

Ask 3–5 willing students: what happens when you cannot afford meals? Would private vouchers help? What would make claiming safe or embarrassing? Ask one or two vendors: would you accept prepayment for a fixed meal? What capacity, pricing and dispute terms would you require? Ask sponsors: would tracking redeemed meals improve trust? Do not collect identifiable hardship details. Record anonymized observations and consent; do not invent feedback. Before live pilot, secure vendor agreements, campus eligibility process, privacy and compliance review. No real money until ready.

## Judge questions

Why Bitcoin? Global interoperable payment rail and small sponsorships; no requirement for student wallet. Why not traditional transfer? Could use it too; Lightning enables wallet-compatible cross-border payments; not a claim every bank payment is worse. How prevent double spend? Database transaction and unique redemption, not new blockchain. Who holds funds? Vendor's configured wallet receives prepayment; SatsMeal no user balances; vendor trust remains. How prove meal served? Record vendor-confirmed redemption; no cryptographic proof of food delivery. Why iPayBTC? Complementary use case, adapter ready; API availability and partnership unconfirmed.
