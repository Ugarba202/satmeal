import type { Role } from '../shared/types.ts';

export function FaqView({ navigate }: { navigate: (to: string) => void }) {
  const items = [
    [
      'Do students need Bitcoin or a Lightning wallet?',
      'No. Sponsors fund meal pools ahead of time. Approved students claim a voucher in English or Hausa and present a QR or manual code at the kitchen counter.',
    ],
    [
      'Does SatsMeal hold custodial money?',
      'No. In the proposed architecture, sponsors prepay participating campus vendors per invoice settlement, and SatsMeal tracks meal entitlements and handover audit events.',
    ],
    [
      'Is a meal proven to be eaten?',
      'No. A voucher redemption records the vendor’s confirmation of meal handover at the counter, not consumption afterwards.',
    ],
    [
      'Is iPayBTC an active partner?',
      'No. iPayBTC integration is a proposal. All invoices and settlements shown in this application run in labeled sandbox simulation mode with test sats only.',
    ],
    [
      'What happens if a student loses internet signal at the canteen?',
      'Claimed vouchers are cached on the student’s device with a manual fallback code (SM-XXXX-XXXX) so kitchen staff can still verify and redeem offline-captured codes once connected.',
    ],
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <h1>Questions &amp; disclosures</h1>
        <p className="text-sm text-[#17231C]/75">
          Plain answers on how SatsMeal works and what is simulated in this sandbox.
        </p>
      </div>

      <div className="space-y-3">
        {items.map(([q, a]) => (
          <details key={q} className="card group" open={q.startsWith('Do students')}>
            <summary className="font-bold text-[#17231C] cursor-pointer list-none flex items-center justify-between gap-4">
              <span>{q}</span>
              <span className="text-[#174D36] text-lg leading-none">+</span>
            </summary>
            <p className="pt-3 text-sm text-[#17231C]/80 border-t border-[#DCE5DB]/60 mt-3">{a}</p>
          </details>
        ))}
      </div>

      <div className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3>Ready to test the full journey?</h3>
          <p className="text-sm text-[#17231C]/75">
            Start as a sponsor, settle a sandbox invoice, claim as a student, and redeem at the vendor terminal.
          </p>
        </div>
        <button type="button" onClick={() => navigate('/sponsor')} className="btn">
          Start sponsor flow
        </button>
      </div>
    </div>
  );
}

export function PrivacyView() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <h1>Privacy &amp; sandbox policy</h1>
        <p className="text-sm text-[#17231C]/75">
          Built for privacy-conscious campus meal delivery with minimal data collection.
        </p>
      </div>

      <div className="card space-y-4 text-sm text-[#17231C]/80">
        <p>
          <strong>No real money or personal documents:</strong> This sandbox demonstration uses simulated test sats and demo aliases only. Do not enter real government IDs, private keys, or mainnet Lightning invoices.
        </p>
        <p>
          <strong>Hashed voucher tokens:</strong> Student voucher QR tokens and manual codes are hashed with SHA-256 on the server. Rotating QR payloads expire every 120 seconds to prevent screenshot replay.
        </p>
        <p>
          <strong>Device camera access:</strong> When using the Vendor Redeem terminal, camera video stays strictly on your device to decode QR payloads and is never uploaded or recorded.
        </p>
        <p>
          <strong>Local voucher caching:</strong> Active student vouchers are cached in browser storage solely so students can display their fallback code if mobile connectivity drops near the canteen. Use <em>Reset demo data</em> in the footer to clear it.
        </p>
      </div>
    </div>
  );
}
