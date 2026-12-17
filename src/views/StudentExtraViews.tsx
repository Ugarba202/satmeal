import { useMemo, useState } from 'react';
import { Clock, History, MapPin, QrCode, Store, ShieldAlert } from 'lucide-react';
import type { AppSnapshot } from '../shared/types.ts';
import { currentUser, useLocal } from '../lib/accounts.ts';
import { formatDateTime } from '../lib/format.ts';
import { EmptyState, PageHeading, StatCard, StatusChip } from '../components/ui.tsx';

interface Props {
  snapshot: AppSnapshot | null;
  navigate: (to: string) => void;
}

/** Banner shown on student pages until a program admin approves the account. */
export function StudentApprovalBanner() {
  const user = currentUser(useLocal());
  if (!user || user.role !== 'student' || user.status === 'approved') return null;
  const rejected = user.status === 'rejected';
  return (
    <div role="status" className={`card flex items-start gap-3 text-sm ${rejected ? 'bg-[#FEF3F2] border-[#B42318]/25' : 'tint-butter'}`}>
      <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div>
        <p className="font-bold">{rejected ? 'Your student application was not approved' : 'Your student application is awaiting review'}</p>
        <p className="text-[#17231C]/75">
          {rejected
            ? 'Contact your campus program desk. You cannot claim meal vouchers right now.'
            : 'A program admin verifies every student before meals can be claimed. You can browse kitchens and meals in the meantime.'}
        </p>
      </div>
    </div>
  );
}

export function StudentHistoryView({ snapshot, navigate }: Props) {
  const user = currentUser(useLocal());
  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [status, setStatus] = useState<'all' | 'active' | 'redeemed' | 'expired'>('all');

  const rows = useMemo(() => {
    let list = snapshot?.vouchers ?? [];
    if (scope === 'mine') list = list.filter((v) => v.studentAlias === user?.alias);
    if (status !== 'all') list = list.filter((v) => v.status === status);
    return [...list].sort((a, b) => b.createdAt - a.createdAt);
  }, [snapshot, scope, status, user?.alias]);

  const count = (s: string) => (snapshot?.vouchers ?? []).filter((v) => v.studentAlias === user?.alias && v.status === s).length;

  return (
    <div className="space-y-6">
      <StudentApprovalBanner />
      <PageHeading eyebrow="Student Portal · History" title="Voucher history" body="Every meal you have claimed, redeemed or let expire. Open a voucher to see its QR again." />

      <div className="grid grid-cols-3 gap-4">
        <StatCard tone="sage" label="Active" value={count('active')} icon={QrCode} />
        <StatCard tone="sky" label="Redeemed" value={count('redeemed')} icon={History} />
        <StatCard tone="butter" label="Expired" value={count('expired')} icon={Clock} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 p-1 bg-[#EAE5DA] rounded-xl">
          {(['mine', 'all'] as const).map((s) => (
            <button key={s} type="button" onClick={() => setScope(s)} className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${scope === s ? 'bg-white' : 'text-[#17231C]/70'}`}>
              {s === 'mine' ? 'My vouchers' : 'All sandbox vouchers'}
            </button>
          ))}
        </div>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="!w-auto !rounded-full !py-2 text-xs font-semibold">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="redeemed">Redeemed</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={History}
          title="No vouchers here yet"
          body="Claim a funded meal and it will be listed here with its status."
          action={
            <button type="button" className="btn" onClick={() => navigate('/student')}>
              Browse funded meals
            </button>
          }
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {rows.map((v) => (
            <li key={v.id} className="card !p-4 flex items-center justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="font-bold truncate">{v.mealName}</p>
                <p className="text-xs text-[#17231C]/65 truncate">
                  {v.vendorName} · {v.campusName}
                </p>
                <p className="text-xs text-[#17231C]/55">
                  Claimed {formatDateTime(v.createdAt)}
                  {v.redeemedAt ? ` · Redeemed ${formatDateTime(v.redeemedAt)}` : ''}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                <StatusChip status={v.status} />
                <button type="button" onClick={() => navigate(`/student/voucher/${v.id}`)} className="text-xs font-bold text-[#174D36] hover:underline cursor-pointer">
                  Open
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function StudentVendorsView({ snapshot, navigate }: Props) {
  const [campus, setCampus] = useState('all');
  const vendors = (snapshot?.vendors ?? []).filter((v) => campus === 'all' || v.campusId === campus);

  return (
    <div className="space-y-6">
      <StudentApprovalBanner />
      <PageHeading eyebrow="Student Portal · Kitchens" title="Campus vendors" body="Approved kitchens where you can collect a funded meal, with their counter and opening hours." />

      <div className="flex gap-1 p-1 bg-[#EAE5DA] rounded-xl self-start overflow-x-auto w-fit max-w-full">
        {[{ id: 'all', shortName: 'All campuses' }, ...(snapshot?.campuses ?? [])].map((c) => (
          <button key={c.id} type="button" onClick={() => setCampus(c.id)} className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${campus === c.id ? 'bg-white' : 'text-[#17231C]/70'}`}>
            {c.shortName}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {vendors.map((v) => {
          const campusRec = snapshot?.campuses.find((c) => c.id === v.campusId);
          const packages = (snapshot?.meals ?? []).filter((m) => m.vendorId === v.id && m.active);
          const ready = packages.reduce((a, p) => a + p.fundedAvailable, 0);
          return (
            <article key={v.id} className="card space-y-4">
              <div className="flex items-start justify-between gap-3">
                <span className="w-11 h-11 rounded-2xl tint-butter flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5 text-[#7A5410]" aria-hidden="true" />
                </span>
                <StatusChip status={v.status === 'approved' ? 'approved' : 'suspended'} label={v.status === 'approved' ? 'Approved vendor' : 'Suspended'} />
              </div>
              <div className="space-y-1">
                <h3 className="text-base">{v.name}</h3>
                <p className="text-xs text-[#17231C]/65 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  {campusRec?.shortName} · {v.pickupCounter}
                </p>
                <p className="text-xs text-[#17231C]/65 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {v.openingHours}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#DCE5DB]/70 text-xs">
                <span className="text-[#17231C]/65">{packages.length} meal packages</span>
                <span className="font-bold text-[#174D36] tabular-nums">{ready} funded and ready</span>
              </div>
            </article>
          );
        })}
      </div>

      <div className="text-center">
        <button type="button" className="btn" onClick={() => navigate('/student')}>
          Claim a funded meal
        </button>
      </div>
    </div>
  );
}
