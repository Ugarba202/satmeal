# 03 — Database Design and Migration Strategy

PostgreSQL through Supabase. Use UUID primary keys, UTC `timestamptz`, foreign keys, check constraints, indexes, row-level security and transactional SQL functions for money/reward/voucher state changes.

## Preserve existing SatsMeal schema

Do not rename or drop these existing SatsMeal tables:

- `profiles`
- `universities`
- `student_profiles`
- `vendors`
- `vendor_members`
- `meal_packages`
- `sponsorships`
- `payments`
- `meal_vouchers`
- `claim_usage`
- `redemptions`
- `audit_logs`

The original schema is retained as the SatsMeal module. Reuse `profiles`, `universities`, `student_profiles`, `vendors`, `vendor_members` and `audit_logs` where appropriate.

## Additive SatsPerks tables

### `merchant_offers`

| Field | Type / rule |
|---|---|
| id | UUID PK |
| vendor_id | FK vendors, required |
| university_id | FK universities, required |
| title, description | Text, bounded |
| category | `meal`, `printing`, `transport`, `books`, `data`, `retail`, `other` |
| offer_type | `discount`, `cashback`, `discount_cashback`, `sponsored_voucher` |
| list_price_sats | Positive integer for MVP |
| discount_bps | Integer 0–10000 |
| cashback_bps | Integer 0–10000 |
| fixed_cashback_sats | Nullable nonnegative integer |
| min_purchase_sats | Nonnegative integer |
| max_cashback_sats | Nullable nonnegative integer |
| budget_total_sats | Nonnegative integer |
| budget_reserved_sats | Nonnegative integer |
| budget_spent_sats | Nonnegative integer |
| budget_backing_status | `unfunded`, `funded`, `sandbox_backed`, `unknown` |
| max_redemptions | Nullable positive integer |
| max_per_student | Positive integer, default 1 |
| starts_at / ends_at | timestamptz |
| status | `draft`, `pending_approval`, `active`, `paused`, `ended`, `rejected` |
| created_by | FK profiles |
| created_at / updated_at | timestamptz |

Constraints: `budget_reserved_sats + budget_spent_sats <= budget_total_sats`. An offer that promises cashback can be activated only when its budget is `funded` or explicitly `sandbox_backed`. Offer must belong to an active approved vendor and campus. Only approved offers are public. Compute the advertised reward from offer terms; reject the purchase if the remaining backed budget cannot cover it. Never silently lower the advertised reward.

### `purchases`

| Field | Type / rule |
|---|---|
| id | UUID PK |
| student_id | FK profiles |
| offer_id | FK merchant_offers |
| vendor_id / university_id | FKs, snapshot |
| list_price_sats | Positive integer snapshot |
| discount_sats | Nonnegative integer |
| amount_due_sats | Positive integer |
| cashback_sats | Nonnegative integer, server-calculated snapshot |
| status | `creating`, `pending_payment`, `paid`, `completed`, `expired`, `failed`, `unknown`, `reconciliation_required`, `cancelled` |
| idempotency_key | Required; unique per student |
| request_fingerprint | Required |
| expires_at / paid_at / fulfilled_at | timestamptz |
| created_at | timestamptz |

### `offer_payments`

Separate from the existing SatsMeal `payments` table to avoid breaking its sponsorship foreign key.

| Field | Type / rule |
|---|---|
| id | UUID PK |
| purchase_id | FK purchases, unique |
| provider | e.g. `alby_nwc_sandbox` |
| wallet_config_ref | Server-side config identifier, never secret |
| provider_invoice_id | Nullable provider identifier |
| payment_hash | Unique |
| bolt11 | Protected/private invoice string |
| amount_msats | Positive integer |
| status | `pending`, `settled`, `expired`, `failed`, `unknown` |
| expires_at / settled_at | timestamptz |
| created_at | timestamptz |

### `offer_redemptions`

| Field | Type / rule |
|---|---|
| id | UUID PK |
| purchase_id | FK purchases, unique |
| vendor_id | FK vendors |
| vendor_staff_id | FK profiles |
| token_hash | Unique; raw token never stored |
| status | `issued`, `redeemed`, `expired`, `cancelled` |
| idempotency_key | Required |
| redeemed_at | Nullable timestamptz |
| created_at | timestamptz |

### `reward_ledger`

Append-only record of cashback earned and its payout state.

| Field | Type / rule |
|---|---|
| id | UUID PK |
| student_id | FK profiles |
| purchase_id | FK purchases, unique (one cashback reward per purchase in MVP) |
| offer_id | FK merchant_offers |
| source_type | `merchant`, `sponsor`, `ipaybtc_campaign` |
| amount_sats | Positive integer |
| status | `earned`, `reserved_for_payout`, `paid`, `payout_unknown`, `cancelled` |
| created_at / paid_at | timestamptz |

