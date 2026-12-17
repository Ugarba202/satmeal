# 01 — SatsPerks Product Specification

## Product statement

**SatsPerks is a student rewards and campus-benefits feature designed for iPayBTC. It connects verified students to merchant discounts, Lightning checkout, sats cashback and sponsored essentials.**

It is a feature ecosystem, not a new wallet and not a standalone Bitcoin education platform.

## Problem

Students make frequent purchases for meals, printing, stationery, transport and other everyday needs. Discounts, loyalty benefits and support offers are fragmented across individual merchants and social channels. Local merchants need affordable ways to attract repeat student customers. iPayBTC needs useful everyday experiences that encourage students to join and actively use its wallet.

These are product hypotheses to validate with students and merchants; do not present unverified market-size claims as facts.

## Product promise

- Students discover relevant, verified campus offers.
- Students pay participating merchants using Lightning.
- Eligible purchases earn transparent, funded sats cashback.
- Students can claim sponsored essential-service vouchers.
- Merchants attract measurable customers and manage campaigns.
- iPayBTC gains a student-oriented use case, merchant activity and potential wallet adoption.

## Product modules

### 1. CampusPass
A digital student membership and eligibility record. For the hackathon, use admin-approved demo profiles. Do not collect or retain identity-card images. Production verification method (institution email, partner verification or approved third party) must be agreed with iPayBTC and universities.

### 2. Campus Deals
A campus-scoped catalogue of approved merchants and offers:
- discount only;
- cashback only;
- discount plus cashback;
- sponsored voucher/essential perk.

Each offer has terms, validity dates, eligible campus, budget, redemption caps and merchant status.

### 3. Lightning Checkout
A student selects an offer, sees the final amount and pays a merchant invoice using a compatible Lightning wallet. The server verifies settlement independently. In production, the intended experience is an iPayBTC-native send/checkout action if iPayBTC provides an approved integration method.

### 4. Sats Cashback
Cashback is funded by the merchant, sponsor or an explicitly budgeted iPayBTC campaign. It is calculated from server-side purchase values, reserved against a campaign budget and recorded in an append-only rewards ledger. It is paid to a student-provided Lightning invoice or through an officially supported iPayBTC credit/payout API. Do not represent an internal database number as spendable wallet sats.

### 5. Sponsored Perks
A sponsor can fund essential-service benefits. The original SatsMeal flow is retained as the first sponsored-perk category.

### 6. SatsMeal (retained)
Sponsors fund meals, approved students claim a one-time QR voucher, and authorized vendor staff redeem it once. Meal sponsorship and voucher rules remain intact.

## Actors

| Actor | Main actions |
|---|---|
| Student | Verify membership, browse deals, purchase, redeem offer, view/claim cashback, claim sponsored meal |
| Merchant owner/staff | Manage offers, fund campaign budget, create checkout, verify and redeem purchases |
| Sponsor | Fund a meal or sponsored essential perk and see aggregate impact |
| Admin/operator | Approve students/merchants/offers, review exceptions and reconcile uncertain payments |
| iPayBTC | Wallet/payment integration partner and distribution platform, subject to agreement |

Existing SatsMeal roles can be mapped to the broader roles: `student`, `vendor` (merchant), `sponsor`, `admin`.

## Main student journey

1. Student signs in to iPayBTC or the SatsPerks prototype.
2. CampusPass displays verified eligibility and campus.
3. Student browses offers for their campus.
4. Student selects an offer and sees the original price, discount, amount due, cashback amount, expiry and terms.
5. Student creates a purchase intent.
6. A merchant Lightning invoice is generated.
7. Student pays using iPayBTC (future native integration) or a compatible sandbox wallet (hackathon).
8. Backend verifies payment settlement.
9. Merchant confirms fulfilment/redemption using a one-time QR code or dashboard.
10. Cashback becomes earned/claimable according to the offer policy.
11. Student submits a Lightning invoice to receive cashback; a dedicated sandbox reward wallet pays it, or a documented iPayBTC payout API is used when authorized.
12. Student sees the payout status and history.

## Merchant journey

1. Merchant is approved and linked to a campus.
2. Merchant creates an offer and sets discount/cashback rules.
3. Merchant funds or reserves the campaign budget.
4. Students discover and purchase the offer.
5. Merchant sees paid purchases and confirms fulfilment.
6. Cashback is issued only when payment and fulfilment conditions are satisfied.
7. Merchant sees campaign budget, redemptions and aggregate performance.

## Reward rules

- No unfunded cashback promises.
- Each offer must define who funds the reward.
- Budget reservation and reward issuance are atomic.
- One eligible reward per purchase unless the offer explicitly says otherwise.
- Student limits and campaign limits are enforced server-side.
- Cashback rate, caps, rounding and expiry are visible before purchase.
- Rewards are not a deposit, investment return or guaranteed yield.
- No reward for a payment that is pending, failed, wrong amount or not independently verified.

## MVP scope

### P0 — Must work
- One demo campus and approved student.
- One demo merchant.
- Two or three sample offers with clear terms.
- One complete Lightning purchase and independently verified settlement in sandbox.
- Merchant confirms fulfilment through one-time QR or dashboard.
- Cashback is calculated, budget-checked and written once to reward ledger.
- One sandbox cashback payout to a student invoice, or an explicitly labelled payout simulation if the sandbox cannot support payout.
- Student sees offers, purchase and rewards history.
- SatsMeal remains available with its original sponsorship/claim/redemption workflow, at minimum as a retained module and one demonstrable flow if time permits.

### P1 — After P0
- Multiple campuses and merchants.
- Merchant self-service onboarding.
- Sponsored printing/data/transport vouchers.
- Group deals.
- Campaign analytics and referrals.
- Hausa and other local language support.
- More robust student verification.

### P2 — Post-hackathon
- Native iPayBTC integration.
- Production reward settlement and reconciliation.
- Fiat pricing with a documented FX quote source.
- Refund/dispute operations.
- Merchant settlement and reporting integrations.
- Broader university partnerships.

## Out of scope for hackathon

- Building another Bitcoin wallet.
- Holding user deposits or creating a custodial student balance.
- Custom token/NFT.
- AI chatbot unrelated to the transaction.
- Unverified iPayBTC API endpoints.
- Mainnet funds or real merchant payouts.
- Full e-commerce platform or delivery logistics.
- Automated fiat conversion without a documented provider.

## Product success measures

For the demo:
- One payment independently verified.
- One offer redemption accepted once; replay rejected.
- Correct cashback amount calculated once.
- Reward budget never goes negative.
- Reward payout status is accurately represented.
- SatsMeal flow remains intact.
- No private student data or secrets leak.

For a pilot:
- student activation and repeat offer use;
- completed purchases per active student;
- merchant repeat participation;
- cashback payout success and reconciliation rate;
- voucher claim/redemption rate;
- sponsor satisfaction and cost per activated student.
