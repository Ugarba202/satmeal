# Contributing to SatsPerks

## Branch strategy

- `main`: stable competition/release branch.
- `develop`: integration branch.
- `feat/student-campuspass`: student experience.
- `feat/merchant-offers`: merchant and redemption experience.
- `feat/payments-rewards`: checkout, payment verification and rewards engine.

Keep existing branch names if work has already started. Do not rename shared branches without team agreement.

## Ownership

- Lead: shared architecture, auth, database contracts, payment adapters, reward ledger and integration.
- Student developer: CampusPass, offer discovery, student purchase experience, rewards history and reward claim UI.
- Merchant developer: merchant onboarding/dashboard, offer management, QR verification/redemption and SatsMeal vendor workflow.
- SatsMeal sponsor/student flows remain in the retained module and should be coordinated with the original task ownership.

## Workflow

1. Confirm task and acceptance criteria.
2. Pull latest `develop`.
3. Work only on your assigned branch.
4. Do not edit shared migrations/API contracts without agreement.
5. Add tests for success, failure, authorization and retry/concurrency behavior.
6. Run lint, typecheck, tests and build that exist in the repo.
7. Open a PR to `develop`; include screenshots and actual test results.
8. Review another developer's work.
9. Merge only after approval and integration checks.

## Safety

Never commit `.env.local`, wallet connection strings, API tokens, student identity documents or raw QR tokens. Do not use mainnet funds for the demo. A mock payment must be labelled mock.
