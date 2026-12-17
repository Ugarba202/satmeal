# SatsPerks Team Task Board — Three Developers

Use GitHub Issues with status `Todo`, `In Progress`, `Review`, `Done`. A task is Done only after evidence and integration.

| ID | Task | Owner | Priority | Depends on |
|---|---|---|---|---|
| R01 | Safe repo rename and product rebrand | Lead | P0 | — |
| F01 | Inspect project, lockfile, env and existing SatsMeal implementation | Lead | P0 | R01 |
| F02 | Shared auth, role guards, theme and layout | Lead | P0 | F01 |
| F03 | Additive SatsPerks schema, RLS and generated types | Lead | P0 | F02 |
| F04 | Payment/reward provider interfaces and test mode | Lead | P0 | F03 |
| O01 | Offer catalog and details | Student developer | P0 | F02,F03 |
| O02 | CampusPass student eligibility screen | Student developer | P0 | F02 |
| O03 | Student purchase and checkout UI | Student developer | P0 | O01,O02 |
| O04 | Rewards history and payout request UI | Student developer | P0 | F04 |
| M01 | Merchant dashboard | Merchant developer | P0 | F02,F03 |
| M02 | Create/manage offers and campaign budget | Merchant developer | P0 | F03 |
| M03 | QR verify and fulfilment/redemption | Merchant developer | P0 | F04 |
| P01 | Purchase intent and budget reservation | Lead | P0 | F03 |
| P02 | Merchant Lightning invoice and settlement verification | Lead | P0 | P01 |
| P03 | Atomic cashback ledger issuance | Lead | P0 | P02,M03 |
| P04 | Reward payout adapter and reconciliation state | Lead | P0 | P03 |
| S01 | Preserve and integrate SatsMeal routes/tables | Lead + team | P0 | F03 |
| S02 | Student meal claim and private QR regression | Student developer | P0 | S01 |
| S03 | Vendor meal redemption regression | Merchant developer | P0 | S01 |
| I01 | Integrated end-to-end purchase/cashback test | All | P0 | O03,M03,P04 |
| I02 | SatsMeal end-to-end regression | All | P0 | S02,S03 |
| I03 | Deploy sandbox demo and rehearse | All | P0 | I01,I02 |
| X01 | Additional campus and merchant onboarding | All | P1 | I03 |
| X02 | Sponsored printing/data/transport vouchers | All | P1 | I03 |
| X03 | Group deals and richer analytics | All | P2 | X01,X02 |

## Branch plan

- Lead: `feat/payments-rewards`
- Student developer: `feat/student-campuspass`
- Merchant developer: `feat/merchant-offers`

Each branch starts from reviewed `develop`. Keep existing branch names if work already exists. Shared migrations, root layout, package files and API contracts require lead coordination.

## Merge order

1. R01/F01/F02 shared foundation.
2. F03 database and contracts.
3. Student and merchant UI branches in parallel.
4. Lead payment/reward vertical slice.
5. SatsMeal regression.
6. Full end-to-end tests and demo.

## Review rotation

- Student developer reviews lead payment/reward PR.
- Merchant developer reviews student PR.
- Lead reviews merchant PR.
- All three review money, authorization, privacy and concurrency behavior.
