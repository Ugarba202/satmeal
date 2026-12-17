# SatsPerks — Student Rewards, Powered by iPayBTC

**Product:** SatsPerks  
**Parent wallet/platform:** iPayBTC (proposed integration)  
**Retained module:** SatsMeal  
**Document set:** Technical implementation kit v1.0  
**Status:** Product and architecture proposal — not a production integration or security audit.

## Three-second explanation

> SatsPerks helps students save on everyday campus purchases and earn Bitcoin cashback through iPayBTC, while giving them access to exclusive merchant offers and sponsored essentials such as meals.

## What we are building

SatsPerks is a student rewards and campus-benefits feature designed to integrate into iPayBTC. It is not a replacement wallet and is not intended to become a separate Bitcoin education platform.

The product combines:

1. **CampusPass** — verified student membership and eligibility.
2. **Campus Deals** — merchant offers, discounts and promotions.
3. **Lightning Checkout** — pay participating merchants with Bitcoin.
4. **Sats Cashback** — receive merchant- or sponsor-funded sats rewards after an eligible purchase is paid and redeemed.
5. **Sponsored Perks** — sponsored benefits such as meals, printing credits and other essentials.
6. **SatsMeal** — the original meal sponsorship, claimable voucher and vendor redemption experience, retained as the meal category/module.

## Preserve the SatsMeal work

Do not delete or replace the existing SatsMeal docs, tables or voucher flow. Treat this rebrand as an additive product evolution.

- Keep the existing SatsMeal sponsorship and meal-voucher workflow.
- Keep existing tables such as `meal_packages`, `sponsorships`, `payments`, `meal_vouchers`, `claim_usage` and `redemptions`.
- Add new SatsPerks tables for offers, purchases, offer redemption and cashback.
- Do not rename database tables or rewrite migrations just to match the new brand.
- Reuse existing auth, campus, vendor, QR, audit and payment abstractions where they genuinely fit.

## Read in this order

1. `docs/01_PRODUCT_SPEC.md`
2. `docs/02_SYSTEM_ARCHITECTURE.md`
3. `docs/03_DATABASE_DESIGN.md`
4. `docs/04_API_CONTRACTS.md`
5. `docs/05_PAYMENT_AND_REWARDS.md`
6. `docs/06_SATSMEAL_PRESERVATION.md`
7. `docs/07_IPAYBTC_INTEGRATION.md`
8. `docs/08_SECURITY_AND_PRIVACY.md`
9. `docs/09_UI_UX.md`
10. `docs/10_TESTING_AND_DEMO.md`
11. `docs/11_ROADMAP_AND_ACCEPTANCE.md`
12. `tasks/TEAM_TASK_BOARD.md` and each developer assignment
13. `RENAME_GUIDE.md`

## Important boundaries

- iPayBTC's public website describes Bitcoin and Lightning wallet capabilities, but this kit does not assume a private API, SDK, webhook or account-linking endpoint exists.
- Use an Alby/NWC sandbox adapter for the hackathon only after verifying the installed SDK's real API.
- Keep merchant payment receiving and cashback payout credentials separate.
- Do not use real funds or production wallet credentials in the hackathon demo.
- Never show a mock payment as a real Lightning settlement.
- No custodial student wallet balance is introduced. The rewards ledger records earned/redeemed rewards; payout is made to a Lightning invoice or through an officially supported iPayBTC mechanism once confirmed.
- This kit is a blueprint. It does not mean the app has already been implemented, tested, audited or integrated with iPayBTC.

## Current stack

Reuse the existing project stack if it is already initialized:

- Next.js App Router
- React + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase Auth + PostgreSQL
- Zod validation
- QR generation/scanning
- Alby NWC sandbox adapter (provider interface)
- Vitest + Playwright
- GitHub Actions
- Vercel preview/deployment

Do not reinstall everything or recreate the repository until you inspect the actual project.

## Suggested repository identity

- Local folder: `satsperks`
- GitHub repository: `satsperks`
- npm package name: `satsperks`
- App display name: `SatsPerks`
- Existing SatsMeal module label: `SatsMeal`

See `RENAME_GUIDE.md` for a safe rebrand procedure.
