# 06 — SatsMeal Preservation and Integration

## Decision

SatsMeal remains a first-class SatsPerks module under **Sponsored Perks → Meals**. It is not deleted, renamed out of existence or replaced by cashback.

## What remains

- Sponsor selects an approved campus/vendor meal package.
- Sponsor pays a Lightning invoice.
- Backend independently verifies incoming settlement.
- Exact number of meal entitlements is funded once.
- Eligible student claims a meal.
- Student receives a short-lived one-time QR token.
- Vendor verifies and redeems it once.
- Sponsor sees aggregate funded/claimed/redeemed impact without student identity.

## Existing tables to preserve

`meal_packages`, `sponsorships`, `payments`, `meal_vouchers`, `claim_usage`, `redemptions`, plus shared `profiles`, `universities`, `student_profiles`, `vendors`, `vendor_members` and `audit_logs`.

Do not rename these tables during the rebrand. Add new migrations; never rewrite already-applied migrations in a shared Supabase environment.

## Product placement

Suggested navigation:

- Perks
  - Discover
  - CampusPass
  - Rewards
  - Sponsored Perks
    - Meals (SatsMeal)
    - Other essentials (future)

## Reuse matrix

| Existing SatsMeal capability | SatsPerks reuse |
|---|---|
| Student profiles and campus verification | CampusPass eligibility |
| Vendor profiles and memberships | Merchant identity and authorization |
| QR generation/scanning | Offer redemption and meal vouchers |
| One-time token hashing | One-time offer and meal redemption |
| Payment provider abstraction | Merchant checkout and meal sponsorship |
| Audit log | Reward, purchase and voucher audit events |
| Sponsor dashboard | Sponsored perks and meal impact |
| Student voucher history | Sponsored benefit history |

Do not reuse a SatsMeal-specific meal voucher as a generic cashback reward. Cashback is a separate ledger/payout process.

## Implementation priority

1. Preserve the current SatsMeal docs, routes and tables.
2. Reuse shared auth, vendor and campus infrastructure.
3. Build SatsPerks offer and cashback flow additively.
4. Verify the original SatsMeal sponsorship → claim → redemption flow still works.
5. Add generic sponsored voucher categories later using a separate generalized model if needed.

## SatsMeal acceptance tests

- Unpaid/unknown sponsorship creates zero funded vouchers.
- Verified settlement issues exact quantity once.
- Only approved students at the right campus can claim.
- Claim concurrency cannot over-allocate.
- Expired claim invalidates old QR and restores funded stock under the existing rules.
- Correct vendor redeems once.
- Wrong vendor and replay are rejected.
- Sponsor/public impact exposes no student identity.
