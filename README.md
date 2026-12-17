# SatsMeal (Sandbox Demonstration)

Sponsor hot campus meals with Bitcoin. Students claim rotating QR vouchers without needing a Bitcoin wallet, and campus kitchens confirm meal handover at the counter.

> **Sandbox Notice:** All invoices and settlements are simulated using test sats. No mainnet funds are collected, and iPayBTC integration remains a proposal.

## Quick start
Run (Node 20+):
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

Run checks and tests:
```bash
npm run lint
npm test
npm run build
```

## Demo walkthrough
1. **Reset demo data** in the footer if needed.
2. **Sponsor (`/sponsor`)**: Filter across campuses (`BUK Kano`, `ABU Zaria`, `UniAbuja`), select `Jollof Rice & Spiced Chicken` at `Demo Kitchen A`, set quantity to `3`, and click **Create sandbox invoice**.
3. **Settle (`/sponsor/:id`)**: Click **Simulate payment received** (or test **Demo: provider timeout** / **Demo: expire**).
4. **Student (`/student`)**: Toggle English / Hausa if desired, claim a funded meal voucher, and view the rotating QR and manual fallback code at `/student/voucher/:id`.
5. **Vendor (`/vendor/redeem`)**: Scan the QR code with camera, click **Simulate QR scan**, or enter the manual code (`SM-...`). Verify and **Confirm meal handover**, then verify again to see replay rejection.
6. **Admin & Impact (`/admin`, `/impact`)**: Manage kitchen approvals, student eligibility, package pricing/capacity (`/vendor`), and inspect the live ledger.
