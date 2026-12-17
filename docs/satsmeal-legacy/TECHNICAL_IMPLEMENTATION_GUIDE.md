# SatsMeal — Technical Implementation Guide

**Version:** 1.0  
**Date:** 17 December 2026  
**Status:** Proposed source of truth for implementation  
**Related:** [Foundation](PROJECT_FOUNDATION.md), [SRS](SRS.md), [Database](DATABASE.md), [API](API_CONTRACTS.md), [Task board](../tasks/TASK_BOARD.md).

This guide follows the organization of the supplied Reliq implementation example, adapted to SatsMeal. It is a blueprint for humans and coding agents, not an implementation or security audit. Where details conflict, the shared database and API contracts govern; propose changes through the lead.

## Contents

1. Goals and constraints
2. High-level architecture
3. Technology stack
4. Directory structure
5. Core components
6. Data flows
7. UI structure and example screens
8. Use cases
9. Security and credentials
10. Intermittent connectivity
11. Accessibility and localization
12. Testing strategy
13. Implementation phases
14. Risks and mitigations
15. Appendix and references

## 1. Goals and constraints

Deliver a demonstrable mobile-first web app within the permitted event window. One confirmed sandbox payment creates the correct number of funded meals at an approved vendor; an eligible student claims one; staff redeem it once; replay fails; sponsor sees aggregate impact. Keep student identity private. No custodial SatsMeal balances, automated payouts, real funds, student documents or undocumented iPayBTC endpoints. A sandbox scenario is not evidence of mainnet settlement. One seeded campus/vendor is sufficient for P0; feature expansion is optional.

## 2. High-level architecture

```mermaid
flowchart TB
    S[Sponsor web portal] --> UI[Next.js App Router]
    ST[Student web portal] --> UI
    V[Vendor web portal] --> UI
    A[Admin / controlled approval] --> UI
    UI --> API[Route handlers / auth guard]
    API --> PAY[Sponsorship + payment service]
    API --> VCH[Voucher claim + redemption service]
    API --> IMP[Impact queries]
    PAY --> NWC[Payment provider adapter]
    NWC --> W[Vendor sandbox receiving wallet]
    P[Payer sandbox wallet] --> W
    PAY --> DB[(Supabase PostgreSQL)]
    VCH --> DB
    IMP --> DB
    API --> AUTH[Supabase Auth]
```

Provider is authority for invoice settlement; database is authority for entitlements, capacity, authorization and redemption. Browser is never authoritative. Use a modular monolith; avoid separate services and microservices for a short competition. Keep external API calls outside DB transactions and persist intent before network calls. Use server route handlers with Node runtime; privileged credentials stay server-only. Keep all payment and voucher writes in controlled transactions.

## 3. Technology stack

| Layer | Recommended | Notes |
|---|---|---|
| UI | Next.js App Router + React + TypeScript | Responsive and one deployable app |
| Styling | Tailwind + shadcn/ui (optional) + Lucide | Shared tokens; minimal dependencies |
| Runtime | Node.js 22 if compatible | Pin agreed version; use npm lockfile |
| Backend | Next.js Route Handlers, Zod | Validate input and output projections |
| DB | Supabase PostgreSQL | Atomic RPCs, constraints, locks |
| Auth | Supabase Auth with server-side verified user | Roles in controlled DB membership, not editable metadata |
| Lightning | Alby NWC developer sandbox; @getalby/sdk after checking installed API | Use receive/lookup-only credentials when possible |
| Fallback | LNbits adapter if tested; isolated mock | Never disguise mocks as payments |
| QR | qrcode + @zxing/browser | Manual entry fallback; HTTPS for camera |
| Testing | Vitest, real test DB, Playwright | Concurrency tests require PostgreSQL |
| Deployment | Vercel + separate Supabase sandbox project | No production secrets; preview isolated |
| CI | GitHub Actions | npm ci, lint, types, tests, build |

TypeScript end to end. SQL for transactional operations. No custom cryptography, blockchain, token, or Rust/Flutter dependency for the MVP. Add packages only when needed. Check current package docs and lock versions rather than hallucinating method names.

## 4. Directory structure

