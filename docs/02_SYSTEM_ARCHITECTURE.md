# 02 — System Architecture

## Architecture decision

Use one Next.js modular monolith with Supabase PostgreSQL. Do not introduce microservices for a three-person hackathon team. Keep payment-provider logic behind server-side adapters.

```mermaid
flowchart TB
  STUDENT[Student UI / iPayBTC entry point]
  MERCHANT[Merchant dashboard]
  SPONSOR[Sponsor / SatsMeal UI]
  ADMIN[Admin review UI]
  NEXT[Next.js App Router]
  AUTH[Supabase Auth + server authorization]
  DEALS[Offers and purchase service]
  PAY[Merchant payment adapter]
  REWARD[Rewards ledger + payout service]
  MEAL[SatsMeal sponsorship and voucher service]
  DB[(Supabase PostgreSQL)]
  MERCHANTW[Merchant receiving wallet]
  REWARDW[Separate reward payout wallet]
  STUDENT --> NEXT
  MERCHANT --> NEXT
  SPONSOR --> NEXT
  ADMIN --> NEXT
  NEXT --> AUTH
  NEXT --> DEALS
  NEXT --> MEAL
  DEALS --> PAY
  DEALS --> REWARD
  PAY --> MERCHANTW
  REWARD --> REWARDW
  AUTH --> DB
  DEALS --> DB
  REWARD --> DB
  MEAL --> DB
```

## Trust boundaries

- Browser: presentation and user input only. Never authoritative for price, settlement, eligibility, reward amount or redemption.
- Next.js server: validates session, role, campus membership, offer terms and idempotency.
- Supabase database: source of truth for offers, purchases, budget reservations, reward ledger and redemptions.
- Merchant wallet/provider: source of truth for incoming Lightning settlement.
- Reward payout wallet/provider: source of truth for outgoing reward payment.
- iPayBTC: intended wallet integration partner; only use documented, authorized APIs/SDKs once supplied.

## Feature modules

Suggested feature folders:

```text
src/features/
  campus-pass/
  offers/
  purchases/
  merchant-checkout/
  rewards/
  sponsored-perks/
  satsmeal/              # preserve existing SatsMeal module
src/lib/
  auth/
  supabase/
  payments/
    merchant-receiving-provider.ts
    reward-payout-provider.ts
    alby-nwc-sandbox.ts
    mock-provider.ts
src/app/
  perks/
  merchant/
  sponsor/
  student/
  vendor/                # keep if existing SatsMeal route still uses it
  api/v1/
```

Do not move existing code just to match this tree. Add new feature folders incrementally and keep old route aliases until verified.

## Service boundaries

### Offer service
Reads approved active offers; calculates final price and reward amount on the server; reserves budget and per-student capacity; creates a purchase intent.

### Merchant payment service
Creates a fixed-amount invoice using a merchant receiving account. Checks settlement against the stored payment hash, exact amount, direction, wallet context and settled state.

### Redemption service
Issues an opaque one-time token after payment; verifies it read-only; confirms fulfilment and atomically marks redeemed. QR is not a payment confirmation.

### Rewards service
Moves reserved campaign budget to spent only when purchase and fulfilment rules pass. Creates one reward-ledger entry. Handles student payout requests idempotently.

### SatsMeal service
Retains sponsorship, meal voucher claim, expiry, QR token and vendor redemption transactions from the original SatsMeal specification.

## State machines

### Purchase
`creating -> pending_payment -> paid -> completed`
Terminal/exception states: `expired`, `failed`, `unknown`, `cancelled`, `reconciliation_required`.
`completed` is set atomically with merchant fulfilment and reward issuance after independently verified payment. Cashback payout is a separate lifecycle.

### Offer redemption
`issued -> redeemed`
Alternative: `expired`, `cancelled`.

### Reward
Ledger entry: `earned -> reserved_for_payout -> paid`
Alternative: `payout_unknown`, `cancelled`. A definitively failed payout attempt returns the entry to `earned`.

Payout attempts are separate records: `creating -> pending -> paid | failed | unknown`. One attempt claims one entire ledger entry; partial/combined withdrawals are deferred. At most one active, unknown, or successful attempt may exist per entry. Unknown attempts keep the entry locked until reconciliation.

Do not collapse payment state, fulfilment state and reward payout state into one status field.

## Idempotency and atomicity

- Purchase creation requires an idempotency key and request fingerprint.
- Provider invoice creation is an external operation; persist intent before calling the provider.
- If invoice creation times out ambiguously, do not create a second invoice automatically.
- Payment settlement check can be retried safely.
- Reward budget reservation is performed in one database transaction.
- Fulfilment and reward issuance are performed atomically.
- Reward payout reserves one full ledger entry before calling the wallet; payout attempts are recorded separately.
- An ambiguous outgoing payment remains `unknown` until reconciled; never automatically pay a second time.
- QR redemption uses a unique token hash and idempotency key; concurrent scans must produce one successful redemption.

## Runtime and deployment

- Node.js runtime for payment routes.
- Server-only environment variables for NWC connections and Supabase service role.
- HTTPS required for camera scanning.
- Separate Supabase development/test projects; never use production data for hackathon testing.
- Vercel preview deployments may use isolated sandbox environment variables.
- No secrets in client bundles, logs, screenshots or Git history.
