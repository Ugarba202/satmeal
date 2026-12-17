# SatsMeal — Security and Privacy Requirements

This is a threat model, not a security audit. Development uses synthetic identities, isolated test DB and sandbox wallets only. Do not accept real donations until vendor, privacy, financial and operational controls have been reviewed.

| Threat | Required protection / test |
|---|---|
| Spoofed frontend settlement | Backend independently looks up incoming invoice, amount, hash and wallet; unpaid issues zero |
| Duplicate payment processing | Unique invoice identifiers, idempotent atomic issuance; concurrent verification issues N once |
| Provider timeout/late settlement | Preserve intent and reserved stock; no second invoice automatically; reconcile authoritative state |
| Price tampering | Server snapshot and integer arithmetic; ignore client total |
| Overbooking | Lock package and reserve capacity before invoice; safe release only on proven terminal unpaid state |
| Double claim / quota race | Lock student and voucher; unique daily usage and active claim constraints |
| Duplicate redemption | Lock voucher, verify state, unique redemption record and retry key |
| Wrong vendor / role escalation | Server checks verified identity, role and membership; no user-selected admin role |
| Guessing or stolen QR | 32-byte CSPRNG token, hash, short validity, rotation, rate limits; screenshot theft remains possible |
| Privacy leak | Minimal student metadata; private eligibility; sponsor/public aggregate only |
| Direct DB/API bypass | RLS, no direct client mutation, restrict RPC grants, review server service role usage |
| Secret leakage | Server-only env, no logging wallet URI/token or auth credentials; rotate if leaked |
| CSRF and abusive traffic | Same-origin checks/CSRF, bounded requests, rate limits, no-store private data |
| Malicious vendor | Approved vendor agreements and oversight; recorded redemption not proof of consumption |

## Key and credential handling

Application receiving wallet connection should allow invoice creation and lookup, not spending. Use separate sandbox payer and vendor accounts. Never request user recovery phrases or private keys. Restrict provider config to server and bind vendor account to order. Store nonsecret vendor config identifiers in DB, secret material in managed environment. Never prefix service role, wallet URI or invoice key with NEXT_PUBLIC_. Do not paste secrets in prompts, issue descriptions, screenshots, test output or commits. Restrict preview environments and disable production mode. If secret exposed: revoke/rotate, investigate access, remove from logs and coordinate response before publishing; deleting a commit alone is insufficient.

## Server and database checks

Verify user with trusted Supabase auth API, not unverified browser session. Restrict profiles/roles from self-edit. For RPCs revoke PUBLIC/default anon/authenticated execute when not needed; grant only intended roles, fixed search_path/schema-qualified references for security definer. Service role bypasses RLS: enforce server authorization regardless. Return minimal projections. Rate-limit claim/verify/check endpoints and bound polling; no broad CORS. Use HTTPS, no raw voucher in URLs, no cache for tokens. Database atomicity is required for settlement, expiry, claim and redemption. Use DB timestamps and safe integer bounds.

## Privacy and incident handling

No real student documents, wallet recovery information, hardship records or student identity in public/demo data. Use minimal campus/eligibility fields. Audit logs record event IDs/actions and safe metadata, not token hashes or full provider payloads. Retention, deletion and privacy policy to be decided before pilot. On suspected security issue, stop affected flow, document privately, notify lead; do not disclose exploitable details in public PR. No claim of audited or production-ready software.
