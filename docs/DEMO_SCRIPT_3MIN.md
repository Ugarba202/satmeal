# SatsPerks — 3-Minute Demo Script (stage-ready)

**Before you present:** open the app, click **Reset demo** (student home), then open these tabs in order:
`/` → `/perks/offers/offer-demo-01` → `/perks/checkout/demo-purchase` → `/merchant/redemptions` → `/perks/rewards/claim`
Keep this file open on a second screen. If the live demo dies, narrate from the on-screen labels — every screen says what is simulated.

## 0:00–0:25 — Problem + promise (homepage, don't scroll)
> "Students spend money every day — food, printing, transport. Discounts and support are scattered across WhatsApp statuses and noticeboards. Merchants can't reach students cheaply, and students get nothing back for loyalty. **SatsPerks is a student-rewards feature designed for iPayBTC: verified students discover campus deals, pay merchants with Lightning, and earn funded sats cashback. Sponsors fund essentials like meals. It's not a new wallet — it's a reason to use one.**"

Say: *"This is a clearly-labelled prototype — demo data, simulated payment. I won't pretend otherwise."* (Judges reward honesty.)

## 0:25–1:55 — The golden path (click exactly this)
1. Click **Start the 90-second demo** → offer page. Say: *"CampusPass-verified student. Printing deal: 500 sats, 10% student discount, you pay 450 — and the key trust point: **9 sats cashback is shown BEFORE payment**, with terms. No unfunded promises."* Click **Continue to demo checkout**.
2. Checkout. Say: *"In production a merchant Lightning invoice appears here, and our server — not the browser — verifies settlement. Here I simulate the wallet payment."* Click **Simulate paid** → **Continue to demo fulfilment**.
3. Click **Open merchant fulfilment demo**. Say: *"Payment alone earns nothing. The merchant must hand over the service."* Click **Tap to fill demo code → Verify → Confirm demo handover → Confirm**.
4. Click **Try replay**. Say: *"Replay it — rejected. One purchase, one fulfilment, one reward. That's the anti-fraud invariant."*
5. Click **Back to student rewards** → **Claim one reward** → **Fill demo invoice** → **Create demo payout attempt**. Say: *"Cashback is now an earned entitlement in the ledger — separate from payment, separate from payout. It pays out to a Lightning invoice; the demo accepts a labelled synthetic invoice only."*
6. Click **Mark paid · simulated** (happy ending). Say: *"Paid — in the demo. In production this state only flips after the payout provider confirms; if the result were ambiguous it stays **unknown and locked** — we never blind-retry money."* (Optional 10s: Reset demo is on student home; or show "Mark unknown" first if you want the safety story before the happy path — decide **before** presenting, don't improvise.)

## 1:55–2:25 — Two sentences on the other actors (don't click through everything)
> "Merchants create offers with discount, cashback rate and a funded budget the server checks — a budget can't be overspent. Sponsors fund essentials."

Click sidebar **Sponsored** (or open `/satsmeal/student`): *"SatsMeal is retained inside Sponsored Perks: sponsor funds meals, student claims a one-time voucher, vendor redeems once. Same pattern as the deal flow."*

## 2:25–3:00 — Architecture + honesty + close
> "Server-side state machine: payment verified independently → merchant fulfilment → reward written once to an append-only ledger → idempotent payout. Browser success never creates money. Next step is a confirmed iPayBTC integration method — sandbox wallets for the hackathon, no mainnet funds, no invented API claims."
>
> **"Students save today, earn sats for everyday spend, merchants get measurable repeat customers, sponsors fund essentials transparently — and iPayBTC gets an everyday reason to open the wallet. Thank you."**

## If asked hard questions
- *"Is payment real?"* → "No — labelled simulated. The state machine around it (verify → fulfil → reward once → payout states incl. unknown-locked) is the product logic; connecting a sandbox Lightning provider is the integration step."
- *"Who funds cashback?"* → Merchant/sponsor campaign budget, reserved server-side per offer; UI shows the funder terms before purchase.
- *"Custodial balance?"* → No wallet balance created; ledger records entitlements + payout state only.
- *"iPayBTC partnership?"* → Proposed host/integration subject to iPayBTC agreeing the method; we claim no live API.

## Fallback if Wi-Fi/server dies
Narrate the same 6 clicks from memory using the stepper labels (Find a deal → Pay → Merchant hands over → Earn cashback), show `/perks/rewards/claim` screenshot if captured. Never say "paid" without "simulated" for this build.
