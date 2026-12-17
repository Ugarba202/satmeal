import { useEffect, useMemo, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';
import { Camera, CheckCircle2, AlertCircle, QrCode, Plus } from 'lucide-react';
import type { AppSnapshot, MealPackage, VoucherView } from '../shared/types.ts';
import {
  ApiError,
  createVendorPackage,
  redeemVoucherCode,
  updateVendorPackage,
  verifyVoucherCode,
} from '../lib/api.ts';
import { VendorApprovalBanner } from './VendorExtraViews.tsx';

interface VendorProps {
  lockedKitchen?: string;
  approved?: boolean;
  snapshot: AppSnapshot | null;
  online: boolean;
  refresh: () => Promise<void>;
  navigate: (to: string) => void;
}

export function VendorDashboardView({ snapshot, online, refresh, navigate, lockedKitchen, approved = true }: VendorProps) {
  const [vendorId, setVendorId] = useState<string>(lockedKitchen ?? 'kitchen-a');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<number>(2500);
  const [editCap, setEditCap] = useState<number>(40);

  const [newName, setNewName] = useState('');
  const [newNameHa, setNewNameHa] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState(2000);
  const [newCap, setNewCap] = useState(20);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const vendor = snapshot?.vendors.find((v) => v.id === vendorId) ?? snapshot?.vendors[0];
  const packages = useMemo(
    () => (snapshot?.meals ?? []).filter((m) => m.vendorId === (vendor?.id ?? vendorId)),
    [snapshot, vendor, vendorId],
  );

  const totalFunded = packages.reduce((a, p) => a + p.fundedAvailable, 0);
  const totalRedeemed = packages.reduce((a, p) => a + p.redeemedCount, 0);

  const startEdit = (pkg: MealPackage) => {
    setEditingId(pkg.id);
    setEditPrice(pkg.unitSats);
    setEditCap(pkg.dailyCapacity);
    setErrMsg(null);
    setMsg(null);
  };

  const saveEdit = async (id: string) => {
    setBusy(true);
    setErrMsg(null);
    try {
      await updateVendorPackage(id, { unitSats: editPrice, dailyCapacity: editCap });
      setEditingId(null);
      setMsg('Meal package updated.');
      await refresh();
    } catch (err) {
      setErrMsg(err instanceof ApiError ? err.message : 'Unable to update package.');
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (pkg: MealPackage) => {
    setBusy(true);
    setErrMsg(null);
    try {
      await updateVendorPackage(pkg.id, { active: !pkg.active });
      await refresh();
    } catch (err) {
      setErrMsg(err instanceof ApiError ? err.message : 'Unable to update availability.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendor) return;
    setBusy(true);
    setErrMsg(null);
    setMsg(null);
    try {
      await createVendorPackage({
        vendorId: vendor.id,
        name: newName,
        nameHa: newNameHa || undefined,
        description: newDesc,
        unitSats: newPrice,
        dailyCapacity: newCap,
      });
      setNewName('');
      setNewNameHa('');
      setNewDesc('');
      setMsg('New meal package added to multi-campus catalog.');
      await refresh();
    } catch (err) {
      setErrMsg(err instanceof ApiError ? err.message : 'Unable to create package.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <VendorApprovalBanner />
      <fieldset disabled={!approved} className="contents">
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#174D36]">Vendor Kitchen Console</p>
          <h1>Manage meal packages &amp; handovers</h1>
          <p className="text-sm text-[#17231C]/75">
            Configure daily capacity and pricing for your campus kitchen, or open the counter terminal to verify student QR vouchers.
          </p>
        </div>

        <button type="button" onClick={() => navigate('/vendor/redeem')} className="btn-alt">
          <QrCode className="w-4 h-4" aria-hidden="true" />
          Open counter redeem
        </button>
      </div>

      <div className="card grid gap-4 md:grid-cols-4 items-center">
        <div className="md:col-span-2 space-y-1.5">
          <label htmlFor="vendor-select" className="block text-sm font-semibold">
            Active kitchen
          </label>
          <select
            id="vendor-select"
            disabled={!!lockedKitchen}
            value={vendor?.id ?? vendorId}
            onChange={(e) => setVendorId(e.target.value)}
          >
            {(snapshot?.vendors ?? []).map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.status})
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="text-xs text-[#17231C]/65">Funded pool ready</p>
          <p className="text-2xl font-extrabold tabular-nums text-[#174D36]">{totalFunded}</p>
        </div>
        <div>
          <p className="text-xs text-[#17231C]/65">Handovers confirmed</p>
          <p className="text-2xl font-extrabold tabular-nums">{totalRedeemed}</p>
        </div>
      </div>

      {msg && (
        <div role="status" className="card border-[#174D36]/30 bg-[#EEF3EC] text-sm font-semibold text-[#174D36]">
          {msg}
        </div>
      )}
      {errMsg && (
        <div role="alert" className="card border-[#B42318]/30 bg-[#FEF3F2] text-sm font-semibold text-[#7A271A]">
          {errMsg}
        </div>
      )}

      <section className="space-y-4">
        <h2>Kitchen meal packages</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {packages.map((pkg) => (
            <div key={pkg.id} className="card space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold">{pkg.name}</h3>
                  <p className="text-xs text-[#17231C]/65">
                    {pkg.active ? 'Active in catalog' : 'Paused'} · {pkg.fundedAvailable} funded ready · {pkg.redeemedCount} redeemed
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy || !online}
                  onClick={() => toggleActive(pkg)}
                  className="btn-ghost text-xs min-h-9 px-3 py-1"
                >
                  {pkg.active ? 'Pause' : 'Activate'}
                </button>
              </div>

              {editingId === pkg.id ? (
                <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-[#DCE5DB]/70">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Unit price (test sats)</label>
                    <input
                      type="number"
                      min={500}
                      max={50000}
                      value={editPrice}
                      onChange={(e) => setEditPrice(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Daily capacity</label>
                    <input
                      type="number"
                      min={pkg.reservedToday}
                      max={200}
                      value={editCap}
                      onChange={(e) => setEditCap(Number(e.target.value))}
                    />
                  </div>
                  <div className="sm:col-span-2 flex gap-2">
                    <button
                      type="button"
                      disabled={busy || !online}
                      onClick={() => saveEdit(pkg.id)}
                      className="btn text-xs"
                    >
                      Save changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="btn-ghost text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between pt-2 border-t border-[#DCE5DB]/70 text-sm">
                  <span className="tabular-nums">
                    <strong>{pkg.unitSats.toLocaleString()}</strong> test sats · cap{' '}
                    <strong>{pkg.reservedToday}/{pkg.dailyCapacity}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => startEdit(pkg)}
                    className="text-xs font-bold text-[#174D36] hover:underline cursor-pointer"
                  >
                    Edit price / capacity
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="card max-w-2xl space-y-4">
        <div className="flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#174D36]" aria-hidden="true" />
          <h2>Add meal package</h2>
        </div>

        <form onSubmit={handleCreatePackage} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pkg-name" className="block text-xs font-semibold mb-1">
              Meal name (English)
            </label>
            <input
              id="pkg-name"
              required
              placeholder="e.g. Dan Wake & Groundnut Oil"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="pkg-name-ha" className="block text-xs font-semibold mb-1">
              Meal name (Hausa, optional)
            </label>
            <input
              id="pkg-name-ha"
              placeholder="e.g. Ɗan Wake da Mai"
              value={newNameHa}
              onChange={(e) => setNewNameHa(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="pkg-desc" className="block text-xs font-semibold mb-1">
              Short description
            </label>
            <input
              id="pkg-desc"
              required
              placeholder="Portion details and pickup inclusions"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="pkg-sats" className="block text-xs font-semibold mb-1">
              Price (test sats)
            </label>
            <input
              id="pkg-sats"
              type="number"
              min={500}
              max={50000}
              required
              value={newPrice}
              onChange={(e) => setNewPrice(Number(e.target.value))}
            />
          </div>
          <div>
            <label htmlFor="pkg-cap" className="block text-xs font-semibold mb-1">
              Daily capacity
            </label>
            <input
              id="pkg-cap"
              type="number"
              min={1}
              max={200}
              required
              value={newCap}
              onChange={(e) => setNewCap(Number(e.target.value))}
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={busy || !online} className="btn">
              {busy ? 'Saving package...' : 'Publish meal package'}
            </button>
          </div>
        </form>
      </section>
    </div>
      </fieldset>
    </div>
  );
}

export function VendorRedeemView({ snapshot, online, refresh, navigate, lockedKitchen, approved = true }: VendorProps) {
  const [vendorId, setVendorId] = useState<string>(lockedKitchen ?? 'kitchen-a');
  const [codeInput, setCodeInput] = useState<string>('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraErr, setCameraErr] = useState<string | null>(null);
  const [verifiedVoucher, setVerifiedVoucher] = useState<VoucherView | null>(null);
  const [redeemedVoucher, setRedeemedVoucher] = useState<VoucherView | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const activeVendorVouchers = useMemo(
    () => (snapshot?.vouchers ?? []).filter((v) => v.vendorId === vendorId && v.status === 'active'),
    [snapshot, vendorId],
  );

  useEffect(() => {
    if (!cameraOpen || !videoRef.current) return;
    setCameraErr(null);
    const scanner = new QrScanner(
      videoRef.current,
      (res) => {
        setCodeInput(res.data);
        setCameraOpen(false);
      },
      { returnDetailedScanResult: true },
    );
    scanner.start().catch(() => {
      setCameraErr('Camera unavailable or permission denied. Enter the manual code below.');
    });
    return () => {
      scanner.destroy();
    };
  }, [cameraOpen]);

  const handleVerify = async (e?: React.FormEvent, explicitCode?: string) => {
    e?.preventDefault();
    const targetCode = explicitCode ?? codeInput;
    setBusy(true);
    setErrMsg(null);
    setRedeemedVoucher(null);
    setVerifiedVoucher(null);
    try {
      const v = await verifyVoucherCode(vendorId, targetCode);
      setVerifiedVoucher(v);
    } catch (err) {
      setErrMsg(err instanceof ApiError ? err.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleRedeem = async () => {
    setBusy(true);
    setErrMsg(null);
    try {
      const redeemed = await redeemVoucherCode(vendorId, codeInput);
      setVerifiedVoucher(null);
      setRedeemedVoucher(redeemed);
      await refresh();
    } catch (err) {
      setErrMsg(err instanceof ApiError ? err.message : 'Redemption failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <VendorApprovalBanner />
      <fieldset disabled={!approved} className="contents">
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#174D36]">Counter Handover Terminal</p>
          <h1>Verify &amp; redeem voucher</h1>
          <p className="text-sm text-[#17231C]/75">
            Scan a student QR code or enter their manual code. Single-use enforcement rejects any replay.
          </p>
        </div>

        <button type="button" onClick={() => navigate('/vendor')} className="btn-ghost text-xs self-start">
          Package settings
        </button>
      </div>

      <div className="card space-y-5">
        <div className="space-y-1.5">
          <label htmlFor="redeem-vendor" className="block text-sm font-semibold">
            Signing kitchen
          </label>
          <select
            id="redeem-vendor"
            disabled={!!lockedKitchen}
            value={vendorId}
            onChange={(e) => {
              setVendorId(e.target.value);
              setVerifiedVoucher(null);
              setRedeemedVoucher(null);
              setErrMsg(null);
            }}
          >
            {(snapshot?.vendors ?? []).map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.status})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCameraOpen((o) => !o)}
            className="btn-ghost text-xs"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            {cameraOpen ? 'Stop camera scan' : 'Scan QR with camera'}
          </button>

          {activeVendorVouchers.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const sample = activeVendorVouchers[0];
                setCodeInput(sample.manualCode);
                void handleVerify(undefined, sample.manualCode);
              }}
              className="btn-ghost text-xs"
            >
              Simulate QR scan ({activeVendorVouchers[0].manualCode})
            </button>
          )}
        </div>

        {cameraOpen && (
          <div className="space-y-2">
            <video ref={videoRef} className="w-full max-w-sm rounded-xl border border-[#DCE5DB]" />
            {cameraErr && (
              <p role="alert" className="text-xs font-semibold text-[#B42318]">
                {cameraErr}
              </p>
            )}
          </div>
        )}

        <form onSubmit={(e) => void handleVerify(e)} className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="manual-voucher-code" className="block text-sm font-semibold">
              Voucher code or QR payload
            </label>
            <input
              id="manual-voucher-code"
              type="text"
              placeholder="e.g. SM-ABCD-1234 or SATSM:..."
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              className="font-mono"
            />
          </div>

          <button type="submit" disabled={busy || !online || !codeInput.trim()} className="btn w-full">
            {busy ? 'Checking...' : 'Verify voucher code'}
          </button>
        </form>

        <div aria-live="polite" className="space-y-3">
          {errMsg && (
            <div role="alert" className="p-4 rounded-xl border border-[#B42318]/30 bg-[#FEF3F2] text-sm font-semibold text-[#7A271A] flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errMsg}</span>
            </div>
          )}

          {verifiedVoucher && (
            <div className="p-4 rounded-xl border border-[#174D36]/40 bg-[#EEF3EC] space-y-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#174D36]">Valid entitlement — ready for handover</p>
                <p className="text-lg font-extrabold text-[#17231C]">{verifiedVoucher.mealName}</p>
                <p className="text-xs text-[#17231C]/75">
                  Student: {verifiedVoucher.studentAlias} · Code: <span className="font-mono">{verifiedVoucher.manualCode}</span>
                </p>
              </div>
              <button
                type="button"
                disabled={busy || !online}
                onClick={handleRedeem}
                className="btn-alt w-full"
              >
                {busy ? 'Confirming...' : 'Confirm meal handover'}
              </button>
            </div>
          )}

          {redeemedVoucher && (
            <div className="p-4 rounded-xl border border-[#174D36] bg-[#EEF3EC] space-y-2">
              <div className="flex items-center gap-2 text-[#174D36] font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Handover confirmed and recorded</span>
              </div>
              <p className="text-sm text-[#17231C]">
                {redeemedVoucher.mealName} ({redeemedVoucher.manualCode}) marked redeemed. Any replay of this code will now be rejected.
              </p>
              <button
                type="button"
                onClick={() => handleVerify(undefined, redeemedVoucher.manualCode)}
                className="btn-ghost text-xs"
              >
                Test replay check
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
      </fieldset>
    </div>
  );
}