```text
satsmeal/
  README.md                 # This kit's entry point
  AGENTS.md
  CONTRIBUTING.md
  .env.example
  .github/
    pull_request_template.md
    workflows/ci.yml        # Implement during foundation
  docs/                     # All specs, security, integration, demo
  tasks/                    # Task board and owner instructions
  public/images/            # Licensed, consented imagery
  src/
    app/
      (public)/page.tsx
      (public)/impact/page.tsx
      (auth)/login/page.tsx
      sponsor/page.tsx
      sponsor/[id]/page.tsx
      student/page.tsx
      student/voucher/[id]/page.tsx
      vendor/page.tsx
      vendor/redeem/page.tsx
      admin/page.tsx
      api/v1/               # See API_CONTRACTS.md
      layout.tsx
      globals.css
    components/{ui,shared,sponsor,student,vendor}/
    features/
      sponsorship/{service,repository,validation}.ts
      vouchers/{claim,token,redeem,repository}.ts
      impact/{service,repository}.ts
      catalog/
    lib/
      auth/
      supabase/
      payments/{provider,alby,mock}.ts
    types/contracts.ts
    locales/{en,ha}.json
  supabase/
    migrations/             # Lead owns schema and numbering
    seed.sql                # Synthetic catalog only
    tests/
  tests/{unit,integration,e2e}/
```

Paths are planned, not generated. One feature may add files under its domain; lead approves shared schema/contracts changes. Avoid everyone editing root layout or package files at once.

## 5. Core components deep dive

### 5.1 Auth and authorization

Server resolves verified auth user, active profile and campus/vendor membership. Public reads return projections only. Demo sponsor, student, vendor and admin accounts created via authorized setup; no passwords in repo. Student eligibility and vendor approval are trusted administrative operations. Server-only access to privileged SQL functions; revoke default public/anon/authenticated execution where inappropriate. See SECURITY.md.

### 5.2 Catalog and capacity

Catalog lists active approved vendors and packages. Server validates quantity 1–100 (configurable), price snapshot, capacity and campus. Fixed illustrative satoshi prices for demo; no fiat oracle needed. Capacity has unsold, reserved and funded quantities; every sponsorship reserves before invoice creation. Unknown invoice creation/settlement does not free capacity automatically. Student reservation expiry affects only funded availability.

### 5.3 Payment provider abstraction

Conceptual app contract (not an SDK signature):

```ts
export interface PaymentProvider {
  createInvoice(input: {
    sponsorshipId: string; vendorId: string;
    amountSats: number; expirySeconds: number;
  }): Promise<{ providerInvoiceId: string; paymentHash: string;
    bolt11: string; expiresAt: string }>;
  getPaymentStatus(input: {
    vendorId: string; providerInvoiceId: string; paymentHash: string;
  }): Promise<{ paymentHash: string; amountMsats: number;
    direction: 'incoming' | 'outgoing';
    status: 'pending' | 'settled' | 'expired' | 'failed' | 'unknown';
    settledAt?: string }>;
}
```

Bind the adapter to the intended vendor wallet; never trust vendor credentials or provider IDs supplied by the browser. Use NWC `make_invoice` and `lookup_invoice` through the installed SDK; inspect its actual method signatures. NIP-47 uses millisatoshis; check safe integer and bounds before multiplying by 1000. Verify incoming transaction, exact expected msats, stored payment hash, receiving wallet context and settled state/time. No client-supplied settlement or status. No `pay_invoice` capability on application receiving connection. Payer sandbox wallet is separate.

State sequence: `creating` → `pending` → `settled`; `unknown` for uncertain provider outcomes; `expired`/`failed` only after authoritative evidence and safe capacity release. If a provider cannot guarantee no late settlement, keep reservation and reconcile. An invoice creation timeout may have created an invoice; do not automatically issue another. For MVP manual reconciliation of ambiguous cases is acceptable if documented and visible. Settlement writes issue exactly N voucher rows inside one transaction. Repeat settlement returns existing records. Do not publish raw provider responses or credentials.

### 5.4 Voucher engine

Available funded entitlement → claimed with student and expiry → redeemed. Expired claim → available, clears student/token and invalidates old QR. Use cryptographic random 32-byte base64url token and SHA-256 hash; never store raw token. Return raw token only in authenticated claim/rotate response, `Cache-Control: no-store`. Manual entry uses same token. QR contains opaque token, not student identity, wallet address or public URL query string.

