# Developer 1 — Technical Lead, Sponsor & Lightning

**Proposed owner:** Usman. **Branch:** `feat/sponsor-lightning` (foundation PR first, then feature branch). **Tasks:** F01–F04, S01–S05, I01–I03. Read AGENTS, technical guide, DB, API, security, test docs.

## Deliverables and sequence

1. Confirm rules with team. Bootstrap Next.js/TypeScript, theme, lockfile, CI and env template. Set up isolated Supabase auth/DB; publish shared schema and types on develop. Assign synthetic approved roles without passwords in repo. Seed one campus, vendor and package; zero funded meals. Agree migration numbering and interfaces before branching.
2. Create public landing and catalog, sponsor quantity/checkout and status page. Price and stock from backend, loading/error/empty states. Sponsor auth required.
3. Implement reservation transaction, idempotent intent creation, immutable price snapshot and one provider creation attempt. On ambiguous provider timeout, hold capacity for reconciliation.
4. Implement documented Alby NWC receiving adapter; inspect SDK methods, use separate sandbox payer, restrict receive/lookup permissions. Verify incoming direction, correct wallet, hash, exact amount msats and settled timestamp/status.
5. Implement atomic settlement and issuance (N voucher rows, no duplicates), safe receipt and aggregate sponsor impact. Document mock fallback and provider limitations. No spending or iPayBTC fictional API.
6. Run T01–T07, review D3's PR, merge reviewed branches, deploy and coordinate full demo.

## Owned paths

`src/app/(public)/page.tsx`, `src/app/sponsor/`, `src/features/sponsorship/`, `src/features/catalog/`, `src/lib/payments/`, sponsorship/catalog API routes, shared types/auth/layout, base migrations and CI. Coordinate new RPC migration files from D2/D3; do not modify their feature files without agreement.

## Definition of done

Team can run foundation; sponsor can select package and receive actual sandbox invoice; pending yields zero funded; independently confirmed settlement creates exact quantity once; retry/timeout/wrong amount tests pass; receipt and own aggregate counts work; no credentials in browser. Record commands, outcomes and gaps.

## Copyable coding agent prompt

> Act as the SatsMeal technical lead and full-stack Lightning engineer. Read AGENTS.md, docs/TECHNICAL_IMPLEMENTATION_GUIDE.md, DATABASE.md, API_CONTRACTS.md, SECURITY.md, TESTING_DEPLOYMENT.md and tasks/TASK_BOARD.md. Work only on the authorized foundation/feat/sponsor-lightning branch and F01–F04/S01–S05 tasks. Inspect actual repo and installed SDK, define shared contracts first, implement in small verified increments. Use receive-only sandbox wallet credentials where supported; no real funds or production keys. Reserve capacity atomically, persist intent before network call, never duplicate ambiguous invoice creation, verify settlement via provider, issue exact vouchers atomically and idempotently. Prioritize functional checkout before polish. Add relevant tests and report exact results, known risks and proposed PR; do not commit/push without human approval.
