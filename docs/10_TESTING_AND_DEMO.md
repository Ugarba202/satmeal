# 10 — Testing, Demo and Judge Walkthrough

## Test environments

- `mock`: isolated UI/development behavior; always visibly labelled mock.
- `sandbox`: test wallets and provider sandbox; no real funds.
- `production`: disabled for hackathon build.

Use synthetic students, merchants, sponsors and offers. Never mix seeded fixtures with actual sandbox payment metrics.

## Critical test matrix

| ID | Scenario | Expected result |
|---|---|---|
| P01 | Unverified student creates purchase | 403; no purchase/budget change |
| P02 | Student selects inactive/expired offer | Rejected |
| P03 | Client tampers with price/cashback | Server ignores client values |
| P04 | Duplicate purchase request, same key/payload | Existing purchase returned |
| P05 | Same key, different payload | 409 conflict |
| P06 | Campaign budget exhausted | Purchase blocked |
| P07 | Payment pending | No reward earned |
| P08 | Wrong amount/hash/wallet/direction | No purchase settlement |
| P09 | Verified incoming settlement | Purchase marked paid once |
| P10 | Repeated settlement check | No duplicate purchase/reward |
| P11 | Merchant staff from another vendor scans QR | Generic invalid response |
| P12 | QR redeemed twice/concurrently | Exactly one redemption |
| P13 | Reward issued twice by retry | One ledger entry |
| P14 | Student requests payout above available reward | Rejected |
| P15 | Wrong amount/expired Lightning invoice | Rejected before payout |
| P16 | Payout provider returns ambiguous timeout | `unknown`; reserved; no blind retry |
| P17 | Payout confirmed by provider | Ledger and payout marked paid once |
| M01 | SatsMeal unpaid sponsorship | Zero meal vouchers funded |
| M02 | SatsMeal settled sponsorship | Exact number of vouchers issued once |
| M03 | Wrong campus/student claims meal | Rejected |
| M04 | SatsMeal QR replay | Rejected |
| M05 | SatsMeal wrong vendor redemption | Rejected |

Concurrency tests require real isolated PostgreSQL transactions, not only mocked unit tests.

## End-to-end demo flow

1. Open SatsPerks as a pre-approved student.
2. Show CampusPass status.
3. Browse three seeded offers: meal, printing and retail.
4. Select a demo offer and display price, discount and cashback before payment.
5. Generate merchant Lightning invoice.
6. Pay with a separate sandbox payer wallet.
7. Refresh/check payment; backend confirms settlement.
8. Show the one-time purchase QR.
9. Merchant scans and confirms fulfilment.
10. Show cashback earned in student rewards history.
11. Student submits a test Lightning invoice for payout.
12. Show actual sandbox payout confirmation if supported; otherwise clearly show payout pending/unsupported and explain.
13. Demonstrate replay rejection.
14. Briefly show SatsMeal sponsor → student claim → vendor redemption as the retained sponsored-meal module.

## 90-second demo narrative

“Students already spend money every day on food, printing and other campus services. SatsPerks makes those purchases more rewarding. A verified student discovers an exclusive campus deal, pays the merchant through Lightning, and earns sats cashback after the purchase is verified and redeemed. Merchants gain customers, students save money, and iPayBTC gains a practical reason for students to use its wallet. SatsMeal remains part of the same experience for sponsored meals.”

## Demo evidence

Capture:
- student offer detail with transparent terms;
- invoice and verified payment state;
- merchant redemption;
- cashback ledger entry and payout state;
- replay rejection;
- SatsMeal voucher flow;
- test-mode labels and a short architecture diagram.

Never show invented transaction hashes, fake success states, fake merchant partners or fabricated user metrics.
