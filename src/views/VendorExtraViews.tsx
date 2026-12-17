import { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardList, Search, ShieldAlert, Wallet } from 'lucide-react';
import type { AppSnapshot } from '../shared/types.ts';
import { currentUser, useLocal } from '../lib/accounts.ts';
import { formatDateTime } from '../lib/format.ts';
import { EmptyState, PageHeading, StatCard } from '../components/ui.tsx';

export function VendorApprovalBanner() {
  const user = currentUser(useLocal());
  if (!user || user.role !== 'vendor' || user.status === 'approved') return null;
  const rejected = user.status === 'rejected';
  return (
    <div role="status" className={`card flex items-start gap-3 text-sm ${rejected ? 'bg-[#FEF3F2] border-[#B42318]/25' : 'tint-butter'}`}>
      <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div>
        <p className="font-bold">{rejected ? 'Your vendor application was not approved' : 'Your vendor application is awaiting review'}</p>
        <p className="text-[#17231C]/75">
          {rejected
            ? 'You cannot verify or redeem vouchers. Contact the campus program desk.'
            : 'A program admin vets every kitchen. Until approved you can preview packages, but vouchers cannot be redeemed.'}
        </p>
      </div>
    </div>
  );
}

export function VendorHistoryView({ snapshot, kitchenId, navigate }: { snapshot: AppSnapshot | null; kitchenId: string; navigate: (to: string) => void }) {
  const [q, setQ] = useState('');
  const vendor = snapshot?.vendors.find((v) => v.id === kitchenId);

  const rows = useMemo(
    () =>
      [...(snapshot?.vouchers ?? [])]
        .filter((v) => v.vendorId === kitchenId && v.status === 'redeemed')
        .filter((v) => !q.trim() || `${v.manualCode} ${v.mealName}`.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => (b.redeemedAt ?? 0) - (a.redeemedAt ?? 0)),
    [snapshot, kitchenId, q],
  );

  const today = new Date().toDateString();
  const servedToday = rows.filter((v) => v.redeemedAt && new Date(v.redeemedAt).toDateString() === today).length;
  const payout = rows.reduce((a, v) => a + (snapshot?.meals.find((m) => m.id === v.mealId)?.unitSats ?? 0), 0);
  const pending = (snapshot?.vouchers ?? []).filter((v) => v.vendorId === kitchenId && v.status === 'active').length;

  return (
    <div className="space-y-6">
      <VendorApprovalBanner />
      <PageHeading
        eyebrow="Vendor Portal · History"
        title="Redemption history"
        body={`Confirmed handovers at ${vendor?.name ?? 'your kitchen'}. Student identities are never shown to vendors.`}
        action={
          <button type="button" className="btn" onClick={() => navigate('/vendor/redeem')}>
            Scan &amp; redeem
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard tone="sage" label="Total redemptions" value={rows.length} icon={CheckCircle2} />
        <StatCard tone="butter" label="Served today" value={servedToday} />
        <StatCard tone="sky" label="Simulated payout" value={payout.toLocaleString()} hint="Test sats, sandbox only" icon={Wallet} />
        <StatCard label="Active student QR codes" value={pending} hint="Waiting at the counter" />
      </div>

      <div className="max-w-sm">
        <label className="icon-field">
          <span className="icon-dot" aria-hidden="true">
            <Search className="w-4 h-4" />
          </span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search voucher code or meal" aria-label="Search redemptions" />
        </label>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No redemptions found" body="Verified handovers will be logged here once you confirm a voucher at the counter." />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DCE5DB] text-xs text-[#17231C]/65">
                <th className="py-3 px-4 font-semibold">Voucher code</th>
                <th className="py-3 px-4 font-semibold">Meal</th>
                <th className="py-3 px-4 font-semibold">Redeemed</th>
                <th className="py-3 px-4 font-semibold text-right">Payout (sats)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id} className="border-b border-[#DCE5DB]/60 last:border-b-0 hover:bg-[#FAF7F0]">
                  <td className="py-3 px-4 font-mono text-xs">{v.manualCode}</td>
                  <td className="py-3 px-4 font-semibold">{v.mealName}</td>
                  <td className="py-3 px-4 text-xs">{v.redeemedAt ? formatDateTime(v.redeemedAt) : '—'}</td>
                  <td className="py-3 px-4 text-right tabular-nums">{(snapshot?.meals.find((m) => m.id === v.mealId)?.unitSats ?? 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