Atomic claim locks per-student quota and chosen voucher; validates eligibility, campus, active claim and daily usage. Rotate only while unexpired and owned by claimant. Verification is read-only. Redemption locks voucher, rechecks all invariants and writes unique redemption/audit row. Vendor confirms actual handover; recorded redemption does not independently prove food was served.

### 5.5 Impact and administration

Read counts from vouchers associated with settled sponsorships. Expose funded, available, claimed, redeemed; sponsor only own purchases. No public identities, raw tokens, receipts containing private provider data or student hardship. Controlled seeded approvals suffice for P0. Admin UI and audit/reconciliation screens are P1; no deletion of financial history.

## 6. Data flows and communication

### 6.1 Sponsor to funded meals

```mermaid
sequenceDiagram
  actor S as Sponsor
  participant A as API
  participant D as PostgreSQL
  participant W as Vendor wallet adapter
  S->>A: POST sponsorship (package, quantity, idempotency key)
  A->>D: Reserve capacity + create intent atomically
  A->>W: Create fixed-amount invoice
  W-->>A: Invoice + payment hash
  A->>D: Persist invoice binding
  A-->>S: QR + expiry + pending status
  Note over S,W: Separate sandbox payer pays invoice
  S->>A: POST check-payment
  A->>W: Lookup stored invoice in correct wallet
  W-->>A: Independently verified settlement or pending/unknown
  A->>D: On settled: lock purchase, issue N vouchers once
  A-->>S: Receipt and funded count
```

### 6.2 Student claim and merchant redemption

```mermaid
sequenceDiagram
  actor ST as Student
  actor V as Vendor staff
  participant A as API
  participant D as PostgreSQL
  ST->>A: Claim funded package
  A->>D: Lock quota and eligible available voucher
  D-->>A: Claimed voucher + stored token hash
  A-->>ST: One-time token / QR
  V->>A: Verify token (no mutation)
  A-->>V: Valid meal or safe error
  Note over ST,V: Vendor prepares/hands over meal
  V->>A: Redeem token + retry key
  A->>D: Lock, recheck, insert unique redemption + audit
  A-->>V: Success or already redeemed
```

### 6.3 State transitions

```mermaid
stateDiagram-v2
  [*] --> Available: verified settlement
  Available --> Claimed: eligible student claim
  Claimed --> Available: expire and release
  Claimed --> Redeemed: authorized vendor confirms
  Redeemed --> [*]
```

Never create vouchers from unpaid sponsorships or use a timer as payment confirmation.

## 7. UI structure and example screens

```text
Sponsor                      Student                     Vendor
+---------------------+      +--------------------+      +--------------------+
| Sponsor a meal      |      | Find a meal        |      | Vendor dashboard   |
| ABU / Demo vendor   |      | Your campus        |      | Funded / redeemed  |
| Meal x quantity     |      | Available meals    |      | [Scan QR]          |
| Total in sats       |      | [Claim meal]       |      | [Enter code]       |
| [Pay with Lightning]|      | My voucher [QR]    |      | Verify -> confirm  |
| Pending / receipt   |      | Expiration         |      | Success / rejected |
+---------------------+      +--------------------+      +--------------------+
```

See UI_UX.md for copy, routes, component ownership, states and accessibility. Show 3 funded, 1 redeemed only as illustrative demo data after the records exist.

## 8. Use case scenarios

- Sponsor: selects package, pays sandbox invoice, reloads pending checkout, gets verified receipt. A retry must not produce duplicate vouchers.
- Student: approved at correct campus, sees funded pool, claims, rotates token on reload, receives QR. Unapproved or wrong campus cannot claim.
- Vendor: correct staff verifies QR, confirms redemption; scanning same code twice fails. Wrong vendor denied.
- Admin: reviews exception, does not manually mark payment settled without provider evidence. Pilot dispute handled by policy, not hidden app state.

## 9. Security and key management

Use least-privilege vendor receive/lookup connection, environment secrets only, separate payer wallet. No real funds. Server-side roles, explicit RLS, restricted transactional RPCs; token hashes, no raw tokens in logs. Safe integer money and locked transaction operations. See SECURITY.md for threat model and DB guide for invariants.

