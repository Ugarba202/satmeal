import { useMemo, useState } from 'react';
import { Eye, HandHeart, Lock, Receipt } from 'lucide-react';
import type { AppSnapshot } from '../shared/types.ts';
import { currentUser, useLocal } from '../lib/accounts.ts';
import { formatBtc, formatDateTime, relativeTime } from '../lib/format.ts';
import { EmptyState, PageHeading, StatCard, StatusChip } from '../components/ui.tsx';

interface Props {
  snapshot: AppSnapshot | null;
  navigate: (to: string) => void;
}

const orderLabel = (status: string) =>
  status === 'paid' ? 'Funded' : status === 'timeout' ? 'Awaiting confirmation' : status === 'expired' ? 'Expired' : 'Pending';

export function SponsorHistoryView({ snapshot, navigate }: Props) {
  const local = useLocal();
  const me = currentUser(local);
  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [status, setStatus] = useState<'all' | 'paid' | 'pending' | 'expired'>('all');

  const rows = useMemo(() => {
    let list = snapshot?.orders ?? [];
    if (scope === 'mine') list = list.filter((o) => local.orderMeta[o.id]?.sponsorId === me?.id);
    if (status !== 'all') list = list.filter((o) => (status === 'pending' ? o.status === 'pending' || o.status === 'timeout' : o.status === status));
    return [...list].sort((a, b) => b.createdAt - a.createdAt);
  }, [snapshot, scope, status, local.orderMeta, me?.id]);

  const funded = rows.filter((o) => o.status === 'paid');
  const meals = funded.reduce((a, o) => a + o.qty, 0);
  const sats = funded.reduce((a, o) => a + o.totalSats, 0);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Sponsor Portal · History"
        title="Sponsorship history"
        body="Every invoice you created, with its settlement status, payment method and receipt."
        action={
          <button type="button" className="btn" onClick={() => navigate('/sponsor')}>
            Sponsor new meals
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard tone="peach" label="Meals funded" value={meals} hint="Settled invoices only" icon={HandHeart} />
        <StatCard label="Test sats funded" value={sats.toLocaleString()} hint={formatBtc(sats)} />
        <StatCard label="Invoices" value={rows.length} hint={scope === 'mine' ? 'Created by you' : 'All sandbox sponsors'} icon={Receipt} />
        <StatCard tone="sage" label="Awaiting payment" value={rows.filter((o) => o.status === 'pending' || o.status === 'timeout').length} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 p-1 bg-[#EAE5DA] rounded-xl">
          {(['mine', 'all'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${scope === s ? 'bg-white' : 'text-[#17231C]/70'}`}
            >
              {s === 'mine' ? 'My sponsorships' : 'All sandbox sponsors'}
            </button>
          ))}
        </div>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="!w-auto !rounded-full !py-2 text-xs font-semibold">
          <option value="all">All statuses</option>
          <option value="paid">Funded</option>
          <option value="pending">Pending</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No sponsorships yet"
          body={scope === 'mine' ? 'Invoices you create show up here with a printable receipt. You can also browse every sandbox sponsor.' : 'No invoices match this filter.'}
          action={
            <div className="flex justify-center gap-2">
              <button type="button" className="btn" onClick={() => navigate('/sponsor')}>
                Fund a meal
              </button>
              {scope === 'mine' && (
                <button type="button" className="btn-ghost" onClick={() => setScope('all')}>
                  View all sponsors
                </button>
              )}
            </div>
          }
        />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DCE5DB] text-xs text-[#17231C]/65">
                <th className="py-3 px-4 font-semibold">Reference</th>
                <th className="py-3 px-4 font-semibold">Meal &amp; kitchen</th>
                <th className="py-3 px-4 font-semibold">Method</th>
                <th className="py-3 px-4 font-semibold text-right">Meals</th>
                <th className="py-3 px-4 font-semibold text-right">Test sats</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => {
                const meal = snapshot?.meals.find((m) => m.id === o.mealId);
                const vendor = snapshot?.vendors.find((v) => v.id === o.vendorId);
                const meta = local.orderMeta[o.id];
                return (
                  <tr key={o.id} className="border-b border-[#DCE5DB]/60 last:border-b-0 hover:bg-[#FAF7F0]">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono text-xs block">{o.id}</span>
                      <span className="text-xs text-[#17231C]/55">{formatDateTime(o.createdAt)}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold block">{meal?.name ?? o.mealId}</span>
                      <span className="text-xs text-[#17231C]/65">{vendor?.name ?? o.vendorId}</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#17231C]/75">{meta?.method ?? '—'}</td>
                    <td className="py-3 px-4 text-right tabular-nums font-semibold">{o.qty}</td>
                    <td className="py-3 px-4 text-right tabular-nums">{o.totalSats.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <StatusChip status={o.status === 'paid' ? 'funded' : o.status} label={orderLabel(o.status)} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button type="button" onClick={() => navigate(`/sponsor/${o.id}`)} className="text-xs font-bold text-[#174D36] hover:underline cursor-pointer whitespace-nowrap">
                        Open
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function SponsorImpactView({ snapshot, navigate }: Props) {
  const local = useLocal();
  const impact = snapshot?.impact;
  const feed = useMemo(
    () =>
      [...(snapshot?.vouchers ?? [])]
        .filter((v) => v.status === 'redeemed' && v.redeemedAt)
        .sort((a, b) => (b.redeemedAt ?? 0) - (a.redeemedAt ?? 0))
        .slice(0, 8),
    [snapshot],
  );
  const pct = impact && impact.totalFundedMeals > 0 ? Math.round((impact.totalRedeemedMeals / impact.totalFundedMeals) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Sponsor Portal · Impact"
        title="Public impact view"
        body="This is what the public sees. Student names and aliases are never shown, only meals, kitchens and campuses."
        action={
          <button type="button" className="btn-ghost" onClick={() => navigate('/impact')}>
            <Eye className="w-4 h-4" aria-hidden="true" />
            Open public page
          </button>
        }
      />

      {!local.settings.allowPublicImpactView && (
        <div className="card tint-butter flex items-start gap-3 text-sm">
          <Lock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p>The public impact page is currently turned off by a program admin. You can still see this sponsor-only preview.</p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard tone="peach" label="Meals funded" value={impact?.totalFundedMeals ?? '—'} />
        <StatCard tone="sage" label="Handovers confirmed" value={impact?.totalRedeemedMeals ?? '—'} hint={`${pct}% of funded meals served`} />
        <StatCard tone="butter" label="Still available" value={impact?.remainingAvailableMeals ?? '—'} />
        <StatCard tone="sky" label="Approved kitchens" value={impact?.activeKitchens ?? '—'} />
      </div>

      <section className="space-y-3">
        <h2>Campus coverage</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {(impact?.byCampus ?? []).map((c) => {
            const share = c.fundedMeals > 0 ? Math.round((c.redeemedMeals / c.fundedMeals) * 100) : 0;
            return (
              <div key={c.campusId} className="card space-y-3">
                <div>
                  <p className="text-xs text-[#17231C]/65">{c.city}</p>
                  <h3>{c.campusName}</h3>
                </div>
                <div className="h-2 rounded-full bg-[#EAE5DA] overflow-hidden" role="img" aria-label={`${share}% of funded meals served`}>
                  <div className="h-full bg-[#174D36]" style={{ width: `${share}%` }} />
                </div>
                <p className="text-xs text-[#17231C]/70 tabular-nums">
                  {c.redeemedMeals} served · {c.remainingMeals} ready · {c.fundedMeals} funded
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2>Anonymous handover feed</h2>
        {feed.length === 0 ? (
          <EmptyState icon={Eye} title="No handovers yet" body="Confirmed meal handovers appear here without any student details." />
        ) : (
          <ul className="card divide-y divide-[#DCE5DB]/70 !p-0">
            {feed.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <span>
                  <span className="font-semibold">{v.mealName}</span> served at {v.vendorName}
                  <span className="block text-xs text-[#17231C]/60">{v.campusName}</span>
                </span>
                <span className="text-xs text-[#17231C]/60 whitespace-nowrap">{relativeTime(v.redeemedAt ?? v.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
