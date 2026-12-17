# 08 — Security and Privacy Requirements

## Threats to address

- Fake client-side payment success.
- Wrong amount, wrong wallet or outgoing payment misread as incoming.
- Cashback issued twice after retries.
- Campaign budget overspent by concurrent purchases.
- Student or merchant impersonation.
- Offer QR replay or cross-merchant redemption.
- Duplicate/ambiguous cashback payout.
- Leaked NWC connection strings or service-role keys.
- Student identity and transaction data exposed publicly.

## Mandatory controls

### Authentication and authorization
- Verify Supabase session server-side on every private route.
- Student status comes from trusted `student_profiles`, not editable client metadata.
- Merchant access requires active `vendor_members` membership.
- Admin approvals are controlled server operations.
- RLS enabled for all exposed tables.
- Service-role handlers still enforce application authorization.

### Payment integrity
- Server calculates price and cashback.
- Payment status is looked up independently from the stored invoice.
- Verify incoming direction, wallet context, payment hash, exact amount and settled status.
- Never trust browser callbacks or client-supplied preimages as sole proof.
- External provider calls occur outside DB transactions; state transitions are atomic.
- Unknown status is not success.

### Reward integrity
- Campaign budget reserved before purchase.
- Budget reservation uses row locks/atomic SQL.
- One reward ledger entry per eligible purchase.
- No reward before required payment and fulfilment conditions.
- Payout invoice amount must equal requested payout amount.
- Payout idempotency key and invoice hash are unique.
- Unknown payout remains reserved until reconciliation.
- Do not automatically retry an ambiguous outgoing payment.

### QR security
- Generate high-entropy random tokens using a cryptographic random generator.
- Store SHA-256 hash, not raw token.
- Raw token returned only once to the intended student.
- QR contains no name, student ID, phone number or payment secret.
- Verify is read-only; redeem rechecks state and authorization.
- Short expiry, one-time use, unique constraints and idempotency.
- No raw token in URL, logs or analytics.

### Wallet credentials
- Merchant receiving and reward payout connections must be separate.
- Server-only environment variables.
- Reward payout wallet should be sandbox-funded with a small test balance.
- Grant only required NWC methods where the wallet supports scopes.
- Never expose connection URI in client bundle or logs.
- Rotate credentials if accidentally exposed.

### Privacy
- No public student list.
- No student hardship narratives or health/income information.
- Do not store ID-card images for the hackathon.
- Use admin-approved synthetic demo profiles.
- Public impact uses aggregates only.
- Merchant sees only purchase information required to fulfil the offer.
- Define retention and deletion before real pilot.

## Incident response

If payment, payout or voucher state is uncertain:
1. Stop the affected automated transition.
2. Preserve purchase/reward budget reservations.
3. Query provider using stored references.
4. Record a redacted audit event.
5. Reconcile with an authorized operator.
6. Never invent a success state or send a duplicate payment.