## 10. Intermittent connectivity

Cache only public catalog if needed. Pending checkout resumes from sponsorship ID and queries authoritative status. On network outage show pending/unknown, not success. No offline claim or redemption; vendor must receive verified online response before treating voucher as redeemed. If response lost after success, same retry key returns original result; a new scan is rejected as duplicate. Avoid auto-retrying invoice creation after ambiguous timeout. No service worker needed for P0.

## 11. Accessibility and language

Mobile-first at 360px and desktop. Target 44px controls, labels, focus, readable contrast and status text. QR manual fallback. English first; Hausa student instructions P1 reviewed by fluent speaker. No AI-generated testimonials, fabricated partners or coercive student photos. Support reduced motion.

## 12. Testing strategy

Unit tests for amounts, mappings and token generation. Real PostgreSQL integration tests for atomic settlement, concurrent claim and replay. Browser test for sponsor → student → vendor → impact. Negative authorization and privacy tests. Separate sandbox smoke test with real provider test accounts. See TESTING_DEPLOYMENT.md for commands and release gates. No tests have been run yet because this is a documentation kit.

## 13. Implementation phases (parallel after foundation)

| Phase | Deliverables | Exit criteria |
|---|---|---|
| 0 — rules & contract | Confirm permitted start, assign owners, align specs | Everyone agrees on contract and branch |
| 1 — foundation | App, lockfile, shared shell, auth, initial schema, fixtures, env, CI | All 3 can run same app and isolated DB; catalog responds |
| 2A — sponsor (Dev 1) | Catalog checkout, adapter, verified settlement, issuance, receipt | Sandbox payment issues N exactly once |
| 2B — student (Dev 2) | Eligibility, meal listing, claim, token, expiry | Last voucher concurrency test passes |
| 2C — vendor (Dev 3) | Verify/redeem, QR/manual entry, impact | Correct vendor redeems; repeat and wrong vendor denied |
| 3 — integration | Merge and deploy, test all roles and state transitions | Complete live sandbox flow; no secrets exposed |
| 4 — demo/polish | UI, pitch, backup recording, P1 only if stable | Rehearsed 3-minute story, documented limits |

Assume a six-hour session only for planning; official duration unknown. Suggested: 0–0.5h foundation; 0.5–3.5h parallel; 3.5–5h integration; 5–6h release/demo. If two hours, cut admin UI, multi-campus, charts, localization and self-service onboarding; preserve real flow, auth, security and basic tests. Do not skip correctness to add polish.

## 14. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Sandbox unavailable | Test provider early when allowed; use clearly labeled isolated mock if necessary; no claims of real Lightning execution |
| Ambiguous provider response | Preserve intent, reserved capacity and reconciliation status; no duplicate invoice |
| Double issuance/claim/redeem | SQL locks + constraints + concurrency tests |
| QR theft | Short validity, rotate, private display, online authorized vendor; screenshot theft not eliminated |
| Vendor fails to serve meal | Pre-approved agreements and dispute path before pilot; not solved by Lightning |
| Student privacy/eligibility | Minimal metadata and private approvals; no public identities |
| Scope/time | P0 gates, parallel ownership, cut P1 |
| iPayBTC API unavailable | Standards-based checkout; document proposed adapter; no fictional API |

## 15. Appendix: reference material and decisions

- Alby developer sandbox: https://guides.getalby.com/developer-guide/developer-guide/developer-sandbox ; https://sandbox.albylabs.com/
- NIP-47: https://github.com/nostr-protocol/nips/blob/master/47.md
- Alby SDK: https://github.com/getAlby/js-sdk (inspect installed version and examples)
- BOLT11: https://github.com/lightning/bolts/blob/master/11-payment-encoding.md
- Supabase functions: https://supabase.com/docs/guides/database/functions
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Next.js: https://nextjs.org/docs
- PostgreSQL locking: https://www.postgresql.org/docs/current/explicit-locking.html

The Alby sandbox guide, NIP-47 and Supabase database/RLS docs were checked while preparing this kit. The team still must verify installed library versions, actual sandbox account capabilities, deployment compatibility and iPayBTC authorization. No repository was created or implementation performed.
