# SatsPerks Frontend Backend Integration Handoff

## Current boundary

The frontend currently uses fixture data and browser-local demonstration state. It does not call an API, authenticate a user, access Supabase, generate or decode a Lightning invoice, verify provider settlement, send a payout, or issue a real redemption token. Frontend screens are not evidence of payment, eligibility, fulfilment, or production readiness.

## Existing contract to implement against

Use the proposed v1 contracts in `docs/04_API_CONTRACTS.md`. Public/student routes cover campuses, offers, CampusPass, purchases, payment checks, redemptions, rewards and payout attempts. Merchant routes cover dashboard, offers, submission and redemptions. Retained SatsMeal routes remain separately defined by the existing kit and must not be repurposed as cashback purchase routes.

The UI does not add API route handlers. Adapt `src/data/repositories/mock-perks-repository.ts` behind the existing repository contract in `src/types/frontend.ts` to server-backed implementations. Keep server authorization in every private operation, regardless of RLS or service-role use.

## Suggested integration order

1. Add verified server-side session and role/membership checks for student, merchant, sponsor and admin route groups. UI role selection is demonstration-only.
2. Replace public campus/offer fixtures with approved server data. Enforce CampusPass eligibility and merchant membership on the server.
3. Implement purchase intent creation using server-calculated prices and `Idempotency-Key`; independently verify settlement from the receiving provider before marking paid.
4. Implement merchant redemption verification and fulfilment with short-lived, random, hashed, single-use tokens; enforce atomic use and idempotency.
5. Reserve reward budget atomically, issue entitlements only after verified payment plus the agreed fulfilment condition, and pay idempotently. Keep ambiguous payouts `unknown` until reconciliation; never blindly retry.
6. Integrate SatsMeal against its retained routes/invariants, including claim limits, expiry/restock, hashed short-lived tokens and one-time redemption. No offline redemption.
7. Add sponsor funding, aggregate impact, and admin review using authenticated service operations and audit events without exposing identity or raw token data.

## Security and data requirements

- Keep wallet connection strings, service keys, invoices, and provider credentials server-only. Separate merchant receiving credentials from reward payout credentials.
- Do not add a custodial student balance. The reward ledger records entitlement and payout state.
- Use integer satoshis with safe bounds and explicit msat conversion.
- Validate request input server-side (Zod per contract); never trust client price, role, identity, merchant, reward amount, or settlement result.
- Apply RLS and server authorization; service-role access does not replace authorization.
- Do not log raw student ID documents, hardship stories, secrets, invoice strings, or raw voucher tokens.
- Keep sandbox wallets separate; tests must not use mainnet or real funds.

## Environment

`.env.example` lists `NEXT_PUBLIC_APP_URL`, `APP_ENV`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PAYMENT_PROVIDER`, `PAYMENT_MODE`, `MERCHANT_NWC_URL`, `ALBY_VENDOR_NWC_URL`, `REWARD_PAYOUT_NWC_URL`, `LNBITS_BASE_URL`, and `LNBITS_INVOICE_KEY`. The current frontend does not read these values. Any privileged/payment variables must only be loaded by server modules; do not expose them through `NEXT_PUBLIC_` names.

## Screens to replace from fixtures

The mock repository and `src/data/mock/fixtures.ts` currently supply offer, purchase, payment, reward and SatsMeal samples. Auth/onboarding forms, merchant offer CRUD, admin review, sponsor funding, payout, and redemption are UI demonstrations. Their controls should be wired only to the documented server operations after the authorization and idempotency rules above are implemented.

## Integration acceptance

Before enabling real flows, add contract tests for authorization, atomic budget reservation, payment verification and amount matching, fulfilment idempotency/replay rejection, SatsMeal expiry/daily limits, payout unknown reconciliation, and safe logging. Add E2E tests using isolated sandbox wallets and synthetic identities. Verify deployed RLS policies and role checks separately; frontend tests cannot establish them.
