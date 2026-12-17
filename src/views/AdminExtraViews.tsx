import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Package, Pencil, Plus, QrCode, RotateCcw, Search, Trash2, Users, XCircle } from 'lucide-react';
import type { AppSnapshot } from '../shared/types.ts';
import {
  removeBundle,
  resetLocal,
  reviewStudent,
  reviewVendor,
  saveBundle,
  updateSettings,
  useLocal,
  CAMPUS_OPTIONS,
  type Approval,
  type Bundle,
} from '../lib/accounts.ts';
import { formatBtc, formatDateTime, relativeTime } from '../lib/format.ts';
import { ClayAvatarBadge } from '../components/Illustrations.tsx';
import { EmptyState, PageHeading, StatCard, StatusChip } from '../components/ui.tsx';

const campusName = (id: string) => CAMPUS_OPTIONS.find((c) => c.id === id)?.name.split(' (')[0] ?? id;

function ReviewButtons({ status, onSet }: { status: Approval; onSet: (s: Approval) => void }) {
  return (
    <div className="flex flex-wrap gap-2 justify-end">
      {status !== 'approved' && (
        <button type="button" onClick={() => onSet('approved')} className="btn !min-h-9 !px-3 text-xs">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          Approve
        </button>
      )}
      {status !== 'rejected' && (
        <button type="button" onClick={() => onSet('rejected')} className="btn-ghost !min-h-9 !px-3 text-xs">
          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
          Reject
        </button>
      )}
      {status !== 'pending' && (
        <button type="button" onClick={() => onSet('pending')} className="text-xs font-semibold text-[#17231C]/60 hover:underline cursor-pointer px-1">
          Reset
        </button>
      )}
    </div>
  );
}

