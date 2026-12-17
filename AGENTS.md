# SatsPerks — Shared Coding-Agent Instructions

Read `README.md`, `RENAME_GUIDE.md`, relevant `docs/` files, your assigned task, current code, migrations and tests before changing anything.

## Product truth

- SatsPerks is the parent student rewards feature.
- CampusPass is student membership/eligibility.
- Campus Deals are merchant offers.
- Sats Cashback is the merchant-/sponsor-funded rewards engine.
- Sponsored Perks includes essential-service vouchers.
- SatsMeal remains a retained meal sponsorship and voucher module.
- Do not delete or casually rewrite SatsMeal code, docs, tables or migrations.
- Do not claim an official iPayBTC partnership, API integration or production wallet access unless confirmed by iPayBTC.

## Engineering rules

- Inspect the actual repository and installed dependency versions before coding.
- Strict TypeScript; small, maintainable changes.
- No invented SDK methods, API routes, webhooks, payment results or test results.
- Shared DB/API contracts in `docs/` govern. Propose contract changes to the lead before editing.
- One Next.js modular monolith; no unnecessary microservices.
- Server validates identity, role, student eligibility and merchant membership.
- RLS plus server-side authorization. Service-role access does not remove the need for authorization checks.
- Keep wallet connection strings and privileged keys server-only.
- Use integer satoshi amounts and explicit msat conversion with safe bounds.
- Merchant payment settlement must be independently verified from the receiving wallet/provider.
- Cashback is not earned from a browser success screen. It requires verified payment and the agreed redemption/fulfilment condition.
- Reward budgets must be reserved atomically and cannot be overspent by concurrent requests.
- Reward payout must be idempotent. An uncertain payout remains `unknown` until reconciled; never blindly retry an ambiguous payment.
- Separate merchant receiving credentials from reward payout credentials.
- Use separate sandbox wallets; no mainnet/real funds in hackathon tests.
- QR tokens are random, hashed in storage, short-lived, single-use and never placed in URLs or logs.
- SatsMeal voucher claim/redemption invariants remain in force.
- Do not introduce a custodial user balance. The rewards ledger records entitlements and payout state.
- No raw student ID documents, hardship stories, wallet secrets or raw voucher tokens in logs.
- No direct browser writes to payment, reward, role, voucher or audit state.
- Do not use offline redemption.
- No commit, push, PR, merge, destructive command or production deploy without explicit human approval.

## Definition of done

For every task report:
1. Task ID and goal.
2. Files changed.
3. Design and security decisions.
4. Tests actually run and their results.
5. Limitations and blockers.
6. Proposed PR title/body.

Do not claim an audit, production readiness, a real payment or a successful iPayBTC integration without evidence.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
