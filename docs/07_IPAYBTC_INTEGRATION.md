# 07 — iPayBTC Integration Proposal

## Product fit

iPayBTC publicly describes Bitcoin and Lightning wallet functionality and services including on-chain transactions, Lightning payments, value-added services, a satoshi converter and P2P. Its public site also describes Bitcoin education and campaigns.

Sources:
- https://www.ipaybtc.app/
- https://www.ipaybtc.app/services
- https://www.ipaybtc.app/faq

SatsPerks is proposed as a complementary student rewards and merchant-activity feature. It should not replace the existing wallet, education, converter or VAS features.

## Proposed native experience

Add a **SatsPerks** entry in the iPayBTC application.

The feature can:
- identify eligible student users through an approved account/identity handoff;
- display campus offers;
- initiate payment to a merchant Lightning invoice through the existing wallet;
- receive a trusted payment result or query a documented merchant/provider status;
- show cashback and sponsored-perk history;
- deliver rewards to the student's iPayBTC wallet using an approved credit/payout method.

## Integration phases

### Phase 1 — Hackathon prototype
- Standalone responsive web prototype.
- Alby/NWC sandbox provider adapters.
- Test merchant receiving wallet and separate reward payout wallet.
- No production account credentials.
- Show the intended iPayBTC integration boundary clearly.

### Phase 2 — Approved pilot
- iPayBTC provides a documented API/SDK, deep link or embedded experience.
- Agree authentication and user/account linking.
- Agree payment creation, invoice payment, settlement verification and payout methods.
- Confirm webhook signature, replay protection, idempotency and reconciliation.
- Agree merchant onboarding, fees, refund/dispute and compliance responsibilities.

### Phase 3 — Native feature
- SatsPerks becomes an approved in-app feature.
- iPayBTC wallet handles student payments.
- Merchant checkout and cashback use supported payment services.
- Campaign budgets and payout reporting are reconciled with iPayBTC.
- Roll out campus by campus.

## Questions for iPayBTC

1. Is there a developer sandbox or partner API?
2. Is there a supported SDK, deep link, embedded webview or app-to-app checkout?
3. Can the app initiate payment of a BOLT11 invoice and return a signed/authoritative result?
4. Can a merchant generate an invoice and query settlement using a supported API?
5. Are signed webhooks available? What are retry and event-id semantics?
6. Can the platform credit sats to a user's wallet or pay a Lightning invoice on the user's behalf?
7. Can merchant wallet connections be scoped and limited?
8. What are fees, minimums, limits, compliance and dispute rules?
9. Can student membership status be shared through scoped short-lived tokens without exposing unnecessary personal data?
10. What branding and partnership approvals are required?

## Integration rule

No undocumented iPayBTC endpoint, SDK method, webhook or authentication flow may be fabricated. Until iPayBTC confirms an integration method, describe the work as **iPayBTC-ready prototype** or **proposed integration**, not an already integrated production feature.

## Proposed adapter boundary

```ts
interface WalletIntegration {
  createPaymentRequest(input: { purchaseId: string; amountSats: number }): Promise<unknown>;
  verifyPayment(input: { purchaseId: string; paymentReference: string }): Promise<unknown>;
  deliverReward(input: { studentReference: string; amountSats: number; invoice?: string }): Promise<unknown>;
}
```

This is a placeholder boundary, not an iPayBTC API contract. Replace it only with official documentation supplied by iPayBTC.
