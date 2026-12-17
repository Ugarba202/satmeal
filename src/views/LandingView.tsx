import type { AppSnapshot } from '../shared/types.ts';
import { FoodImage } from '../components/FoodImage.tsx';
import { CardGridSkeleton, ImpactStripSkeleton } from '../components/Skeletons.tsx';
import { ArrowRight, EyeOff, GraduationCap, HeartHandshake, ShieldCheck, Store, Repeat } from 'lucide-react';
import { ClayBowlRight } from '../components/Illustrations.tsx';

interface LandingViewProps {
  snapshot: AppSnapshot | null;
  loading: boolean;
  navigate: (to: string) => void;
}


const ROLE_CARDS = [
  {
    role: 'sponsor',
    title: 'For sponsors',
    icon: HeartHandshake,
    tint: 'tint-peach',
    dot: 'bg-[#E05D22]',
    points: ['Choose a campus kitchen and meal pack', 'Pay with simulated Lightning test sats', 'Follow verified handovers in your impact view'],
  },
  {
    role: 'student',
    title: 'For students',
    icon: GraduationCap,
    tint: 'tint-sage',
    dot: 'bg-[#174D36]',
    points: ['Apply once and get approved by an admin', 'Claim one funded meal in English or Hausa', 'Show a rotating QR with an offline code'],
  },
  {
    role: 'vendor',
    title: 'For campus vendors',
    icon: Store,
    tint: 'tint-butter',
    dot: 'bg-[#C98519]',
    points: ['Manage meal packages and daily capacity', 'Scan or type codes to confirm handover', 'Track redemptions and simulated payouts'],
  },
] as const;

const TRUST = [
  { title: 'Zero student identity exposure', body: 'Sponsors and vendors only ever see meals and kitchens, never student names.', icon: EyeOff },
  { title: 'Admin vetting for everyone', body: 'Every student and campus kitchen is reviewed before they can claim or redeem.', icon: ShieldCheck },
  { title: 'No double claims or redemptions', body: 'Single-use vouchers and replay rejection are checked at every handover.', icon: Repeat },
];

const HERO_IMAGE = '/src/assets/images/hero_campus_canteen_1797535509014.jpg';

