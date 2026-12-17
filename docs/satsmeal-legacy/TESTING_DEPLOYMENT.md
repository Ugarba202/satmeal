# SatsMeal — Testing, Deployment and Release

No application or tests are implemented by this kit. The team must record actual results; no invented output. Configure scripts before claiming commands work.

## Test matrix

| ID | Case | Expected | Owner |
|---|---|---|---|
| T01 | Valid quantity; negative/overflow/price tamper | Correct server total or rejection | D1 |
| T02 | Unpaid invoice / false client success | Zero funded | D1 |
| T03 | Correct settled incoming invoice | Exactly N funded | D1 |
| T04 | Wrong hash, amount, wallet, direction | No issuance | D1 |
| T05 | Simultaneous settle/retries | N, not 2N | D1 |
| T06 | Create timeout / unknown settlement | Capacity held, no duplicate invoice | D1 |
| T07 | Capacity race | No overbooking | D1 |
| T08 | Student ineligible/wrong campus | Rejected | D2 |
| T09 | Two students claim last voucher | Exactly one success | D2 |
| T10 | Same student concurrent claim / quota | One claim, daily limit | D2 |
| T11 | Expire then reissue | Stock restored, old token invalid, quota retained | D2 |
| T12 | Token rotation and ownership | Old token rejected; unauthorized rotation denied | D2 |
| T13 | Correct vendor verify | Read-only; no redemption | D3 |
| T14 | Wrong vendor, expired, malformed token | No redemption | D3 |
| T15 | Valid redeem / same retry key / new key replay | One record, same retry result, new scan rejected | D3 |
| T16 | Concurrent redeem | One record | D3 |
| T17 | Sponsor/private role access attempts | No student identity or privilege bypass | All |
| T18 | Public aggregate after redemption | Funded=available+claimed+redeemed | D3 |
| T19 | Browser full sandbox flow | Payment → voucher → redemption → impact | All |
| T20 | Mobile, camera denied, network loss | Manual fallback, safe status, no false success | All |
| T21 | Direct client/RPC unauthorized access | Denied, no DB mutation | All |

## Test levels

Unit: Zod validation, amount conversions, provider mapping, token generation. Integration: actual isolated PostgreSQL DB and migrations, parallel requests with separate connections; do not use a mock to prove locks. E2E: Playwright on sandbox/mock explicitly labeled; a separate provider smoke test proves actual sandbox integration. Test synthetic records only. Keep provider credentials outside CI logs. Browser QA at 360px/desktop, keyboard, camera denial, offline/timeout. Run DB tests on isolated branch/local DB, not shared or production data.

## Suggested scripts and CI

Configure `npm run lint` (eslint), `npm run typecheck` (tsc --noEmit), `npm run test` (vitest run), `npm run test:e2e` (playwright test), `npm run build`. `npm ci` must install pinned lockfile. GitHub Actions on PR: checkout, agreed Node version, npm ci, lint/typecheck/unit/build; integration/E2E jobs use disposable DB and synthetic env where available. No production secrets in pull requests. Record skipped tests and reason. Do not interpret green unit tests as DB concurrency verification.

## Supabase and Vercel setup

1. Create authorized nonproduction Supabase project or local CLI stack. Apply reviewed migrations; create demo auth users through authorized admin/seed workflow. Never commit passwords. Seed catalog and approvals; avoid seeded funded data in real sandbox demo.
2. Copy `.env.example` to `.env.local` and configure server secrets. Smoke test catalog, auth and NWC create/lookup with separate sandbox payer. Confirm mode is sandbox.
3. Import repository into Vercel. Set Node runtime/environment variables, preview access protection, approved Supabase auth redirect URL and app URL. Use separate preview/test data; camera requires HTTPS. Do not expose mocks as production public checkout.
4. Deploy integrated branch, run full demo on hosted URL, verify DB records and test output. If deploying fails, use local demo with explicit limitations.
5. Before main merge, review secrets (`git diff --cached`, check ignored env), auth boundaries, concurrency, mode labels, receipt and replay. Tag release only with human approval.

## Release gate

P0 complete, tests T01–T18 and T21 run or explicit blockers recorded; never call untested money/authorization safe. T19 and T20 manually rehearsed on intended demo environment. No critical unresolved integrity/security bug. Record commit SHA, actual test commands/results, demo mode, known issues and exact deployment URL only after successful deployment. If payment integration fails, clearly use isolated mock and disclose. No mainnet or production launch.
