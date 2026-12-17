# SatsMeal — iPayBTC Integration Proposal

## Objective

Give the existing iPayBTC wallet a meaningful campus welfare service, not replace its payment functionality. Proposed app entry: “Sponsor a meal” / “SatsMeal” alongside existing services. Student receives no wallet requirement; participating merchant receives direct prepayment through its configured wallet.

## MVP vs future

MVP: standalone web app, BOLT11 invoice checkout in sandbox, payment provider adapter. A compatible wallet can pay a compatible invoice in a supported real environment, but the Alby sandbox must be demonstrated using its own supported test payer. Do not imply iPayBTC can pay a sandbox invoice or has already integrated SatsMeal.

Future 1: approved service link/embedded web experience with clear ownership, authentication and origin rules. Future 2: use documented iPayBTC merchant/receiving API behind PaymentProvider, verified payment lookup and optional signed webhook triggering recheck. Future 3: authorized identity handoff using scoped short-lived tokens (not wallet secrets), merchant reconciliation, campus dashboards. Future 4: native feature and pilot expansion. These are proposed phases; no public API contract has been established.

```mermaid
flowchart LR
  I[iPayBTC app - proposed] -->|approved service link or future API| S[SatsMeal API]
  S --> A[PaymentProvider interface]
  A --> B[Alby sandbox - MVP]
  A -. future authorized adapter .-> C[iPayBTC payment services]
  S --> D[(Meal and impact ledger)]
```

## Questions to ask iPayBTC

- Is a developer sandbox available? What are allowed integration methods, authentication scopes and merchant account requirements?
- Can a vendor create a fixed-amount Lightning invoice and independently query settlement? What units, statuses, unique identifiers and expiry guarantees apply?
- Are webhook signatures, retries and reconciliation documented? Can receiving-only credentials be scoped?
- How would vendor prepayment, fees, fiat settlement, refunds and dispute management work?
- Are approved app links, SDKs, embedded experiences or account federation supported? What privacy and branding approvals are required?

## Partnership value hypothesis

New sponsorship transaction use cases, vendor onboarding, alumni engagement and measurable social impact. Validate with organizer and pilot metrics, not promised revenue. Do not use logos or claim formal partnership without permission. Maintain provider neutrality so other campus communities can adopt the product.
