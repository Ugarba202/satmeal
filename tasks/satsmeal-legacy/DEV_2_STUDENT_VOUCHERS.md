# Developer 2 — Student Experience & Voucher Claim Engine

**Branch:** `feat/student-vouchers` from reviewed foundation on `develop`. **Tasks:** C01–C04, I02–I03, optional X02. Read shared specs and agree any change with D1/D3.

## Deliverables and sequence

1. Build `/student`, eligibility status, campus-specific funded meal list and private voucher history. Use shared auth guard and server projections. No real documents or public student names. Use seeded funded fixture in isolated dev DB while sponsor flow is being built; never mix fixtures into sandbox demo.
2. Implement atomic claim RPC: approved profile and campus, lock student then voucher, one claim/day and one active claim, quota record, safe reservation expiry and audit. Expired entitlement returns to pool but daily quota retained. Handle simultaneous claim requests.
3. Generate 32-byte random base64url token, store SHA-256 hash, return token only to claimant. Display QR with manual copy; rotate on authorized reload, invalidate previous. Use no-store and no token in URL/logs. Expiration checked server-side, client timer only informational.
4. Add clear states for no meals, ineligible, limit reached, expired, offline and redeemed. Student never pays. Optional reviewed Hausa after P0.
5. Test T08–T12 in real isolated PostgreSQL for concurrency; review D1 PR; participate in cross-role integration and demo.

## Owned paths

`src/app/student/`, `src/components/student/`, `src/features/vouchers/claim.ts`, `token.ts`, student API routes and claim/token/list routes, agreed claim migrations, associated tests. Do not change redemption contract or shared schema without discussion.

## Definition of done

Approved student claims funded meal; wrong campus/unapproved denied; last voucher and duplicate student races safe; expired claims restore stock; old rotated code rejected; raw token visible only to claimant; responsive and usable on phone; evidence recorded.

## Copyable coding agent prompt

> Act as the SatsMeal student experience and secure voucher engineer. Read AGENTS.md and all relevant docs, especially DATABASE.md and API_CONTRACTS.md. Work on feat/student-vouchers, C01–C04. Inspect actual repo, implement student eligibility, funded discovery, atomic claim, quota, expiry, token rotation and private history. Use agreed RPCs and typed contracts; no UI-only protection, no payment requirement for students. Test concurrent claims with real isolated PostgreSQL, invalid roles and expiry. Coordinate schema changes with lead and redemption semantics with Developer 3. Prioritize working claim/QR over polish. Report actual commands/results and gaps; do not commit/push without approval.
