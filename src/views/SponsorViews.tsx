import { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Clock, ArrowLeft, AlertCircle } from 'lucide-react';
import type { AppSnapshot, Order } from '../shared/types.ts';
import { ApiError, createOrder, fetchOrder, settleOrder } from '../lib/api.ts';
import { FoodImage } from '../components/FoodImage.tsx';
import { CardGridSkeleton, VoucherSkeleton } from '../components/Skeletons.tsx';
import { PAYMENT_METHODS, currentUser, saveOrderMeta, useLocal } from '../lib/accounts.ts';
import { formatBtc, formatNgn } from '../lib/format.ts';

interface SponsorDashboardProps {
  snapshot: AppSnapshot | null;
  loading: boolean;
  online: boolean;
  refresh: () => Promise<void>;
  navigate: (to: string) => void;
}

export function SponsorDashboardView({
  snapshot,
  loading,
  online,
  refresh,
  navigate,
}: SponsorDashboardProps) {
  const [campusFilter, setCampusFilter] = useState<string>('all');
  const [selectedMealId, setSelectedMealId] = useState<string>('jollof-rice');
  const [qty, setQty] = useState<number>(3);
  const [note, setNote] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => crypto.randomUUID());
  const local = useLocal();
  const sponsor = currentUser(local);
  const bundles = local.bundles.filter((b) => b.active);
  const [method, setMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [bundleLabel, setBundleLabel] = useState<string | undefined>();

  const meals = useMemo(() => {
    const all = (snapshot?.meals ?? []).filter((m) => m.active);
    if (campusFilter === 'all') return all;
    return all.filter((m) => m.campusId === campusFilter);
  }, [snapshot, campusFilter]);

  const selectedMeal = useMemo(
    () => (snapshot?.meals ?? []).find((m) => m.id === selectedMealId) ?? meals[0] ?? null,
    [snapshot, selectedMealId, meals],
  );

  const selectedVendor = snapshot?.vendors.find((v) => v.id === selectedMeal?.vendorId);
  const selectedCampus = snapshot?.campuses.find((c) => c.id === selectedMeal?.campusId);
  const remainingCapacity = selectedMeal
    ? Math.max(0, selectedMeal.dailyCapacity - selectedMeal.reservedToday)
    : 0;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMeal) return;
    setFormError(null);
    setSubmitting(true);
    try {
      const order = await createOrder({
        mealId: selectedMeal.id,
        qty,
        sponsorNote: note,
        idempotencyKey,
      });
      setIdempotencyKey(crypto.randomUUID());
      saveOrderMeta(order.id, {
        method,
        sponsorId: sponsor?.id ?? 'guest',
        sponsorName: sponsor?.name ?? 'Guest sponsor',
        bundleLabel,
      });
      await refresh();
      navigate(`/sponsor/${order.id}`);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Unable to create invoice.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#174D36]">Sponsor Portal · Sandbox Mode</p>
          <h1>Fund campus meals</h1>
          <p className="text-sm text-[#17231C]/75 max-w-2xl">
            Pick a campus kitchen and meal package. Pricing and capacity reservation are enforced on the server before creating a simulated Lightning invoice.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE5DA] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setCampusFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors whitespace-nowrap ${
              campusFilter === 'all' ? 'bg-white text-[#17231C]' : 'text-[#17231C]/70 hover:text-[#17231C]'
            }`}
          >
            All Campuses
          </button>
          {(snapshot?.campuses ?? []).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCampusFilter(c.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors whitespace-nowrap ${
                campusFilter === c.id ? 'bg-white text-[#17231C]' : 'text-[#17231C]/70 hover:text-[#17231C]'
              }`}
            >
              {c.shortName}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-4">
          {loading && !snapshot ? (
            <CardGridSkeleton count={4} />
          ) : meals.length === 0 ? (
            <div className="card text-center py-10 space-y-2">
              <p className="font-bold">No active meal packages for this campus.</p>
              <p className="text-sm text-[#17231C]/70">Switch campus filters or add a package in the Vendor portal.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {meals.map((meal) => {
                const vendor = snapshot?.vendors.find((v) => v.id === meal.vendorId);
                const campus = snapshot?.campuses.find((c) => c.id === meal.campusId);
                const capLeft = Math.max(0, meal.dailyCapacity - meal.reservedToday);
                const isSelected = selectedMeal?.id === meal.id;
                const suspended = vendor?.status === 'suspended';

                return (
                  <article
                    key={meal.id}
                    className={`card group flex flex-col justify-between gap-4 p-4 transition-colors ${
                      isSelected ? 'border-[#174D36] ring-1 ring-[#174D36]' : ''
                    }`}
                  >
                    <div className="space-y-3">
                      <FoodImage src={meal.imageUrl} alt={meal.name} />
                      <div className="space-y-1">
                        <p className="text-xs text-[#17231C]/65 truncate">
                          {campus?.shortName} · {vendor?.name}
                        </p>
                        <h2 className="text-base font-bold text-[#17231C]">{meal.name}</h2>
                        <p className="text-xs text-[#17231C]/75 line-clamp-2">{meal.description}</p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2 border-t border-[#DCE5DB]/70">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold tabular-nums">{meal.unitSats.toLocaleString()} test sats</span>
                        <span className="tabular-nums text-[#17231C]/70">
                          {suspended ? 'Kitchen suspended' : `${capLeft} slots left today`}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={suspended || capLeft === 0}
                        onClick={() => setSelectedMealId(meal.id)}
                        className={isSelected ? 'btn w-full' : 'btn-ghost w-full'}
                      >
                        {suspended ? 'Suspended' : isSelected ? 'Selected for sponsorship' : 'Select package'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <aside className="lg:col-span-5">
          <form onSubmit={handleCheckout} className="card space-y-5 lg:sticky lg:top-24">
            <div className="space-y-1">
              <h2>Sponsorship checkout</h2>
              <p className="text-xs text-[#17231C]/70">
                Server-priced sandbox invoice · 15-minute capacity hold
              </p>
            </div>

            {selectedMeal ? (
              <div className="space-y-4">
                <div className="py-3 border-y border-[#DCE5DB]/70 space-y-1">
                  <p className="text-sm font-bold text-[#17231C]">{selectedMeal.name}</p>
                  <p className="text-xs text-[#17231C]/70">
                    {selectedVendor?.name} · {selectedCampus?.name}
                  </p>
                  <p className="text-xs tabular-nums text-[#174D36] font-semibold">
                    {selectedMeal.unitSats.toLocaleString()} test sats / meal · {remainingCapacity} slots remaining
                  </p>
                </div>

                {bundles.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-sm font-semibold">Quick meal packs</p>
                    <div className="grid grid-cols-2 gap-2">
                      {bundles.map((b) => {
                        const on = bundleLabel === b.label && qty === Math.min(25, b.mealCount);
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              setQty(Math.min(25, b.mealCount));
                              setBundleLabel(b.label);
                            }}
                            title={b.description}
                            className={`text-left rounded-xl border px-3 py-2 text-xs cursor-pointer transition-colors ${
                              on ? 'tint-sage !border-[#174D36]' : 'bg-white border-[#DCE5DB] hover:bg-[#FAF7F0]'
                            }`}
                          >
                            <span className="block font-bold leading-tight">{b.label}</span>
                            <span className="text-[#17231C]/65">
                              {b.mealCount} meals{b.featured ? ' · Popular' : ''}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="sponsor-qty" className="block text-sm font-semibold">
                    Number of meals (1–25)
                  </label>
                  <input
                    id="sponsor-qty"
                    type="number"
                    min={1}
                    max={Math.max(1, Math.min(25, remainingCapacity))}
                    value={qty}
                    onChange={(e) => {
                      setBundleLabel(undefined);
                      setQty(Math.max(1, Math.min(25, Number(e.target.value) || 1)));
                    }}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sponsor-note" className="block text-sm font-semibold">
                    Optional note for audit ledger
                  </label>
                  <input
                    id="sponsor-note"
                    type="text"
                    maxLength={120}
                    placeholder="e.g. Exam week lunch support"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sponsor-method" className="block text-sm font-semibold">
                    Payment method (simulated)
                  </label>
                  <select id="sponsor-method" value={method} onChange={(e) => setMethod(e.target.value)}>
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between text-sm pt-2 border-t border-[#DCE5DB]/70">
                  <span className="text-[#17231C]/75">Server-calculated total</span>
                  <span className="text-lg font-extrabold tabular-nums">
                    {(qty * selectedMeal.unitSats).toLocaleString()} test sats
                  </span>
                </div>
                <p className="text-xs text-[#17231C]/60 tabular-nums -mt-2 text-right">
                  ≈ {formatBtc(qty * selectedMeal.unitSats)} · ≈ {formatNgn((qty * selectedMeal.unitSats * local.settings.btcNgnRate) / 100_000_000)} illustrative
                </p>

                {formError && (
                  <div role="alert" className="text-xs font-semibold text-[#B42318] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    !online ||
                    selectedVendor?.status === 'suspended' ||
                    remainingCapacity < qty
                  }
                  className="btn w-full"
                >
                  {submitting ? 'Reserving capacity...' : 'Create sandbox invoice'}
                </button>
              </div>
            ) : (
              <p className="text-sm text-[#17231C]/70">Select an active meal package to continue.</p>
            )}
          </form>
        </aside>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2>Recent sponsorships</h2>
          <button type="button" onClick={() => navigate('/sponsor/history')} className="btn-ghost text-xs">
            View full history
          </button>
        </div>
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DCE5DB] text-xs text-[#17231C]/65">
                <th className="py-3 px-4 font-semibold">Reference</th>
                <th className="py-3 px-4 font-semibold">Meal &amp; Kitchen</th>
                <th className="py-3 px-4 font-semibold text-right">Meals</th>
                <th className="py-3 px-4 font-semibold text-right">Test Sats</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {(snapshot?.orders ?? []).slice(0, 5).map((order) => {
                const meal = snapshot?.meals.find((m) => m.id === order.mealId);
                const vendor = snapshot?.vendors.find((v) => v.id === order.vendorId);
                return (
                  <tr key={order.id} className="border-b border-[#DCE5DB]/60 last:border-b-0 hover:bg-[#FAF7F0]">
                    <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">{order.id}</td>
                    <td className="py-3 px-4">
                      <span className="font-semibold block">{meal?.name ?? order.mealId}</span>
                      <span className="text-xs text-[#17231C]/65">{vendor?.name ?? order.vendorId}</span>
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums font-semibold">{order.qty}</td>
                    <td className="py-3 px-4 text-right tabular-nums">{order.totalSats.toLocaleString()}</td>
                    <td className="py-3 px-4 text-xs font-semibold capitalize">
                      {order.status === 'paid'
                        ? 'Funded'
                        : order.status === 'timeout'
                          ? 'Awaiting confirmation'
                          : order.status === 'expired'
                            ? 'Expired'
                            : 'Pending'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => navigate(`/sponsor/${order.id}`)}
                        className="text-xs font-bold text-[#174D36] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        Open invoice
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function SponsorInvoiceView({
  id,
  snapshot,
  online,
  refresh,
  navigate,
}: {
  id: string;
  snapshot: AppSnapshot | null;
  online: boolean;
  refresh: () => Promise<void>;
  navigate: (to: string) => void;
}) {
  const [order, setOrder] = useState<Order | null>(
    () => snapshot?.orders.find((o) => o.id === id) ?? null,
  );
  const [loading, setLoading] = useState(!order);
  const [error, setError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchOrder(id)
      .then((o) => {
        if (active) {
          setOrder(o);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof ApiError ? err.message : 'Unable to load invoice.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleAction = async (
    action: 'simulate_paid' | 'simulate_timeout' | 'check_status' | 'simulate_expire',
  ) => {
    setBusyAction(action);
    setError(null);
    try {
      const updated = await settleOrder(id, action);
      setOrder(updated);
      await refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update settlement status.');
    } finally {
      setBusyAction(null);
    }
  };

  if (loading && !order) {
    return <VoucherSkeleton />;
  }

  if (!order) {
    return (
      <div className="card max-w-md mx-auto text-center space-y-4">
        <h1>Sponsorship not found</h1>
        <p className="text-sm text-[#17231C]/75">{error || 'This invoice reference does not exist.'}</p>
        <button type="button" onClick={() => navigate('/sponsor')} className="btn">
          Back to sponsor dashboard
        </button>
      </div>
    );
  }

  const meal = snapshot?.meals.find((m) => m.id === order.mealId);
  const vendor = snapshot?.vendors.find((v) => v.id === order.vendorId);
  const secondsLeft = Math.max(0, Math.ceil((order.expiresAt - now) / 1000));
  const isExpired = order.status === 'expired' || (!order.settled && secondsLeft === 0);

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <button
        type="button"
        onClick={() => navigate('/sponsor')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174D36] hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to sponsor dashboard
      </button>

      <div className="card text-center space-y-5" aria-live="polite">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#174D36]">
            Simulated Sandbox Invoice · {order.id}
          </p>
          <h1>
            {order.settled
              ? `${order.qty} meal entitlements funded`
              : isExpired
                ? 'Invoice expired'
                : order.status === 'timeout'
                  ? 'Payment not confirmed yet'
                  : 'Waiting for simulated payment'}
          </h1>
          <p className="text-sm text-[#17231C]/75">
            {meal?.name ?? order.mealId} at {vendor?.name ?? order.vendorId}
            <br />
            <span className="font-bold tabular-nums">{order.totalSats.toLocaleString()} test sats</span>
          </p>
        </div>

        <ReceiptDetails orderId={order.id} sats={order.totalSats} qty={order.qty} />

        {error && (
          <div role="alert" className="text-xs font-semibold text-[#B42318]">
            {error}
          </div>
        )}

        {!order.settled && !isExpired && (
          order.status === 'timeout' ? (
            <div className="space-y-3 py-2">
              <p className="text-sm text-[#17231C]/80">
                Provider confirmation timed out. Check settlement status again—do not generate a duplicate invoice.
              </p>
              <button
                type="button"
                disabled={!!busyAction || !online}
                onClick={() => handleAction('check_status')}
                className="btn w-full"
              >
                {busyAction === 'check_status' ? 'Checking...' : 'Check settlement status'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="inline-block p-4 rounded-2xl bg-white border border-[#DCE5DB]">
                <QRCodeSVG value={order.invoiceRef} size={184} />
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-[#17231C]/75 tabular-nums">
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>
                  Expires in {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')} · Not a payable mainnet invoice
                </span>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    navigator.clipboard?.writeText(order.invoiceRef).then(() => {
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    })
                  }
                  className="btn-ghost text-xs"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied invoice reference' : 'Copy simulated invoice'}
                </button>
              </div>

              <button
                type="button"
                disabled={!!busyAction || !online}
                onClick={() => handleAction('simulate_paid')}
                className="btn w-full"
              >
                {busyAction === 'simulate_paid' ? 'Settling...' : 'Simulate payment received'}
              </button>

              <div className="flex items-center justify-center gap-5 text-xs font-semibold text-[#17231C]/70 pt-1">
                <button
                  type="button"
                  disabled={!!busyAction || !online}
                  onClick={() => handleAction('simulate_timeout')}
                  className="hover:text-[#17231C] underline underline-offset-4 cursor-pointer"
                >
                  Demo: provider timeout
                </button>
                <button
                  type="button"
                  disabled={!!busyAction || !online}
                  onClick={() => handleAction('simulate_expire')}
                  className="hover:text-[#17231C] underline underline-offset-4 cursor-pointer"
                >
                  Demo: expire
                </button>
              </div>
            </div>
          )
        )}

        <div className="pt-3 border-t border-[#DCE5DB]/70 flex flex-wrap justify-center gap-3">
          {order.settled ? (
            <button type="button" onClick={() => navigate('/student')} className="btn-alt w-full sm:w-auto">
              Continue as student
            </button>
          ) : null}
          <button type="button" onClick={() => navigate('/sponsor')} className="btn-ghost w-full sm:w-auto">
            Sponsor dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

function ReceiptDetails({ orderId, sats, qty }: { orderId: string; sats: number; qty: number }) {
  const local = useLocal();
  const meta = local.orderMeta[orderId];
  const rows: Array<[string, string]> = [
    ['Sponsor', meta?.sponsorName ?? 'Guest sponsor'],
    ['Payment method', meta?.method ?? PAYMENT_METHODS[0]],
    ['Bitcoin equivalent', formatBtc(sats)],
    ['Illustrative naira', formatNgn((sats * local.settings.btcNgnRate) / 100_000_000)],
    ['Meals', String(qty)],
  ];
  if (meta?.bundleLabel) rows.splice(1, 0, ['Meal pack', meta.bundleLabel]);
  return (
    <dl className="text-left grid sm:grid-cols-2 gap-x-6 gap-y-2 rounded-2xl tint-sage p-4 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-center justify-between gap-3">
          <dt className="text-[#17231C]/65">{k}</dt>
          <dd className="font-semibold tabular-nums text-right">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
