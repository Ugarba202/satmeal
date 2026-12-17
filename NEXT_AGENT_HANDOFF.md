# SatsMeal: implement the remaining work

## 1. Role
Act as a senior product engineer and UI/UX designer finishing an existing app.

## 2. Goal
Complete the last part of SatsMeal (about 20% by the project owner's split) without breaking the working demo journey.

## 3. Context
Sponsor funds meals, student claims, vendor redeems, sponsor sees impact. Read the project kit; its docs are the source of truth, especially API_CONTRACTS, DATABASE, SECURITY, IPAYBTC_INTEGRATION and TECHNICAL_IMPLEMENTATION_GUIDE.
Stack: Next.js App Router, React, TypeScript, Tailwind. State: `app/store.ts` (localStorage). Screens: `app/[[...view]]/page.tsx` and `app/more.tsx`.
Done: landing, FAQ, sponsor checkout and invoice states, student claims and QR vouchers, vendor verify/redeem with camera or manual code, impact, demo role switch, admin approval, activity log.

## 4. Acceptance criteria
### A. Backend
- Database, RLS and restricted RPCs; replace `useStore` with the `/api/v1` contracts.
- Real sign-in and server-checked roles; vendor and student approval; durable audit.
- Server pricing, capacity reservation, idempotency, provider-verified sandbox settlement, issue exactly once.
- Random hashed voucher tokens with rotation; locked claim, expiry and redeem; replay rejected.
### B. Frontend
- `/student/voucher/[id]` route and `/vendor/redeem` route.
- Loading skeletons, network failure and offline states.
- Licensed food photography, reviewed Hausa student copy, GitHub and contact links.
- Vendor package management and multi-campus catalogs.
### C. Quality
- Unit, database concurrency and end-to-end tests; browser and 360px check; accessibility pass; deployment.

## 5. Rules
- Inspect the code first and keep its conventions.
- No invented iPayBTC endpoints, partnerships, testimonials or impact figures.
- No mainnet funds or real credentials. Label sandbox and mock modes.
- No client-confirmed payment; current demo checks are bypassable and must move server-side.
- Order: database, auth, checkout, claim, redeem, admin and impact, polish, tests.
- Ask only when the files cannot settle a necessary decision.

## Deliverables
Working app, passing tests, updated README, short completion report listing anything left.