export function LandingView({ snapshot, loading, navigate }: LandingViewProps) {
  const impact = snapshot?.impact;

  return (
    <div className="space-y-14">
      <section className="grid gap-8 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5 py-2">
          <p className="text-xs font-semibold tracking-wide text-[#174D36]">
            Campus Meal Sponsorship · Sandbox Demo
          </p>
          <h1>Sponsor a hot campus meal with Bitcoin.</h1>
          <p className="text-base sm:text-lg text-[#17231C]/80 max-w-xl">
            Sponsors prepay approved campus kitchens using simulated test sats. Students claim rotating QR vouchers without needing a Bitcoin wallet, and vendors confirm meal handover in one scan.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button type="button" onClick={() => navigate('/signup/sponsor')} className="btn">
              Sponsor meals now
            </button>
            <button type="button" onClick={() => navigate('/signup/student')} className="btn-alt">
              Claim as student
            </button>
            <button type="button" onClick={() => navigate('/welcome')} className="btn-ghost">
              Log in
            </button>
          </div>
          <p className="text-xs text-[#17231C]/65">
            Simulated Lightning settlement only · No real sats or mainnet funds · iPayBTC integration is a proposal
          </p>
        </div>

        <div className="lg:col-span-6 flex">
          <div className="w-full rounded-2xl overflow-hidden border border-[#DCE5DB] bg-[#EAE5DA] min-h-[260px] lg:min-h-[380px]">
            <img
              src={HERO_IMAGE}
              alt="University campus canteen counter serving freshly prepared hot meals"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section aria-label="Sandbox impact summary">
        {loading && !impact ? (
          <ImpactStripSkeleton />
        ) : impact ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card space-y-1">
              <p className="text-xs font-medium text-[#17231C]/65">Funded meals (sandbox)</p>
              <p className="text-3xl font-extrabold tabular-nums text-[#17231C]">{impact.totalFundedMeals}</p>
            </div>
            <div className="card space-y-1">
              <p className="text-xs font-medium text-[#17231C]/65">Vouchers claimed</p>
              <p className="text-3xl font-extrabold tabular-nums text-[#17231C]">{impact.totalClaimedVouchers}</p>
            </div>
            <div className="card space-y-1">
              <p className="text-xs font-medium text-[#17231C]/65">Handovers confirmed</p>
              <p className="text-3xl font-extrabold tabular-nums text-[#174D36]">{impact.totalRedeemedMeals}</p>
            </div>
            <div className="card space-y-1">
              <p className="text-xs font-medium text-[#17231C]/65">Approved kitchens</p>
              <p className="text-3xl font-extrabold tabular-nums text-[#17231C]">{impact.activeKitchens}</p>
            </div>
          </div>
        ) : null}
      </section>

      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2>How SatsMeal works</h2>
            <p className="text-sm text-[#17231C]/70">Three verified steps from sponsorship to counter handover.</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="card space-y-2">
            <p className="text-xs font-bold text-[#174D36]">01. Prepay a kitchen</p>
            <h3>Sponsor selects campus meals</h3>
            <p className="text-sm text-[#17231C]/75">
              Server pricing reserves kitchen capacity and creates a sandbox invoice. Once settled, meal entitlements enter that kitchen’s live pool.
            </p>
          </div>
          <div className="card space-y-2">
            <p className="text-xs font-bold text-[#174D36]">02. Claim with zero crypto</p>
            <h3>Student gets a rotating QR</h3>
            <p className="text-sm text-[#17231C]/75">
              Approved students claim one funded meal in English or Hausa and receive a cryptographic QR token plus an offline manual code.
            </p>
          </div>
          <div className="card space-y-2">
            <p className="text-xs font-bold text-[#174D36]">03. Single-use handover</p>
            <h3>Vendor verifies and redeems</h3>
            <p className="text-sm text-[#17231C]/75">
              Kitchen staff scan the QR or type the code to confirm handover. Replays are rejected immediately on the server.
            </p>
          </div>
        </div>
      </section>


      <section className="space-y-5" aria-label="Who SatsMeal is for">
        <div>
          <h2>Built for every seat at the table</h2>
          <p className="text-sm text-[#17231C]/70">One sandbox network, three roles, one verified meal handover.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {ROLE_CARDS.map((r) => {
            const Icon = r.icon;
            return (
              <article key={r.role} className={`rounded-2xl p-6 flex flex-col justify-between gap-5 ${r.tint}`}>
                <div className="space-y-3">
                  <span className={`medallion w-12 h-12 rounded-2xl ${r.dot} text-white flex items-center justify-center`}>
                    <Icon className="w-6 h-6" />
                  </span>
                  <h3 className="text-lg">{r.title}</h3>
                  <ul className="space-y-1.5 text-sm text-[#17231C]/80 list-disc pl-5">
                    {r.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn !min-h-10 text-xs" onClick={() => navigate(`/signup/${r.role}`)}>
                    Join as {r.role}
                  </button>
                  <button type="button" className="btn-ghost !min-h-10 text-xs" onClick={() => navigate(`/login/${r.role}`)}>
                    Log in
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3" aria-label="Trust and safety">
        {TRUST.map((t) => {
          const Icon = t.icon;
          return (
            <div key={t.title} className="card flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl tint-sage flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#174D36]" aria-hidden="true" />
              </span>
              <div className="space-y-0.5">
                <h3 className="text-sm">{t.title}</h3>
                <p className="text-xs text-[#17231C]/70">{t.body}</p>
              </div>
            </div>
          );
        })}
      </section>


      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2>Multi-campus meal catalog</h2>
            <p className="text-sm text-[#17231C]/70">
              Live meal packages across Bayero Kano, ABU Zaria, and UniAbuja kitchens.
            </p>
          </div>
          <button type="button" onClick={() => navigate('/sponsor')} className="btn-ghost text-xs">
            View full catalog
          </button>
        </div>

        {loading && !snapshot ? (
          <CardGridSkeleton count={4} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(snapshot?.meals ?? [])
              .filter((m) => m.active)
              .slice(0, 4)
              .map((meal) => {
                const vendor = snapshot?.vendors.find((v) => v.id === meal.vendorId);
                const campus = snapshot?.campuses.find((c) => c.id === meal.campusId);
                return (
                  <article key={meal.id} className="card group flex flex-col justify-between gap-4 p-4">
                    <div className="space-y-3">
                      <FoodImage src={meal.imageUrl} alt={meal.name} />
                      <div className="space-y-1">
                        <p className="text-xs text-[#17231C]/65 truncate">
                          {campus?.shortName ?? meal.campusId} · {vendor?.name ?? meal.vendorId}
                        </p>
                        <h3 className="text-base font-bold text-[#17231C]">{meal.name}</h3>
                        <p className="text-xs text-[#17231C]/70 line-clamp-2">{meal.description}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#DCE5DB]/70 flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold tabular-nums text-[#17231C]">
                        {meal.unitSats.toLocaleString()} test sats
                      </span>
                      <span className="font-semibold tabular-nums text-[#174D36]">
                        {meal.fundedAvailable} ready
                      </span>
                    </div>
                  </article>
                );
              })}
          </div>
        )}
      </section>

      <section className="relative overflow-hidden rounded-3xl bg-[#174D36] text-white px-6 py-10 sm:px-10 sm:py-12">
        <div className="hidden md:block absolute right-6 -bottom-2 opacity-95 pointer-events-none" aria-hidden="true">
          <ClayBowlRight />
        </div>
        <div className="relative max-w-xl space-y-4">
          <p className="text-xs font-semibold tracking-wide text-white/70">Small sats · Real meals · Better futures</p>
          <h2 className="!text-white">Ready to put a hot meal on a student&rsquo;s tray?</h2>
          <p className="text-sm text-white/80">
            Create a free sandbox account in under a minute. No real funds move, and every handover is verified at the counter.
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-alt" onClick={() => navigate('/welcome')}>
              Get started
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button type="button" className="inline-flex items-center justify-center min-h-11 px-5 rounded-full font-semibold text-sm border border-white/40 text-white hover:bg-white/10 cursor-pointer" onClick={() => navigate('/impact')}>
              See public impact
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
