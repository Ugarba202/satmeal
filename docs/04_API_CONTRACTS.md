# 04 — API Contracts (Proposed v1)

All routes are relative to `/api/v1`. JSON responses use `{ "data": ... }` or `{ "error": { "code", "message", "requestId" } }`. Private data, invoices and tokens use `Cache-Control: no-store`. Validate input with Zod. Authenticate from a verified server-side session; never accept actor identity or role from request body.

## Public / student routes

| Method | Route | Actor | Purpose |
|---|---|---|---|
| GET | `/campuses` | Public | Active campuses |
| GET | `/offers?campusId=&category=` | Public/student | Approved active offers |
| GET | `/offers/:offerId` | Public/student | Offer details and terms |
| GET | `/students/me/campus-pass` | Student | Own eligibility status and campus |
| GET | `/students/me/purchases` | Student | Own purchase history |
| POST | `/purchases` | Verified student | Create purchase intent; requires `Idempotency-Key` |
| GET | `/purchases/:purchaseId` | Purchase owner | Status and safe invoice details |
| POST | `/purchases/:purchaseId/check-payment` | Purchase owner | Server checks provider settlement |
| POST | `/offer-redemptions/verify` | Authorized merchant staff | Read-only QR verification |
| POST | `/offer-redemptions/redeem` | Authorized merchant staff | Confirm fulfilment; requires idempotency key |
| GET | `/rewards/me` | Student | Own reward ledger and available amount |
| POST | `/rewards/payouts` | Student | Submit Lightning invoice for available rewards |
| GET | `/rewards/payouts/:payoutId` | Payout owner | Payout status |

## Merchant routes

| Method | Route | Actor | Purpose |
|---|---|---|---|
| GET | `/merchants/me/dashboard` | Merchant staff | Own offer and purchase summary |
| GET | `/merchants/me/offers` | Merchant staff | Own offers |
| POST | `/merchants/me/offers` | Merchant owner | Create draft offer |
| PATCH | `/merchants/me/offers/:offerId` | Merchant owner | Update allowed fields |
| POST | `/merchants/me/offers/:offerId/submit` | Merchant owner | Submit for approval |
| GET | `/merchants/me/redemptions` | Merchant staff | Own redemptions |

## Retained SatsMeal routes

Keep the existing routes and contracts from the SatsMeal kit until a compatibility review approves changes:

- `GET /universities`
- `GET /vendors`
- `GET /meals`
- `POST /sponsorships`
- `GET /sponsorships/:id`
- `POST /sponsorships/:id/check-payment`
- `GET /sponsors/me/impact`
- `GET /students/me/meals`
- `POST /vouchers/claim`
- `GET /vouchers/me`
- `POST /vouchers/:id/token`
- `POST /vouchers/verify`
- `POST /vouchers/redeem`
- `GET /vendors/me/dashboard`
- `GET /impact`

Do not silently repurpose a SatsMeal route to mean a cashback purchase.

## Canonical types

```ts
type OfferType = "discount" | "cashback" | "discount_cashback" | "sponsored_voucher";
type PurchaseStatus =
  | "creating" | "pending_payment" | "paid" | "completed"
  | "expired" | "failed" | "unknown" | "reconciliation_required" | "cancelled";

type RewardStatus =
  | "earned" | "reserved_for_payout" | "paid" | "payout_unknown" | "cancelled";

type OfferSummary = {
  id: string;
  vendorName: string;
  campusName: string;
  title: string;
  category: string;
  listPriceSats: number;
  discountSats: number;
  amountDueSats: number;
  cashbackSats: number;
  startsAt: string;
  endsAt: string;
  terms: string;
};

type PurchaseSummary = {
  id: string;
  offerId: string;
  amountDueSats: number;
  cashbackSats: number;
  status: PurchaseStatus;
  mode: "sandbox" | "mock";
  invoice?: { bolt11: string; expiresAt: string };
};

type RewardSummary = {
  earnedSats: number;
  availableSats: number;
  reservedSats: number;
  paidSats: number;
};
```

`completed` means independently verified payment, merchant fulfilment, and atomic reward issuance have all succeeded. Cashback payout is separate and does not change purchase status. An offer advertising cashback must have enough `funded` or explicitly `sandbox_backed` budget to cover the full calculated reward; reject insufficient budget rather than reducing the advertised amount.

## Purchase example

```http
POST /api/v1/purchases
Idempotency-Key: <random-uuid>
Content-Type: application/json

{ "offerId": "<uuid>" }
```

The client does not submit the price, discount, cashback amount, merchant wallet or student ID. The server loads those values from approved offer and authenticated user records.

## Cashback payout example

```http
POST /api/v1/rewards/payouts
Idempotency-Key: <random-uuid>
Content-Type: application/json

{
  "rewardLedgerId": "<uuid>",
  "lightningInvoice": "<BOLT11 invoice>"
}
```

For the hackathon MVP, this claims one reward-ledger entry in full. The invoice amount must equal that entry's amount; partial withdrawals and combining entries are deferred. The server must decode/validate invoice amount, network and expiry, reserve the entry atomically, and pay through the dedicated reward payout adapter. Each retry is a separate payout-attempt record. Concurrent or duplicate successful attempts for one entry are rejected; a definitive provider failure may be retried, while an `unknown` attempt remains locked until reconciled. The invoice and wallet secrets must never be logged or returned.

## Error codes

- `UNAUTHENTICATED`
- `FORBIDDEN`
- `STUDENT_NOT_VERIFIED`
- `OFFER_NOT_AVAILABLE`
- `OFFER_EXPIRED`
- `PURCHASE_LIMIT_REACHED`
- `CAMPAIGN_BUDGET_EXHAUSTED`
- `IDEMPOTENCY_CONFLICT`
- `PAYMENT_PENDING`
- `PAYMENT_UNKNOWN`
- `PAYMENT_AMOUNT_MISMATCH`
- `PAYMENT_PROVIDER_UNAVAILABLE`
- `REDEMPTION_INVALID`
- `REDEMPTION_ALREADY_USED`
- `INSUFFICIENT_REWARD_BALANCE`
- `INVALID_LIGHTNING_INVOICE`
- `PAYOUT_UNKNOWN`
- `PAYOUT_FAILED`

Do not expose raw database or provider errors.
