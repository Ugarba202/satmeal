# 05 — Lightning Payment and Cashback Design

## Two separate money flows

SatsPerks has two different payment directions. Never use one wallet connection for both roles.

### A. Student pays the merchant

1. Student selects an approved offer.
2. Server calculates list price, discount, amount due and cashback from the database.
3. Server reserves the cashback budget and creates a purchase intent.
4. Merchant receiving wallet creates a fixed-amount Lightning invoice.
5. Student pays using iPayBTC (future native wallet action) or a compatible sandbox wallet.
6. Server looks up the stored invoice with the merchant receiving provider.
7. Server verifies incoming direction, expected wallet, payment hash, exact amount and settled state.
8. Purchase becomes `paid`; server issues a one-time offer redemption QR.
9. Merchant confirms the product/service was handed over.
10. In one database transaction, merchant fulfilment is recorded, reserved reward budget moves to spent, one reward-ledger entry is created, and the purchase becomes `completed`.

`completed` therefore means independently verified payment, merchant fulfilment, and reward issuance all succeeded. Cashback payout has its own lifecycle and does not change purchase status.

### B. Platform pays cashback to the student

1. Student opens Rewards and chooses one available reward-ledger entry.
2. Student generates a Lightning invoice from their wallet and submits it.
3. Server validates BOLT11 amount, network, expiry and invoice hash.
4. Database atomically reserves that student's full reward-ledger entry and creates a payout-attempt record.
5. Dedicated reward payout wallet pays the invoice.
6. Server records `paid` only after authoritative provider success.
7. On timeout/uncertain response, mark the attempt and ledger entry `unknown`, retain the reservation and reconcile. Never automatically submit a second payment.

For the hackathon MVP, one ledger entry is paid in full through one successful payout. Partial withdrawals and combining multiple entries are deferred; a future payout-allocation table may support them. Keep every attempt in a separate payout record. Enforce at most one active, unknown, or successful attempt per ledger entry. A definitive provider failure may be retried as a new attempt; `unknown` remains locked until reconciled. A unique successful attempt prevents duplicate payout.

If iPayBTC later provides an authorized account-credit or wallet-payout API, implement a separate adapter. Do not assume that API exists today.

## Payment provider interfaces

Conceptual contracts only; these are application interfaces, not copied SDK method signatures.

```ts
export interface MerchantReceivingProvider {
  createInvoice(input: {
    purchaseId: string;
    amountSats: number;
    description: string;
    expirySeconds: number;
  }): Promise<{
    providerInvoiceId: string;
    paymentHash: string;
    bolt11: string;
    expiresAt: string;
  }>;

  lookupInvoice(input: {
    providerInvoiceId?: string;
    paymentHash: string;
  }): Promise<{
    direction: "incoming" | "outgoing";
    amountMsats: number;
    paymentHash: string;
    state: "pending" | "settled" | "expired" | "failed" | "unknown";
    settledAt?: string;
  }>;
}

export interface RewardPayoutProvider {
  payInvoice(input: {
    payoutId: string;
    bolt11: string;
  }): Promise<{
    providerPaymentId?: string;
    paymentHash: string;
    state: "paid" | "failed" | "unknown";
    feesMsats?: number;
  }>;
}
```

Inspect the installed Alby SDK and use its actual types/methods. Do not invent method names from these conceptual interfaces.

## NWC permissions and wallet separation

Nostr Wallet Connect defines methods including `make_invoice`, `lookup_invoice` and `pay_invoice`. See the NIP-47 specification: https://nips.nostr.com/47

Use:
- Merchant receiving connection: only `make_invoice` and `lookup_invoice` where supported.
- Reward payout connection: `pay_invoice` and only the lookup/inspection methods required.
- Separate test wallets for payer, merchant receiver and reward payer.
- Separate connection strings and server-side environment variables.
- No connection URI in browser code, logs, GitHub or screenshots.

The environment template uses `MERCHANT_NWC_URL` as the canonical merchant receiving/lookup variable and `REWARD_PAYOUT_NWC_URL` for the separate payout wallet. `ALBY_VENDOR_NWC_URL` is a temporary compatibility alias for older SatsMeal/Alby configuration; prefer the canonical name, and if both are present they must resolve to the same sandbox merchant wallet. No application code currently reads these variables.

NWC method support and permissions vary by wallet. Confirm the wallet's advertised methods before relying on them.

## Amounts and cashback formula

All backend monetary values are integer satoshis. NIP-47 amounts are in millisatoshis; validate safe integer conversions.

For an offer with basis-point discount and cashback:

```text
discount_sats = floor(list_price_sats * discount_bps / 10000)
amount_due_sats = list_price_sats - discount_sats
cashback_sats = min(
  floor(amount_due_sats * cashback_bps / 10000),
  max_cashback_sats
)
```

The backend validates:
- `list_price_sats > 0`
- `0 <= discount_bps <= 10000`
- `0 <= cashback_bps <= 10000`
- discount cannot make the amount due negative or zero unless the offer is a free sponsored voucher.
- cashback is capped by offer rules. Before advertising or accepting an offer, its campaign budget must be `funded` or explicitly `sandbox_backed`.
- purchase intent reserves the complete calculated cashback amount only when remaining backed budget is sufficient. Otherwise reject the purchase as budget exhausted; never silently reduce the advertised reward.
- all conversions are bounded and integer-safe.

For the hackathon, use fixed demo prices in sats. Do not invent an NGN/BTC rate source. Production fiat pricing needs a documented quote provider, quote expiry and clear display of rate/fees.

## Campaign budget lifecycle

- Offer creation: merchant sets total reward budget and rules.
- Purchase intent: reserve expected cashback against the campaign budget.
- Payment fails/expires with authoritative evidence: release reservation.
- Payment settles and merchant confirms fulfilment: move reserved amount to spent and create one reward ledger entry.
- Duplicate settlement/redemption: return existing state; do not create a second reward.
- Uncertain payment or payout: retain reservation and reconcile manually or through documented provider lookup.

Budget update and reward creation must occur in one database transaction.

## Refunds and disputes

Refunds, chargebacks, partial fulfilment and merchant disputes are outside P0. Do not silently reverse a paid Lightning transaction. Add a manual exception/reconciliation workflow and publish clear pilot terms before accepting real money.

## Hackathon fallback

If the sandbox supports incoming invoices but not outgoing payouts:
- Demonstrate the merchant payment and settlement.
- Keep the reward entry `reserved_for_payout` and show its payout attempt as `pending` or `unknown` only when supported by actual provider evidence.
- Explain that payout could not be verified; do not claim the payout adapter is implemented unless it actually is.
- Do not show a fake success animation or claim sats reached the student's wallet.
