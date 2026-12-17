import { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Check, Copy, RefreshCw, AlertCircle, WifiOff } from 'lucide-react';
import type { AppSnapshot, Language, VoucherView } from '../shared/types.ts';
import {
  ApiError,
  claimVoucher,
  fetchVoucher,
  getCachedVoucherLocally,
  rotateVoucher,
} from '../lib/api.ts';
import { STUDENT_COPY } from '../lib/copy.ts';
import { FoodImage } from '../components/FoodImage.tsx';
import { CardGridSkeleton, VoucherSkeleton } from '../components/Skeletons.tsx';
import { currentUser, useLocal } from '../lib/accounts.ts';
import { StudentApprovalBanner } from './StudentExtraViews.tsx';

interface StudentPortalProps {
  snapshot: AppSnapshot | null;
  loading: boolean;
  online: boolean;
  lang: Language;
  setLang: (l: Language) => void;
  refresh: () => Promise<void>;
  navigate: (to: string) => void;
}

export function StudentPortalView({
  snapshot,
  loading,
  online,
  lang,
  setLang,
  refresh,
  navigate,
}: StudentPortalProps) {
  const t = STUDENT_COPY[lang];
  const account = currentUser(useLocal());
  const locallyApproved = !account || account.role !== 'student' || account.status === 'approved';
  const [campusFilter, setCampusFilter] = useState<string>(account?.campusId ?? 'all');
  const [studentAlias, setStudentAlias] = useState<string>(account?.alias ?? 'Scholar #0001');
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);

  const meals = useMemo(() => {
    const all = (snapshot?.meals ?? []).filter((m) => m.active);
    if (campusFilter === 'all') return all;
    return all.filter((m) => m.campusId === campusFilter);
  }, [snapshot, campusFilter]);

  const handleClaim = async (mealId: string) => {
    setClaimError(null);
    setClaimingId(mealId);
    try {
      const voucher = await claimVoucher({ mealId, studentAlias });
      await refresh();
      navigate(`/student/voucher/${voucher.id}`);
    } catch (err) {
      setClaimError(err instanceof ApiError ? err.message : 'Unable to claim voucher.');
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#174D36]">Student Portal · {lang === 'ha' ? 'Hausa' : 'English'}</p>
          <h1>{t.heading}</h1>
          <p className="text-sm text-[#17231C]/75 max-w-2xl">{t.subheading}</p>
        </div>

        <button
          type="button"
          onClick={() => setLang(lang === 'en' ? 'ha' : 'en')}
          className="btn-ghost text-xs self-start"
          aria-label={lang === 'en' ? 'Switch student interface to Hausa' : 'Switch student interface to English'}
        >
          {t.toggleLabel}
        </button>
      </div>

      <StudentApprovalBanner />

      {snapshot && !snapshot.studentEligible && (
        <div role="alert" className="card border-[#F7931A] bg-[#F7931A]/10 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-[#17231C]">{t.eligibilityPending}</p>
          <button type="button" onClick={() => navigate('/admin')} className="btn-ghost text-xs">
            Open Admin
          </button>
        </div>
      )}

      <div className="card grid gap-4 md:grid-cols-2 items-end">
        <div className="space-y-1.5">
          <label htmlFor="student-alias" className="block text-sm font-semibold">
            {t.aliasLabel}
          </label>
          <input
            id="student-alias"
            type="text"
            maxLength={48}
            placeholder={t.aliasPlaceholder}
            value={studentAlias}
            onChange={(e) => setStudentAlias(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="student-campus" className="block text-sm font-semibold">
            {t.campusFilterLabel}
          </label>
          <select
            id="student-campus"
            value={campusFilter}
            onChange={(e) => setCampusFilter(e.target.value)}
          >
            <option value="all">{t.allCampuses}</option>
            {(snapshot?.campuses ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {claimError && (
        <div role="alert" className="card border-[#B42318]/30 bg-[#FEF3F2] text-sm font-semibold text-[#7A271A] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{claimError}</span>
        </div>
      )}

      <section className="space-y-4">
        <h2>{t.availableMeals}</h2>
        {loading && !snapshot ? (
          <CardGridSkeleton count={4} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {meals.map((meal) => {
              const vendor = snapshot?.vendors.find((v) => v.id === meal.vendorId);
              const campus = snapshot?.campuses.find((c) => c.id === meal.campusId);
              const suspended = vendor?.status === 'suspended';
              const canClaim =
                online &&
                locallyApproved &&
                snapshot?.studentEligible !== false &&
                !suspended &&
                meal.fundedAvailable > 0;

              return (
                <article key={meal.id} className="card group flex flex-col justify-between gap-4 p-4">
                  <div className="space-y-3">
                    <FoodImage src={meal.imageUrl} alt={lang === 'ha' ? meal.nameHa : meal.name} />
                    <div className="space-y-1">
                      <p className="text-xs text-[#17231C]/65 truncate">
                        {campus?.shortName} · {vendor?.name}
                      </p>
                      <h3 className="text-base font-bold text-[#17231C]">
                        {lang === 'ha' ? meal.nameHa : meal.name}
                      </h3>
                      <p className="text-xs text-[#17231C]/75 line-clamp-2">
                        {lang === 'ha' ? meal.descriptionHa : meal.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#DCE5DB]/70">
                    <p
                      className={`text-xs font-bold tabular-nums ${
                        meal.fundedAvailable > 0 ? 'text-[#174D36]' : 'text-[#17231C]/55'
                      }`}
                    >
                      {suspended
                        ? 'Kitchen suspended'
                        : meal.fundedAvailable > 0
                          ? t.mealsLeft(meal.fundedAvailable)
                          : t.noMealsLeft}
                    </p>
                    <button
                      type="button"
                      disabled={!canClaim || claimingId === meal.id}
                      onClick={() => handleClaim(meal.id)}
                      className="btn w-full"
                    >
                      {claimingId === meal.id ? t.claiming : t.claimButton}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2>{t.myVouchersHeading}</h2>
        {(snapshot?.vouchers ?? []).length === 0 ? (
          <p className="card text-sm text-[#17231C]/75">{t.noVouchersYet}</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {(snapshot?.vouchers ?? []).map((v) => (
              <div key={v.id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#17231C]/65">
                    {v.vendorName} ·{' '}
                    <span
                      className={
                        v.status === 'active'
                          ? 'text-[#174D36]'
                          : v.status === 'redeemed'
                            ? 'text-[#17231C]'
                            : 'text-[#B42318]'
                      }
                    >
                      {v.status === 'active'
                        ? t.statusActive
                        : v.status === 'redeemed'
                          ? t.statusRedeemed
                          : t.statusExpired}
                    </span>
                  </p>
                  <p className="font-bold text-[#17231C]">{lang === 'ha' ? v.mealNameHa : v.mealName}</p>
                  <p className="font-mono text-xs text-[#17231C]/75">{v.manualCode}</p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/student/voucher/${v.id}`)}
                  className="btn-ghost text-xs"
                >
                  {t.openVoucher}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function StudentVoucherView({
  id,
  online,
  lang,
  setLang,
  navigate,
}: {
  id: string;
  online: boolean;
  lang: Language;
  setLang: (l: Language) => void;
  navigate: (to: string) => void;
}) {
  const t = STUDENT_COPY[lang];
  const [voucher, setVoucher] = useState<VoucherView | null>(() => getCachedVoucherLocally(id));
  const [loading, setLoading] = useState(!voucher);
  const [error, setError] = useState<string | null>(null);
  const [rotating, setRotating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    if (!online) {
      const cached = getCachedVoucherLocally(id);
      if (cached) {
        setVoucher(cached);
        setLoading(false);
      }
      return;
    }

    setLoading((prev) => prev && !voucher);
    fetchVoucher(id)
      .then(async (v) => {
        if (!active) return;
        // If active voucher lacks a live QR payload (e.g. opened directly by URL), issue a fresh rotated token
        if (v.status === 'active' && (!v.qrPayload || Date.now() > v.tokenExpiresAt)) {
          try {
            const rotated = await rotateVoucher(id);
            if (active) setVoucher(rotated);
            return;
          } catch {
            // Keep fetched view
          }
        }
        setVoucher(v);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        const cached = getCachedVoucherLocally(id);
        if (cached) {
          setVoucher(cached);
        } else {
          setError(err instanceof ApiError ? err.message : 'Unable to load voucher.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, online]);

  const handleRotate = async () => {
    if (!online) return;
    setRotating(true);
    setError(null);
    try {
      const updated = await rotateVoucher(id);
      setVoucher(updated);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not rotate QR token.');
    } finally {
      setRotating(false);
    }
  };

  if (loading && !voucher) {
    return <VoucherSkeleton />;
  }

  if (!voucher) {
    return (
      <div className="card max-w-md mx-auto text-center space-y-4">
        <h1>Voucher not found</h1>
        <p className="text-sm text-[#17231C]/75">{error || 'This voucher does not exist.'}</p>
        <button type="button" onClick={() => navigate('/student')} className="btn">
          {t.backToMeals}
        </button>
      </div>
    );
  }

  const tokenSecs = Math.max(0, Math.ceil((voucher.tokenExpiresAt - now) / 1000));
  const expSecs = Math.max(0, Math.ceil((voucher.expiresAt - now) / 1000));
  const qrValue = voucher.qrPayload || voucher.manualCode;

  return (
    <div className="max-w-md mx-auto space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/student')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174D36] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t.backToMeals}
        </button>

        <button
          type="button"
          onClick={() => setLang(lang === 'en' ? 'ha' : 'en')}
          className="btn-ghost text-xs min-h-9 px-3 py-1"
        >
          {t.toggleLabel}
        </button>
      </div>

      <div className="card text-center space-y-5" aria-live="polite">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#174D36]">
            {t.voucherTitle} ·{' '}
            {voucher.status === 'active'
              ? t.statusActive
              : voucher.status === 'redeemed'
                ? t.statusRedeemed
                : t.statusExpired}
          </p>
          <h1 className="text-2xl font-extrabold">{lang === 'ha' ? voucher.mealNameHa : voucher.mealName}</h1>
          <p className="text-sm text-[#17231C]/75">
            {voucher.vendorName} · {voucher.campusName}
          </p>
          <p className="text-xs text-[#17231C]/65">
            {t.pickupAt}: {voucher.pickupCounter}
          </p>
        </div>

        {!online && (
          <div className="text-xs font-medium text-[#17231C] bg-[#F7931A]/15 rounded-xl p-3 flex items-center justify-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.offlineNotice}</span>
          </div>
        )}

        {error && (
          <div role="alert" className="text-xs font-semibold text-[#B42318]">
            {error}
          </div>
        )}

        {voucher.status === 'redeemed' ? (
          <div className="py-6 space-y-3 border-y border-[#DCE5DB]/70">
            <p className="text-sm font-bold text-[#174D36]">{t.redeemedSuccess}</p>
            <p className="font-mono text-xs text-[#17231C]/70">{voucher.manualCode}</p>
          </div>
        ) : voucher.status === 'expired' || expSecs === 0 ? (
          <div className="py-6 space-y-3 border-y border-[#DCE5DB]/70">
            <p className="text-sm font-bold text-[#B42318]">{t.expiredNotice}</p>
            <p className="font-mono text-xs text-[#17231C]/70">{voucher.manualCode}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-[#17231C]/75">{t.voucherSubtitle}</p>
            <div className="inline-block p-4 rounded-2xl bg-white border border-[#DCE5DB]">
              <QRCodeSVG value={qrValue} size={200} />
            </div>

            <div className="space-y-1 text-xs tabular-nums text-[#17231C]/75">
              <p className="font-semibold text-[#174D36]">
                {tokenSecs > 0 ? t.rotatingIn(tokenSecs) : 'QR window elapsed — tap Rotate QR'}
              </p>
              <p>{t.expiresIn(Math.floor(expSecs / 60), expSecs % 60)}</p>
            </div>

            <div className="pt-3 border-t border-[#DCE5DB]/70 space-y-2">
              <p className="text-xs text-[#17231C]/65">{t.manualCodeLabel}</p>
              <p className="font-mono text-xl font-extrabold tracking-wider text-[#17231C]">
                {voucher.manualCode}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    navigator.clipboard?.writeText(voucher.manualCode).then(() => {
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    })
                  }
                  className="btn-ghost text-xs"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? t.copied : t.copyCode}
                </button>
                <button
                  type="button"
                  disabled={rotating || !online}
                  onClick={handleRotate}
                  className="btn text-xs"
                >
                  <RefreshCw className={`w-4 h-4 ${rotating ? 'animate-spin' : ''}`} aria-hidden="true" />
                  {t.refreshQr}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
