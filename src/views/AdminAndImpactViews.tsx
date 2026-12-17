import { useState } from 'react';
import type { AppSnapshot } from '../shared/types.ts';
import { ApiError, toggleStudentEligibility, toggleVendorStatus } from '../lib/api.ts';
import { ImpactStripSkeleton } from '../components/Skeletons.tsx';

interface AdminViewProps {
  snapshot: AppSnapshot | null;
  online: boolean;
  refresh: () => Promise<void>;
}

export function AdminView({ snapshot, online, refresh }: AdminViewProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const handleToggleVendor = async (vendorId: string) => {
    setBusyId(vendorId);
    setErrMsg(null);
    try {
      await toggleVendorStatus(vendorId);
      await refresh();
    } catch (err) {
      setErrMsg(err instanceof ApiError ? err.message : 'Unable to update vendor status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStudent = async () => {
    setBusyId('student');
    setErrMsg(null);
    try {
      await toggleStudentEligibility();
      await refresh();
    } catch (err) {
      setErrMsg(err instanceof ApiError ? err.message : 'Unable to update student eligibility.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-[#174D36]">Admin Controls · Server-Checked Role</p>
        <h1>Approvals &amp; durable audit log</h1>
        <p className="text-sm text-[#17231C]/75">
          Approve or suspend campus kitchens, manage demo student eligibility, and review server-recorded state transitions.
        </p>
      </div>

      {errMsg && (
        <div role="alert" className="card border-[#B42318]/30 bg-[#FEF3F2] text-sm font-semibold text-[#7A271A]">
          {errMsg}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2">
        {(snapshot?.vendors ?? []).map((v) => {
          const campus = snapshot?.campuses.find((c) => c.id === v.campusId);
          const suspended = v.status === 'suspended';
          return (
            <div key={v.id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs text-[#17231C]/65">
                  {campus?.shortName ?? v.campusId} · {suspended ? 'Suspended' : 'Approved'}
                </p>
                <h2 className="text-base font-bold">{v.name}</h2>
                <p className="text-xs text-[#17231C]/70">{v.pickupCounter}</p>
              </div>
              <button
                type="button"
                disabled={busyId === v.id || !online}
                onClick={() => handleToggleVendor(v.id)}
                className={suspended ? 'btn' : 'btn-ghost'}
              >
                {busyId === v.id ? 'Updating...' : suspended ? 'Reinstate kitchen' : 'Suspend kitchen'}
              </button>
            </div>
          );
        })}

        <div className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[#17231C]/65">
              Student Gate · {snapshot?.studentEligible ? 'Approved' : 'Pending approval'}
            </p>
            <h2 className="text-base font-bold">Demo student eligibility</h2>
            <p className="text-xs text-[#17231C]/70">Controls whether students can claim funded vouchers.</p>
          </div>
          <button
            type="button"
            disabled={busyId === 'student' || !online}
            onClick={handleToggleStudent}
            className={snapshot?.studentEligible ? 'btn-ghost' : 'btn'}
          >
            {busyId === 'student'
              ? 'Updating...'
              : snapshot?.studentEligible
                ? 'Revoke approval'
                : 'Approve student'}
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2>Audit log</h2>
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DCE5DB] text-xs text-[#17231C]/65">
                <th className="py-3 px-4 font-semibold">Time</th>
                <th className="py-3 px-4 font-semibold">Actor</th>
                <th className="py-3 px-4 font-semibold">Event</th>
                <th className="py-3 px-4 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody>
              {(snapshot?.audit ?? []).map((entry) => (
                <tr key={entry.id} className="border-b border-[#DCE5DB]/60 last:border-b-0">
                  <td className="py-3 px-4 text-xs tabular-nums whitespace-nowrap text-[#17231C]/70">
                    {new Date(entry.at).toLocaleTimeString()}
                  </td>
                  <td className="py-3 px-4 text-xs whitespace-nowrap">
                    <span className="font-semibold capitalize">{entry.actorRole}</span> · {entry.actorLabel}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs whitespace-nowrap text-[#174D36]">{entry.action}</td>
                  <td className="py-3 px-4 text-xs text-[#17231C]/85">{entry.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function ImpactView({
  snapshot,
  loading,
  navigate,
}: {
  snapshot: AppSnapshot | null;
  loading: boolean;
  navigate: (to: string) => void;
}) {
  const impact = snapshot?.impact;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#174D36]">Public Sandbox Ledger</p>
          <h1>Meal funding &amp; handover impact</h1>
          <p className="text-sm text-[#17231C]/75 max-w-2xl">
            Live counts computed directly from settled sandbox invoices, claimed vouchers, and kitchen-confirmed handovers.
          </p>
        </div>

        <button type="button" onClick={() => navigate('/sponsor')} className="btn self-start">
          Sponsor a meal
        </button>
      </div>

      {loading && !impact ? (
        <ImpactStripSkeleton />
      ) : impact ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="card space-y-1">
              <p className="text-xs text-[#17231C]/65">Meals funded</p>
              <p className="text-3xl font-extrabold tabular-nums">{impact.totalFundedMeals}</p>
            </div>
            <div className="card space-y-1">
              <p className="text-xs text-[#17231C]/65">Vouchers claimed</p>
              <p className="text-3xl font-extrabold tabular-nums">{impact.totalClaimedVouchers}</p>
            </div>
            <div className="card space-y-1">
              <p className="text-xs text-[#17231C]/65">Handovers confirmed</p>
              <p className="text-3xl font-extrabold tabular-nums text-[#174D36]">{impact.totalRedeemedMeals}</p>
            </div>
            <div className="card space-y-1">
              <p className="text-xs text-[#17231C]/65">Unclaimed pool</p>
              <p className="text-3xl font-extrabold tabular-nums">{impact.remainingAvailableMeals}</p>
            </div>
            <div className="card space-y-1 col-span-2 lg:col-span-1">
              <p className="text-xs text-[#17231C]/65">Test sats settled</p>
              <p className="text-2xl font-extrabold tabular-nums">{impact.totalTestSatsFunded.toLocaleString()}</p>
            </div>
          </div>

          <section className="space-y-3">
            <h2>Campus breakdown</h2>
            <div className="card overflow-x-auto p-0">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#DCE5DB] text-xs text-[#17231C]/65">
                    <th className="py-3 px-4 font-semibold">Campus</th>
                    <th className="py-3 px-4 font-semibold text-right">Kitchens</th>
                    <th className="py-3 px-4 font-semibold text-right">Funded</th>
                    <th className="py-3 px-4 font-semibold text-right">Claimed</th>
                    <th className="py-3 px-4 font-semibold text-right">Redeemed</th>
                    <th className="py-3 px-4 font-semibold text-right">Available</th>
                  </tr>
                </thead>
                <tbody>
                  {impact.byCampus.map((row) => (
                    <tr key={row.campusId} className="border-b border-[#DCE5DB]/60 last:border-b-0">
                      <td className="py-3 px-4">
                        <span className="font-bold block">{row.campusName}</span>
                        <span className="text-xs text-[#17231C]/65">{row.city}</span>
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums">{row.activeKitchens}</td>
                      <td className="py-3 px-4 text-right tabular-nums font-semibold">{row.fundedMeals}</td>
                      <td className="py-3 px-4 text-right tabular-nums">{row.claimedVouchers}</td>
                      <td className="py-3 px-4 text-right tabular-nums font-bold text-[#174D36]">{row.redeemedMeals}</td>
                      <td className="py-3 px-4 text-right tabular-nums">{row.remainingMeals}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
