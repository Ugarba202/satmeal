# SatsMeal — Team Task Board

**Status:** Not started (except team concept approval). **Team:** 3 developers. Use these IDs as GitHub issue titles; copy descriptions and acceptance criteria into issues. Assign one owner; use status Todo / In progress / Review / Done; labels P0, P1, foundation, sponsor, student, vendor, testing. Do not claim completion before evidence. `F` tasks merge first; `S`, `C`, `V` proceed in parallel; `I` integrates. Each feature PR targets `develop`.

| ID | Task | Owner | Priority | Depends on | Acceptance / evidence |
|---|---|---|---|---|---|
| F00 | Confirm rules, assign roles, choose license | All | P0 | — | Approved scope and permitted coding start documented |
| F01 | Initialize repo, lockfile and branch protection | D1 | P0 | F00 | All teammates can clone and npm ci; no secrets |
| F02 | Shared theme, layout, auth and role guards | D1 | P0 | F01 | 4 synthetic role sessions routed securely |
| F03 | Shared DB schema, RLS, types and fixtures | D1 | P0 | F01 | Migrations run; seed catalog; everyone agrees contracts |
| F04 | CI scripts, env and preview setup | D1 | P0 | F01 | Lint/type/unit/build commands defined; isolated DB |
| S01 | Landing and catalog selection | D1 | P0 | F02,F03 | Mobile sponsor selects approved package |
| S02 | Reserve capacity and create order idempotently | D1 | P0 | F03 | Bounds, price, capacity and retry tests |
| S03 | Alby sandbox adapter and invoice checkout | D1 | P0 | S02 | Sandbox invoice generated, payer separate, pending visible |
| S04 | Lookup, atomic settlement and voucher issuance | D1 | P0 | S03 | T02–T07 pass, exactly N issued once |
| S05 | Sponsor receipt, refresh and impact | D1 | P0 | S04 | Own status/counts, no student identity |
| C01 | Student role pages and eligibility | D2 | P0 | F02,F03 | Approved campus only, denial for others |
| C02 | Discover funded stock | D2 | P0 | F03 | Only available settled entitlements counted; fixture dev OK |
| C03 | Atomic claim, quota and expiry release | D2 | P0 | C01,C02 | T08–T11 pass; concurrent claim safe |
| C04 | QR token, rotation and student history | D2 | P0 | C03 | T12 passes; token private, old code invalid |
| V01 | Vendor dashboard, authorized staff guard | D3 | P0 | F02,F03 | Own inventory, other vendor denied |
| V02 | Scanner/manual entry and read-only verify | D3 | P0 | F03 | Camera fallback and no mutation from verification |
| V03 | Atomic redeem, retry and audit | D3 | P0 | V01,V02 | T13–T16 pass; double redemption blocked |
| V04 | Aggregate impact API and page | D3 | P0 | F03 | T18 passes; sandbox marked, no identities |
| I01 | Merge branches and resolve contract conflicts | All (D1 lead) | P0 | S05,C04,V03,V04 | Shared build works; all P0 PRs reviewed |
| I02 | Full end-to-end, role and privacy tests | All | P0 | I01 | T17,T19–T21 pass or blockers documented |
| I03 | Deploy and rehearse pitch | All | P0 | I02 | Working hosted or documented local demo; backup recording |
| X01 | Admin UI and reconciliation view | D3 | P1 | I02 | Controlled approval and visible exceptions |
| X02 | Hausa localization and accessibility polish | D2 | P1 | I02 | Reviewed copy, mobile keyboard checks |
| X03 | Multiple vendor packages, sponsor share receipt | D1,D3 (D1 owner) | P1 | I02 | No capacity or privacy regression |

## Suggested six-hour sprint (adjust to actual event rules)

| Time from permitted start | D1 | D2 | D3 |
|---|---|---|---|
| 0–0.5h | F01–F04, contract freeze | Review schema/contract, screen sketch | Review schema/contract, test fixture plan |
| 0.5–2h | S01–S03 | C01–C03 | V01–V02 + V04 |
| 2–3.5h | S04–S05 | C03–C04 tests | V03 tests |
| 3.5–5h | Merge & payment tests | Claim and privacy E2E | Redemption and impact E2E |
| 5–6h | Deployment & sponsor demo | Student demo / backup | Vendor demo / pitch timing |

Foundation may take longer than 30 minutes; treat it as a dependency gate, not a promise. For two-hour event use preapproved accounts (created only when allowed), one campus and package; skip admin UI, charts, localization and polished marketing sections. Preserve independent settlement, atomic claim/redeem, auth, replay and explicit test-mode labels. P1 only after the critical flow works.

## PR handoff and review

D2 reviews D1 payment/contract PR, D3 reviews D2 claim PR, D1 reviews D3 redemption PR. Review money, permissions, concurrency and privacy; record actual tests. Contract changes need all three approvals. Track unresolved failures in issue comments; do not hide them. A PR is not done until merged and tested on integrated branch.
