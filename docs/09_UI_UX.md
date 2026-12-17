# 09 — UI/UX Specification

## Brand

- Product: SatsPerks
- Parent platform: iPayBTC (proposed host)
- Tagline: Everyday savings. Student rewards. Real Bitcoin.
- Primary green: `#174D36`
- Bitcoin orange: `#F7931A`
- Warm cream: `#FAF7F0`
- White: `#FFFFFF`
- Charcoal: `#17231C`
- Soft border: `#DCE5DB`

Use clear typography, strong hierarchy, accessible contrast and mobile-first layouts. Avoid excessive gradients, generic AI dashboards, fake testimonials and fabricated merchant logos.

## Student navigation

- Home / Discover
- CampusPass
- Deals
- Rewards
- Sponsored Perks
- My Activity

## Student screens

| Route | Screen | Key content |
|---|---|---|
| `/perks` | SatsPerks home | Savings summary, active offers, nearby campus categories |
| `/perks/campus-pass` | CampusPass | Verified status, campus, membership QR/reference |
| `/perks/offers` | Deals | Search/filter by category and campus |
| `/perks/offers/[id]` | Offer detail | Merchant, terms, list price, discount, cashback, expiry |
| `/perks/checkout/[purchaseId]` | Checkout | Amount, Lightning invoice QR, pending/settled status |
| `/perks/redeem/[purchaseId]` | Purchase voucher | One-time QR after payment |
| `/perks/rewards` | Rewards | Earned, available, reserved, paid totals and history |
| `/perks/rewards/claim` | Claim cashback | Enter Lightning invoice and see payout state |
| `/perks/sponsored` | Sponsored perks | Meal/printing/etc. sponsored offers |
| `/satsmeal` | SatsMeal | Existing meal sponsorship and voucher journey |

## Merchant screens

- Dashboard: purchases, offers, redemptions, budget remaining.
- Offers: create/edit/pause/submit offers.
- Purchase redemption: scan QR or enter code, view offer summary, confirm fulfilment.
- Campaign budget: total, reserved, spent, remaining.
- History: paid purchases and fulfilled redemptions.

## Offer card example

```text
Campus Print Hub
ABU Zaria · Printing

Original price      500 sats
Student discount     10%
You pay             450 sats
Cashback              9 sats

[View offer]
```

All figures above are illustrative test values, not live merchant prices.

## Required UI states

- Loading and skeleton.
- No offers for this campus.
- Student verification pending/rejected.
- Offer expired or budget exhausted.
- Checkout pending, paid, expired, failed or unknown.
- QR valid, expired, already redeemed or wrong merchant.
- Cashback earned, payout pending, paid, failed or unknown.
- Network interruption.
- Manual QR/token entry fallback.

## UX rules

- Display discount, cashback amount, funding source and terms before payment.
- Do not promise cashback if budget is unavailable.
- Show payment and reward as separate statuses.
- Do not say “cashback received” until payout is verified.
- Use a manual code fallback if camera permission is denied.
- QR scanner requires HTTPS.
- Student identity is private; merchant sees minimum fulfilment data.
- Responsive at 360px mobile, tablet and desktop.
- Buttons and controls should be keyboard accessible and comfortably tappable.