For the hackathon MVP, one ledger entry is paid in full by one successful payout. Partial withdrawals and combining multiple ledger entries into one payout are deferred. Do not treat this table as a wallet balance. Available rewards are a server-calculated sum of eligible ledger entries. A definitively failed payout attempt releases its entry back to `earned`; an unknown attempt leaves it locked as `payout_unknown`.

### `reward_payouts`

| Field | Type / rule |
|---|---|
| id | UUID PK |
| student_id | FK profiles |
| reward_ledger_id | FK reward_ledger |
| amount_sats | Positive integer |
| invoice_hash | Unique |
| invoice_ciphertext | Encrypted if retained for reconciliation; never returned in API |
| provider_payment_id | Nullable |
| status | `creating`, `pending`, `paid`, `failed`, `unknown` |
| idempotency_key | Required, unique per student |
| created_at / paid_at | timestamptz |

Each payout row is one attempt for exactly one full reward-ledger entry; `amount_sats` must equal that entry's amount. Attempts remain separate rows. Permit another attempt only after the prior attempt is authoritatively `failed`. Enforce at most one active (`creating`/`pending`), unknown, or successful (`paid`) attempt per ledger entry with a partial unique index on `reward_ledger_id`. This blocks concurrent attempts and duplicate successful payouts; `unknown` keeps the entry locked until reconciliation. A later payout-allocation table may support partial or combined withdrawals, but is out of MVP scope.

If encrypted invoice storage is not implemented safely, do not persist the raw invoice; document the reconciliation limitation and keep ambiguous payouts locked for manual operator review.

## Optional later tables

- `sponsored_perk_campaigns` for non-meal sponsored vouchers.
- `perk_vouchers` for generic printing/data/transport voucher claims.
- `merchant_settlements` if production merchant settlement accounting is required.
- `fx_quotes` only after selecting a documented FX source.

Do not add optional tables to the first migration without a concrete feature need.

## ER overview

```mermaid
erDiagram
  UNIVERSITIES ||--o{ VENDORS : hosts
  UNIVERSITIES ||--o{ STUDENT_PROFILES : verifies
  VENDORS ||--o{ MERCHANT_OFFERS : publishes
  STUDENT_PROFILES ||--o{ PURCHASES : makes
  MERCHANT_OFFERS ||--o{ PURCHASES : selected
  PURCHASES ||--o| OFFER_PAYMENTS : paid_by
  PURCHASES ||--o| OFFER_REDEMPTIONS : fulfilled_by
  PURCHASES ||--o| REWARD_LEDGER : earns
  REWARD_LEDGER ||--o{ REWARD_PAYOUTS : payout_attempts
  SPONSORSHIPS ||--o{ MEAL_VOUCHERS : funds
  MEAL_VOUCHERS ||--o| REDEMPTIONS : redeemed_by
```

## Required database transactions

1. `create_purchase_intent`: authenticate student, verify approved CampusPass, active offer/campus/vendor, compute price and cashback, enforce limits, reserve cashback budget and create idempotent purchase.
2. `bind_offer_invoice`: attach provider invoice to existing intent; amount and payment hash must match expected purchase.
3. `settle_offer_payment`: called only after server-side provider lookup confirms incoming payment, correct wallet, exact amount and settled state; mark paid once.
4. `issue_offer_redemption`: create a random token, store only its hash and return token once to student.
5. `redeem_offer`: authorize vendor staff; lock purchase/redemption; verify paid and not already redeemed; confirm merchant fulfilment, move reserved reward budget to spent, insert one reward ledger entry, and mark the purchase `completed` in the same transaction. `completed` means verified payment, fulfilment, and reward issuance all succeeded; cashback payout is a separate lifecycle.
6. `release_unpaid_offer_budget`: release only after authoritative terminal unpaid state and no possible late settlement.
7. `reserve_reward_payout`: lock one student's eligible ledger entry, require payout of its full amount, reserve that entry, and create an idempotent attempt. Enforce one active/unknown/paid attempt per entry in the database.
8. `mark_reward_payout`: track every attempt separately and update only from verified provider evidence. A terminal verified failure unlocks the entry; unknown remains reserved and cannot be retried until reconciled; successful payout is unique per entry.
9. Keep original SatsMeal RPCs and their lock order/invariants unchanged.

## RLS and indexes

- Enable RLS on every exposed table.
- Students read their own purchases/rewards and public approved offers.
- Merchants read/manage only their own offers and purchase/redemption summaries.
- Sponsors read only their own SatsMeal sponsorships and aggregate impact.
- No client writes to payment, budget, reward, voucher, role or audit state.
- Server routes enforce role and membership even when using service credentials.
- Add indexes for active offers by campus/category/date, purchases by student/status, payment hash, offer redemptions, rewards by student/status and vendor activity.
- Revoke default execute privileges on privileged RPCs; use fixed search path and schema-qualified objects for security-definer functions.
