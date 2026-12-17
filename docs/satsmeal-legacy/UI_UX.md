# SatsMeal — UI/UX Design Specification

## Brand and visual direction

Human-centered, warm and trustworthy. Forest green #174D36 (primary), Bitcoin orange #F7931A (accent), cream #FAF7F0 (background), white #FFFFFF, charcoal #17231C (text), soft border #DCE5DB. Use dark text on orange where contrast requires. Inter or Manrope; 16px body, fluid headings. Avoid excessive gradients, glass and dashboard clutter. Use licensed authentic food photography, not unconsented student images or fabricated testimonials. Design references: World Central Kitchen, ShareTheMeal and charity: water for storytelling, not imitation.

## Public landing page (`/`)

Header: SatsMeal wordmark, How it works, Impact, Sign in, Sponsor a meal. Mobile menu simple. Hero: “A small payment. A full plate. A brighter future.” Copy: “Sponsor a meal for a university student using Bitcoin. Track your impact without exposing their identity.” CTAs Sponsor a meal / Find a meal. Photo of a locally relevant meal. Below: actual funded/redeemed counts (zero or labeled sandbox), 3-step process, approved campus/vendor cards, Why Lightning (global wallet-compatible payments and small transfers; not guaranteed free or instant), accountability and privacy explanation, proposed iPayBTC integration (not official partnership), FAQ and footer with GitHub/privacy/contact. Do not claim food delivery independently verified.

## Page-level spec

| Route | Main components | States and behavior | Owner |
|---|---|---|---|
| /login | Email/password or approved demo sign-in, role redirect | Invalid credentials, session expired; never allow role escalation | Dev 1 shared |
| /sponsor | Campus/vendor selector, package cards, quantity stepper, total, checkout | Loading, empty catalog, capacity error; preview price, authoritative server total | Dev 1 |
| /sponsor/[id] | Invoice QR, copy button, expiry, pending status, receipt and counts | Creating, pending, unknown, expired, settled; resume after refresh, no fake success | Dev 1 |
| /student | Eligibility banner, funded meal cards, claim button, My vouchers | Pending approval, no meals, claim limit, expired, offline | Dev 2 |
| /student/voucher/[id] | Meal name, vendor, expiry, large QR, copy code, instructions | QR rotates on authorized refresh; invalidated/expired/redemption states; private no-store | Dev 2 |
| /vendor | Funded/available/claimed/redeemed counts, scan CTA, recent redemptions | Empty, loading, suspended, network error | Dev 3 |
| /vendor/redeem | Scanner or paste code, verify result, confirm handover | Camera denied → manual; valid → confirmation; expired/invalid/replayed → explicit rejection | Dev 3 |
| /impact | Aggregate totals, campus filter, explanation of recorded redemption | Sandbox label, no identities, zero state | Dev 3 |
| /admin | Approval/reconciliation review (P1) | Read-only status if no time; controlled approvals in P0 | Dev 3 with lead |

## Example UI text

Checkout: “Sponsor 3 meals • 300 test sats”; “Waiting for payment confirmation”; “We couldn't confirm this invoice yet. Check again — do not pay a new invoice.” Settled: “3 meal entitlements funded.” Student: “Your meal is already paid for. Show this code to the vendor before it expires.” Vendor: “Valid voucher — confirm only when you hand over the meal.” Replay: “This voucher has already been redeemed.” Impact: “Recorded redemptions are confirmations by participating vendors, not independently verified consumption.”

## Shared components and design ownership

Dev 1 owns global layout, theme, navbar, button, card, input, status and skeleton components. Dev 2/3 own domain-specific views; no unsolicited shared CSS edits. Use consistent loading, error, empty and success components. Responsive 360px, 768px, desktop; keyboard and visible focus; labels and accessible status announcements; target 44px tap area; no color-only validation; reduced motion. QR scanner must work over HTTPS; manual code fallback always available. No animations delaying critical actions. Hausa student copy optional after core, reviewed by fluent speaker. Never use student names in public cards.
