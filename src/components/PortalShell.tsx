import type { ReactNode } from 'react';
import { ArrowRight, LogOut } from 'lucide-react';
import { ClayAvatarBadge } from './Illustrations.tsx';
import { StatusChip } from './ui.tsx';
import {
  currentUser,
  loginAs,
  signOut,
  useLocal,
  type AnyRole,
} from '../lib/accounts.ts';
import { firstName } from '../lib/format.ts';

export interface PortalTab {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_TINT: Record<AnyRole, string> = {
  sponsor: 'tint-peach',
  student: 'tint-sage',
  vendor: 'tint-butter',
  admin: 'tint-sky',
};

const ROLE_LABEL: Record<AnyRole, string> = {
  sponsor: 'Sponsor',
  student: 'Student',
  vendor: 'Vendor',
  admin: 'Admin',
};

/** Role-aware header strip + tab bar that wraps every portal page. */
export function PortalShell({
  role,
  path,
  tabs,
  navigate,
  onSessionChange,
  children,
}: {
  role: AnyRole;
  path: string;
  tabs: PortalTab[];
  navigate: (to: string) => void;
  onSessionChange: (role: AnyRole, label: string) => void;
  children: ReactNode;
}) {
  const local = useLocal();
  const user = currentUser(local);
  if (!user) return null;

  const options =
    role === 'sponsor'
      ? local.sponsors.map((s) => ({ id: s.id, label: s.name }))
      : role === 'student'
        ? local.students.map((s) => ({ id: s.id, label: `${s.fullName} · ${s.status}` }))
        : role === 'vendor'
          ? local.vendors.map((v) => ({ id: v.id, label: `${v.businessName} · ${v.status}` }))
          : [];

  const isActive = (href: string) => {
    const within = (h: string) => path === h || path.startsWith(`${h}/`);
    if (!within(href)) return false;
    // the most specific matching tab wins
    return !tabs.some((o) => o.href !== href && o.href.length > href.length && within(o.href));
  };

  return (
    <div className="space-y-6">
      <section className={`rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${ROLE_TINT[role]}`}>
        <div className="flex items-center gap-3 min-w-0">
          <ClayAvatarBadge name={user.name} tone={user.tone} role={role} size="lg" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#17231C]/65">{ROLE_LABEL[role]} portal</p>
            <p className="text-lg font-extrabold tracking-tight truncate">Welcome back, {firstName(user.name)}</p>
            <div className="flex items-center gap-2 text-xs text-[#17231C]/70">
              <span className="truncate">{user.sub}</span>
              {role !== 'admin' && role !== 'sponsor' && <StatusChip status={user.status} />}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {options.length > 1 && (
            <select
              aria-label={`Switch demo ${role} account`}
              value={user.id}
              onChange={(e) => {
                const next = options.find((o) => o.id === e.target.value);
                loginAs(role, e.target.value);
                onSessionChange(role, next?.label ?? role);
              }}
              className="!w-auto max-w-[230px] !rounded-full !py-2 text-xs font-semibold"
            >
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
          <button type="button" onClick={() => navigate('/account')} className="btn-ghost text-xs !min-h-10">
            Account
          </button>
          <button
            type="button"
            onClick={() => {
              signOut();
              navigate('/welcome');
            }}
            className="btn-ghost text-xs !min-h-10"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </section>

      <nav aria-label={`${ROLE_LABEL[role]} sections`} className="flex gap-1.5 overflow-x-auto -mx-1 px-1 pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = isActive(t.href);
          return (
            <a
              key={t.href}
              href={t.href}
              aria-current={active ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate(t.href);
              }}
              className="tab-pill"
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </a>
          );
        })}
      </nav>

      {children}
    </div>
  );
}

/** Shown when a portal is opened without the matching sign-in. */
export function RoleGate({
  role,
  signedInAs,
  navigate,
}: {
  role: AnyRole;
  signedInAs: AnyRole | null;
  navigate: (to: string) => void;
}) {
  const label = ROLE_LABEL[role].toLowerCase();
  return (
    <div className="card max-w-lg mx-auto text-center space-y-4 py-10">
      <div className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center ${ROLE_TINT[role]}`}>
        <ClayAvatarBadge name={ROLE_LABEL[role]} tone="sage" role={role} size="md" />
      </div>
      <h1 className="!text-2xl">Sign in as a {label} to continue</h1>
      <p className="text-sm text-[#17231C]/75">
        {signedInAs
          ? `You are currently signed in as a ${signedInAs}. This area is only for ${label} accounts.`
          : `This area is only for ${label} accounts. Log in with a demo account or create a new one in seconds.`}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" className="btn" onClick={() => navigate(`/login/${role}`)}>
          Log in as {label}
        </button>
        {role !== 'admin' && (
          <button type="button" className="btn-ghost" onClick={() => navigate(`/signup/${role}`)}>
            Create {label} account
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
