# SatsMeal — API Contracts (v1)

Shared contract for all branches. JSON, `/api/v1`, authenticated session cookie for private routes; verify auth server-side. Same-origin mutation requests with origin/CSRF protection. `Cache-Control: no-store` for private responses, invoices and tokens. Never trust IDs/roles supplied as actor identity. UUIDs and positive bounded integers validated with Zod.

## 1. Routes

| Method + route | Actor | Input | Success data |
|---|---|---|---|
| GET /universities | Public | — | universities[] |
| GET /vendors | Public | universityId | approved vendors[] |
| GET /meals | Public | vendorId or universityId | active meal packages[]; priceSats, available capacity |
| POST /sponsorships | Sponsor | mealPackageId, quantity; Idempotency-Key | sponsorship object, invoice if pending |
| GET /sponsorships/:id | Owner sponsor | id | sponsorship, safe invoice fields if applicable, impact |
| POST /sponsorships/:id/check-payment | Owner sponsor | id | current sponsorship status and counts |
| GET /sponsors/me/impact | Sponsor | — | funded, available, claimed, redeemed, sponsorships[] |
| GET /students/me/meals | Approved student | — | campus funded packages[] with availableCount |
| POST /vouchers/claim | Approved student | mealPackageId | voucher + raw token |
| GET /vouchers/me | Student | — | own voucher summaries, no raw tokens |
| POST /vouchers/:id/token | Claimant | id | rotated token + expiry |
| POST /vouchers/verify | Approved vendor staff | token | mealName, claimExpiresAt; read-only |
| POST /vouchers/redeem | Approved vendor staff | token; Idempotency-Key | status, redemptionId, mealName, redeemedAt |
| GET /vendors/me/dashboard | Vendor staff | vendorId if multiple memberships | authorized vendor totals, redemption history |
| GET /impact | Public | universityId optional | aggregate counts, mode |
| POST /vendors/me/meals | Vendor staff (P1) | vendorId, name, description, priceSats, capacityTotal | package |
| PATCH /admin/students/:id | Admin (P1 UI) | verificationStatus | updated summary |
| PATCH /admin/vendors/:id | Admin (P1 UI) | approved, active | updated summary |

Paths shown relative to `/api/v1`. For P0 approvals may be controlled admin seed/operations rather than UI endpoints. Lead owns shared route/types decisions.

## 2. Canonical response envelopes and types

```ts
type Mode = 'sandbox' | 'mock'; // production disabled in hackathon build
type PaymentStatus = 'creating' | 'pending' | 'settled' | 'expired' | 'failed' | 'unknown';
type VoucherStatus = 'available' | 'claimed' | 'redeemed';
type Impact = { funded: number; available: number; claimed: number; redeemed: number; mode: Mode };
type Success<T> = { data: T };
type ApiError = { error: { code: string; message: string; requestId: string } };
type Sponsorship = {
  sponsorshipId: string; mealPackageId: string; vendorId: string;
  quantity: number; unitPriceSats: number; totalSats: number;
  status: PaymentStatus; mode: Mode;
  invoice?: { bolt11: string; expiresAt: string };
  impact?: Impact;
};
type ClaimedVoucher = { voucherId: string; mealName: string; vendorName: string;
  status: 'claimed'; claimExpiresAt: string; token: string };
```

Only `claim` and `rotate token` return raw token; use POST JSON for verification so it is not placed in URL/logs. Dates ISO 8601 UTC. Provider conversion to msat happens on server.

## 3. Examples (illustrative, not executable invoices)

```http
POST /api/v1/sponsorships
Idempotency-Key: <random-uuid>
Content-Type: application/json

{"mealPackageId":"<uuid>","quantity":3}
```

```json
{"data":{"sponsorshipId":"<uuid>","mealPackageId":"<uuid>","vendorId":"<uuid>","quantity":3,"unitPriceSats":100,"totalSats":300,"status":"pending","mode":"sandbox","invoice":{"bolt11":"<provider-generated-invoice>","expiresAt":"<ISO timestamp>"}}}
```

`POST /check-payment` returns same sponsorship with settled impact only after verification. On timeout return `unknown` or `pending` with safe message; UI polls with backoff, not a new invoice. A repeated create key with same payload returns existing record; mismatched payload gives 409. A creating/unknown intent without known invoice does not expose a second payment QR. Server reconciles first.

```json
{"data":{"voucherId":"<uuid>","mealName":"Rice and stew","vendorName":"Demo campus vendor","status":"claimed","claimExpiresAt":"<ISO timestamp>","token":"<opaque-random-token>"}}
```

```json
{"data":{"status":"redeemed","redemptionId":"<uuid>","mealName":"Rice and stew","redeemedAt":"<ISO timestamp>"}}
```

## 4. Errors

| HTTP | Codes (examples) |
|---|---|
| 400 | INVALID_INPUT, INVALID_QUANTITY |
| 401 | UNAUTHENTICATED |
| 403 | FORBIDDEN, STUDENT_NOT_ELIGIBLE |
| 404 | NOT_FOUND, VOUCHER_INVALID (including wrong vendor) |
| 409 | CAPACITY_EXHAUSTED, IDEMPOTENCY_CONFLICT, NO_AVAILABLE_MEALS, DAILY_LIMIT_REACHED, ACTIVE_CLAIM_EXISTS, VOUCHER_EXPIRED, VOUCHER_ALREADY_REDEEMED |
| 429 | RATE_LIMITED |
| 503 | PAYMENT_PROVIDER_UNAVAILABLE, RECONCILIATION_REQUIRED |

Do not expose raw SQL/SDK errors. For cross-vendor token probing use generic VOUCHER_INVALID. A retry of successful redemption with same staff, key and token returns previous success; a new key on same used voucher returns 409 to authorized vendor. A verification request never changes state. Document any contract change and get all three developers to agree before merging.