export function AdminAccountsView() {
  const local = useLocal();
  const [tab, setTab] = useState<'students' | 'vendors'>('students');
  const pendingS = local.students.filter((s) => s.status === 'pending').length;
  const pendingV = local.vendors.filter((v) => v.status === 'pending').length;

  return (
    <div className="space-y-6">
      <PageHeading eyebrow="Admin · Accounts" title="Student & vendor applications" body="Every student and campus kitchen is vetted before they can claim or redeem meals." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard tone="sage" label="Approved students" value={local.students.filter((s) => s.status === 'approved').length} icon={Users} />
        <StatCard tone="butter" label="Students pending" value={pendingS} />
        <StatCard tone="peach" label="Approved vendors" value={local.vendors.filter((v) => v.status === 'approved').length} />
        <StatCard tone="sky" label="Vendors pending" value={pendingV} />
      </div>

      <div className="flex gap-1 p-1 bg-[#EAE5DA] rounded-xl w-fit">
        {(['students', 'vendors'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={`px-4 py-1.5 text-xs font-semibold rounded-lg cursor-pointer capitalize ${tab === t ? 'bg-white' : 'text-[#17231C]/70'}`}>
            {t} {t === 'students' ? `(${pendingS} pending)` : `(${pendingV} pending)`}
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {tab === 'students'
          ? local.students.map((s) => (
              <li key={s.id} className="card !p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <ClayAvatarBadge name={s.fullName} tone={s.tone} role="student" />
                  <div className="min-w-0">
                    <p className="font-bold truncate">{s.fullName}</p>
                    <p className="text-xs text-[#17231C]/65 truncate">
                      {s.alias} · {s.matric} · {s.department}
                    </p>
                    <p className="text-xs text-[#17231C]/55">
                      {campusName(s.campusId)} · applied {relativeTime(s.appliedAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 justify-between md:justify-end">
                  <StatusChip status={s.status} />
                  <ReviewButtons status={s.status} onSet={(st) => reviewStudent(s.id, st)} />
                </div>
              </li>
            ))
          : local.vendors.map((v) => (
              <li key={v.id} className="card !p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <ClayAvatarBadge name={v.businessName} tone={v.tone} role="vendor" />
                  <div className="min-w-0">
                    <p className="font-bold truncate">{v.businessName}</p>
                    <p className="text-xs text-[#17231C]/65 truncate">
                      {v.ownerName} · {v.cuisine}
                    </p>
                    <p className="text-xs text-[#17231C]/55">
                      {campusName(v.campusId)} · applied {relativeTime(v.appliedAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 justify-between md:justify-end">
                  <StatusChip status={v.status} />
                  <ReviewButtons status={v.status} onSet={(st) => reviewVendor(v.id, st)} />
                </div>
              </li>
            ))}
      </ul>

      <section className="space-y-3">
        <h2>Recent account activity</h2>
        {local.activity.length === 0 ? (
          <p className="text-sm text-[#17231C]/65">Approvals, sign-ups and settings changes will be listed here.</p>
        ) : (
          <ul className="card !p-0 divide-y divide-[#DCE5DB]/70">
            {local.activity.slice(0, 8).map((a) => (
              <li key={a.id} className="px-5 py-3 flex items-center justify-between gap-3 text-sm">
                <span>
                  <span className="font-semibold">{a.title}</span> <span className="text-[#17231C]/65">· {a.detail}</span>
                </span>
                <span className="text-xs text-[#17231C]/55 whitespace-nowrap">{relativeTime(a.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function AdminSponsorshipsView({ snapshot }: { snapshot: AppSnapshot | null }) {
  const local = useLocal();
  const orders = [...(snapshot?.orders ?? [])].sort((a, b) => b.createdAt - a.createdAt);
  const funded = orders.filter((o) => o.status === 'paid');
  const sats = funded.reduce((a, o) => a + o.totalSats, 0);

  return (
    <div className="space-y-6">
      <PageHeading eyebrow="Admin · Sponsorships" title="All sponsorships" body="Every sandbox invoice across campuses, with sponsor and payment method where recorded." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard tone="peach" label="Invoices" value={orders.length} />
        <StatCard tone="sage" label="Funded meals" value={funded.reduce((a, o) => a + o.qty, 0)} />
        <StatCard label="Test sats funded" value={sats.toLocaleString()} hint={formatBtc(sats)} />
        <StatCard tone="sky" label="Sponsors" value={local.sponsors.length} />
      </div>
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#DCE5DB] text-xs text-[#17231C]/65">
              <th className="py-3 px-4 font-semibold">Reference</th>
              <th className="py-3 px-4 font-semibold">Sponsor</th>
              <th className="py-3 px-4 font-semibold">Meal &amp; kitchen</th>
              <th className="py-3 px-4 font-semibold">Method</th>
              <th className="py-3 px-4 font-semibold text-right">Meals</th>
              <th className="py-3 px-4 font-semibold text-right">Sats</th>
              <th className="py-3 px-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const meta = local.orderMeta[o.id];
              const meal = snapshot?.meals.find((m) => m.id === o.mealId);
              const vendor = snapshot?.vendors.find((v) => v.id === o.vendorId);
              return (
                <tr key={o.id} className="border-b border-[#DCE5DB]/60 last:border-b-0 hover:bg-[#FAF7F0]">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-mono text-xs block">{o.id}</span>
                    <span className="text-xs text-[#17231C]/55">{formatDateTime(o.createdAt)}</span>
                  </td>
                  <td className="py-3 px-4 text-xs">{meta?.sponsorName ?? 'Sandbox seed'}</td>
                  <td className="py-3 px-4">
                    <span className="font-semibold block">{meal?.name ?? o.mealId}</span>
                    <span className="text-xs text-[#17231C]/65">{vendor?.name}</span>
                  </td>
                  <td className="py-3 px-4 text-xs">{meta?.method ?? '—'}</td>
                  <td className="py-3 px-4 text-right tabular-nums font-semibold">{o.qty}</td>
                  <td className="py-3 px-4 text-right tabular-nums">{o.totalSats.toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <StatusChip status={o.status === 'paid' ? 'funded' : o.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminVouchersView({ snapshot }: { snapshot: AppSnapshot | null }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const rows = useMemo(
    () =>
      [...(snapshot?.vouchers ?? [])]
        .filter((v) => status === 'all' || v.status === status)
        .filter((v) => !q.trim() || `${v.manualCode} ${v.mealName} ${v.vendorName}`.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => b.createdAt - a.createdAt),
    [snapshot, q, status],
  );
  const all = snapshot?.vouchers ?? [];

  return (
    <div className="space-y-6">
      <PageHeading eyebrow="Admin · Vouchers" title="Vouchers & redemptions" body="Monitor every voucher from claim to handover. QR tokens are never exposed here." />
      <div className="grid grid-cols-3 gap-4">
        <StatCard tone="sage" label="Active" value={all.filter((v) => v.status === 'active').length} icon={QrCode} />
        <StatCard tone="sky" label="Redeemed" value={all.filter((v) => v.status === 'redeemed').length} />
        <StatCard tone="butter" label="Expired" value={all.filter((v) => v.status === 'expired').length} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full max-w-xs">
          <label className="icon-field">
            <span className="icon-dot" aria-hidden="true">
              <Search className="w-4 h-4" />
            </span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search code, meal or kitchen" aria-label="Search vouchers" />
          </label>
        </div>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="!w-auto !rounded-full !py-2 text-xs font-semibold">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="redeemed">Redeemed</option>
          <option value="expired">Expired</option>
        </select>
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={QrCode} title="No vouchers match" body="Adjust the search or status filter." />
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DCE5DB] text-xs text-[#17231C]/65">
                <th className="py-3 px-4 font-semibold">Code</th>
                <th className="py-3 px-4 font-semibold">Meal &amp; kitchen</th>
                <th className="py-3 px-4 font-semibold">Claimed</th>
                <th className="py-3 px-4 font-semibold">Redeemed</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id} className="border-b border-[#DCE5DB]/60 last:border-b-0 hover:bg-[#FAF7F0]">
                  <td className="py-3 px-4 font-mono text-xs">{v.manualCode}</td>
                  <td className="py-3 px-4">
                    <span className="font-semibold block">{v.mealName}</span>
                    <span className="text-xs text-[#17231C]/65">{v.vendorName}</span>
                  </td>
                  <td className="py-3 px-4 text-xs">{formatDateTime(v.createdAt)}</td>
                  <td className="py-3 px-4 text-xs">{v.redeemedAt ? formatDateTime(v.redeemedAt) : '—'}</td>
                  <td className="py-3 px-4">
                    <StatusChip status={v.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const EMPTY_BUNDLE = { label: '', mealCount: 5, description: '', active: true, featured: false };

export function AdminBundlesView() {
  const local = useLocal();
  const [draft, setDraft] = useState<(Omit<Bundle, 'id'> & { id?: string }) | null>(null);
  const [err, setErr] = useState('');

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.label.trim()) return setErr('Give the pack a name.');
    if (!(draft.mealCount >= 1 && draft.mealCount <= 25)) return setErr('Meals per pack must be between 1 and 25.');
    saveBundle({ ...draft, label: draft.label.trim(), description: draft.description.trim() });
    setDraft(null);
    setErr('');
  };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Admin · Packages"
        title="Meal packs"
        body="Quick sponsorship packs that pre-fill the sponsor checkout. Sponsors can still choose any amount from 1 to 25 meals."
        action={
          <button type="button" className="btn" onClick={() => setDraft({ ...EMPTY_BUNDLE })}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            New pack
          </button>
        }
      />

      {draft && (
        <form onSubmit={save} className="card tint-sage space-y-4">
          <h2 className="text-lg">{draft.id ? 'Edit pack' : 'New pack'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="bd-label" className="text-sm font-semibold">Pack name</label>
              <input id="bd-label" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} placeholder="e.g. Exam Week Boost" />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="bd-count" className="text-sm font-semibold">Meals in pack (1–25)</label>
              <input id="bd-count" type="number" min={1} max={25} value={draft.mealCount} onChange={(e) => setDraft({ ...draft, mealCount: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="bd-desc" className="text-sm font-semibold">Short description for sponsors</label>
              <input id="bd-desc" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </div>
          </div>
          <div className="flex flex-wrap gap-5 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="!w-4 !h-4" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
              Active
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="!w-4 !h-4" checked={!!draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} />
              Mark as popular
            </label>
          </div>
          {err && <p role="alert" className="text-xs font-semibold text-[#B42318]">{err}</p>}
          <div className="flex gap-2">
            <button type="submit" className="btn">Save pack</button>
            <button type="button" className="btn-ghost" onClick={() => { setDraft(null); setErr(''); }}>Cancel</button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {local.bundles.map((b) => (
          <article key={b.id} className={`card space-y-3 ${b.active ? '' : 'opacity-60'}`}>
            <div className="flex items-start justify-between gap-3">
              <span className="w-11 h-11 rounded-2xl tint-peach flex items-center justify-center">
                <Package className="w-5 h-5 text-[#E05D22]" aria-hidden="true" />
              </span>
              <div className="flex gap-1.5">
                {b.featured && <StatusChip status="pending" label="Popular" />}
                <StatusChip status={b.active ? 'active' : 'expired'} label={b.active ? 'Active' : 'Hidden'} />
              </div>
            </div>
            <div>
              <h3 className="text-base">{b.label}</h3>
              <p className="text-sm text-[#17231C]/70">{b.description}</p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-[#DCE5DB]/70">
              <span className="font-extrabold tabular-nums">{b.mealCount} meals</span>
              <div className="flex gap-1">
                <button type="button" aria-label={`Edit ${b.label}`} onClick={() => setDraft({ ...b })} className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#EEF3EC] cursor-pointer">
                  <Pencil className="w-4 h-4" />
                </button>
                <button type="button" aria-label={`Delete ${b.label}`} onClick={() => removeBundle(b.id)} className="w-9 h-9 rounded-full flex items-center justify-center text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsView() {
  const { settings } = useLocal();
  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeading eyebrow="Admin · Settings" title="Platform settings" body="Sandbox-only controls. Changes apply in this browser and never move real funds." />

      <div className="card space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="set-price" className="text-sm font-semibold">Reference meal price (₦)</label>
            <input id="set-price" type="number" min={100} value={settings.mealUnitPriceNgn} onChange={(e) => updateSettings({ mealUnitPriceNgn: Math.max(100, Number(e.target.value) || 100) })} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="set-rate" className="text-sm font-semibold">Illustrative BTC/NGN rate</label>
            <input id="set-rate" type="number" min={1} value={settings.btcNgnRate} onChange={(e) => updateSettings({ btcNgnRate: Math.max(1, Number(e.target.value) || 1) })} />
            <p className="text-xs text-[#17231C]/60">Used for naira equivalents on receipts.</p>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="set-exp" className="text-sm font-semibold">Voucher expiry (hours)</label>
            <input id="set-exp" type="number" min={1} max={168} value={settings.voucherExpiryHours} onChange={(e) => updateSettings({ voucherExpiryHours: Math.min(168, Math.max(1, Number(e.target.value) || 1)) })} />
            <p className="text-xs text-[#17231C]/60">Display policy. The sandbox server enforces its own token timing.</p>
          </div>
        </div>

        <label className="flex items-start gap-3 cursor-pointer rounded-xl tint-sage p-4">
          <input type="checkbox" className="!w-5 !h-5 mt-0.5" checked={settings.allowPublicImpactView} onChange={(e) => updateSettings({ allowPublicImpactView: e.target.checked })} />
          <span>
            <span className="font-bold flex items-center gap-2 text-sm">
              <Eye className="w-4 h-4" aria-hidden="true" />
              Public impact page
            </span>
            <span className="text-xs text-[#17231C]/70">Let anyone see anonymous funding and handover totals at /impact.</span>
          </span>
        </label>
      </div>

      <div className="card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base">Reset local accounts</h3>
          <p className="text-xs text-[#17231C]/65">Restores demo accounts, packs and settings in this browser. Orders and vouchers are reset with “Reset demo data” in the footer.</p>
        </div>
        <button type="button" className="btn-ghost" onClick={resetLocal}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset accounts
        </button>
      </div>
    </div>
  );
}
