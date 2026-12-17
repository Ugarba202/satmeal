# Developer 3 — Vendor, Redemption & Impact

**Branch:** `feat/vendor-redemption` from reviewed foundation on `develop`. **Tasks:** V01–V04, I02–I03, optional X01/X03. Read shared specs; coordinate with D2 on token and status semantics.

## Deliverables and sequence

1. Vendor dashboard showing own funded/available/claimed/redeemed counts and recent redemptions. Verify active approved vendor and staff membership on server.
2. Build scanner with camera permissions and manual token entry. Verify token via read-only POST; display meal and expiry only. Do not expose student identity. Require explicit confirmation of handover before redemption.
3. Implement atomic redemption RPC: lock voucher, validate correct vendor, approved student, funded sponsorship, claimed/unexpired state, matching hash; insert unique redemption and audit and mark redeemed. Clear live token; same retry key returns original result, new key/replay rejected, wrong vendor generic invalid. Do not rely on prior verification response. Test simultaneous attempts in real isolated PostgreSQL.
4. Public impact API and view computed from actual settled records, never manual fake numbers. Mode label and explanation that redemption is recorded, not proof of consumption. Optional admin approval/reconciliation UI only after core; P0 roles via controlled setup.
5. Test T13–T18 and T21 as applicable; review D2 PR; lead vendor demo and show rejected second scan.

## Owned paths

`src/app/vendor/`, `src/app/(public)/impact/`, `src/app/admin/` (P1), `src/components/vendor/`, `src/features/vouchers/redeem.ts`, `src/features/impact/`, verification/redemption/vendor/impact API routes, approved redemption migrations and tests. Coordinate shared DB and aggregate types with D1.

## Definition of done

Correct staff verifies and redeems once; verification alone does not redeem; wrong vendor/expired/invalid token rejected; simultaneous redemption yields one record; lost-response retry safe; public/sponsor impact updated without identities; camera fallback works; tests recorded.

## Copyable coding agent prompt

> Act as the SatsMeal vendor and redemption engineer. Read AGENTS.md and shared technical, DB, API and security specs. Work on feat/vendor-redemption, V01–V04. Implement authorized vendor dashboard, scanner/manual fallback, read-only verification, transactional redemption with replay and retry protection, audit and aggregate impact. Use only the agreed token/hash contract; no student identities in vendor/public responses. Test wrong vendor, expiry, same/new idempotency keys and concurrent redemption using isolated PostgreSQL. Keep admin UI and charts optional until core works. Coordinate with Developer 2 and lead. Report actual results, limitations and PR draft; no commit/push without approval.
