import { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  HeartHandshake,
  Hash,
  Lock,
  Mail,
  MapPin,
  Shield,
  Store,
  User,
  Utensils,
  Zap,
} from 'lucide-react';
import {
  CAMPUS_OPTIONS,
  currentUser,
  emailTaken,
  getLocal,
  loginAs,
  loginWithIdentifier,
  signupSponsor,
  signupStudent,
  signupVendor,
  useLocal,
  type AnyRole,
  type AuthResult,
  type PublicRole,
} from '../lib/accounts.ts';
import { ClayBotanicalLeft, ClayBowlRight, ClayPeekingAuthCharacter, SatsMealLogoMark } from '../components/Illustrations.tsx';
import { IconField } from '../components/ui.tsx';

const ROLE_META: Record<PublicRole, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  sponsor: { label: 'Sponsor', icon: HeartHandshake },
  student: { label: 'Student', icon: GraduationCap },
  vendor: { label: 'Vendor', icon: Store },
};

interface AuthViewProps {
  role: AnyRole;
  mode: 'login' | 'signup';
  navigate: (to: string) => void;
  onAuthed: (role: AnyRole, label: string) => Promise<void>;
}

export function AuthView({ role, mode, navigate, onAuthed }: AuthViewProps) {
  const local = useLocal();
  const isAdmin = role === 'admin';
  const pub: PublicRole = isAdmin ? 'sponsor' : (role as PublicRole);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const [fullName, setFullName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [extraA, setExtraA] = useState(''); // organization / department / cuisine
  const [extraB, setExtraB] = useState(''); // location / matric
  const [campusId, setCampusId] = useState(CAMPUS_OPTIONS[1].id);

  const finish = async (res: AuthResult) => {
    if (!res.ok) {
      setError(res.error);
      return;
    }
    const u = currentUser(getLocal());
    setBusy(true);
    try {
      await onAuthed(res.role, u?.name ?? res.role);
    } catch {
      // The sandbox API session is re-issued on the first protected action.
    }
    setBusy(false);
    navigate(res.role === 'admin' ? '/admin' : `/${res.role}`);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isAdmin) {
      if (!password.trim()) return setError('Enter any demo password to open the admin console.');
      void finish(loginAs('admin'));
      return;
    }
    if (mode === 'login') {
      if (!identifier.trim()) return setError('Enter your demo email, name or matric number.');
      if (!password.trim()) return setError('Enter any demo password to continue.');
      void finish(loginWithIdentifier(pub, identifier));
      return;
    }
    if (!fullName.trim()) return setError(pub === 'vendor' ? 'Enter your food stall or business name.' : 'Enter your full name.');
    if (!/^\S+@\S+\.\S+$/.test(identifier.trim())) return setError('Enter a valid email address.');
    if (emailTaken(identifier)) return setError('That email already has a demo account. Log in instead.');
    if (password.trim().length < 4) return setError('Choose a demo password with at least 4 characters.');
    if (pub === 'student' && !extraB.trim()) return setError('Enter your matric number so admins can verify you.');

    if (pub === 'sponsor') {
      void finish(signupSponsor({ name: fullName, email: identifier, organization: extraA, location: extraB }));
    } else if (pub === 'student') {
      void finish(signupStudent({ fullName, email: identifier, campusId, department: extraA, matric: extraB }));
    } else {
      void finish(signupVendor({ businessName: fullName, ownerName, email: identifier, campusId, cuisine: extraA }));
    }
  };

  const social = (provider: string) => {
    setError('');
    setNotice(`Simulated ${provider} sign-in…`);
    window.setTimeout(() => {
      setNotice('');
      const sponsor = getLocal().sponsors[0];
      void finish(
        pub === 'sponsor'
          ? loginAs('sponsor', sponsor.id)
          : pub === 'student'
            ? loginAs('student', getLocal().students.find((s) => s.status === 'approved')?.id ?? '')
            : loginAs('vendor', getLocal().vendors.find((v) => v.status === 'approved')?.id ?? ''),
      );
    }, 500);
  };

  const quick =
    pub === 'sponsor'
      ? local.sponsors.slice(0, 3).map((s) => ({ id: s.id, label: s.name.split(' ')[0], sub: s.organization }))
      : pub === 'student'
        ? local.students.slice(0, 4).map((s) => ({ id: s.id, label: s.fullName.split(' ')[0], sub: s.status }))
        : local.vendors.slice(0, 4).map((v) => ({ id: v.id, label: v.businessName.split(' ')[0], sub: v.status }));

  const Heading = isAdmin ? 'Admin console' : mode === 'login' ? 'Welcome back' : 'Create your account';

  return (
    <div className="relative">
      <div className="hidden lg:block absolute left-0 bottom-6 pointer-events-none" aria-hidden="true">
        <ClayBotanicalLeft />
      </div>
      <div className="hidden lg:block absolute right-0 bottom-6 pointer-events-none" aria-hidden="true">
        <ClayBowlRight />
      </div>

      <div className="relative max-w-[460px] mx-auto space-y-4">
        <button type="button" onClick={() => navigate('/welcome')} className="btn-ghost text-xs !min-h-10">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Change role
        </button>

        <div className="card !p-6 sm:!p-8 space-y-5">
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center gap-2">
              <SatsMealLogoMark className="w-8 h-8" />
              <span className="font-extrabold tracking-[0.12em] text-[#174D36]">SATSMEAL</span>
            </div>
            <h1 className="!text-[1.75rem]">{Heading}</h1>
            <p className="text-sm text-[#17231C]/70">
              {isAdmin
                ? 'Program governance for approvals, packages and settings.'
                : mode === 'login'
                  ? `Log in as a ${ROLE_META[pub].label.toLowerCase()} to continue.`
                  : `Sign up as a ${ROLE_META[pub].label.toLowerCase()} and join the campus network.`}
            </p>
          </div>

          {!isAdmin && (
            <div role="tablist" aria-label="Choose role" className="flex gap-1 p-1 rounded-full bg-[#EEF3EC]">
              {(Object.keys(ROLE_META) as PublicRole[]).map((r) => {
                const Icon = ROLE_META[r].icon;
                const on = pub === r;
                return (
                  <button
                    key={r}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => navigate(`/${mode}/${r}`)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-10 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      on ? 'bg-white text-[#17231C] shadow-sm' : 'text-[#17231C]/65 hover:text-[#17231C]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {ROLE_META[r].label}
                  </button>
                );
              })}
            </div>
          )}

          {!isAdmin && (
            <div className="-mb-4 relative z-10 pointer-events-none">
              <ClayPeekingAuthCharacter role={pub} />
            </div>
          )}

          <form onSubmit={submit} className="relative z-20 rounded-2xl tint-sage p-4 space-y-3" noValidate>
            {mode === 'signup' && !isAdmin && (
              <>
                <IconField
                  icon={pub === 'vendor' ? Store : User}
                  placeholder={pub === 'vendor' ? 'Food stall / business name' : 'Full name'}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  aria-label="Name"
                  autoComplete="name"
                />
                {pub === 'vendor' && (
                  <IconField icon={User} placeholder="Owner name" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} aria-label="Owner name" />
                )}
                {pub !== 'sponsor' && (
                  <IconField icon={MapPin} as="select" value={campusId} onChange={(e) => setCampusId(e.target.value)} aria-label="Campus">
                    {CAMPUS_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </IconField>
                )}
                <IconField
                  icon={pub === 'sponsor' ? Building2 : pub === 'student' ? GraduationCap : Utensils}
                  placeholder={pub === 'sponsor' ? 'Organization or giving circle' : pub === 'student' ? 'Department (e.g. Computer Science)' : 'Cuisine (e.g. Rice & stews)'}
                  value={extraA}
                  onChange={(e) => setExtraA(e.target.value)}
                  aria-label="Details"
                />
                {pub !== 'vendor' && (
                  <IconField
                    icon={pub === 'sponsor' ? MapPin : Hash}
                    placeholder={pub === 'sponsor' ? 'Location (city, country)' : 'Matric number'}
                    value={extraB}
                    onChange={(e) => setExtraB(e.target.value)}
                    aria-label={pub === 'sponsor' ? 'Location' : 'Matric number'}
                  />
                )}
              </>
            )}

            {!isAdmin && (
              <IconField
                icon={Mail}
                type={mode === 'signup' ? 'email' : 'text'}
                placeholder={mode === 'login' ? 'Email, name or matric number' : 'Email address'}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                aria-label="Email"
                autoComplete="username"
              />
            )}

            <label className="icon-field">
              <span className="icon-dot" aria-hidden="true">
                {isAdmin ? <Shield className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              </span>
              <input
                type={showPw ? 'text' : 'password'}
                placeholder={mode === 'login' || isAdmin ? 'Any demo password' : 'Create a demo password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-label="Password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#17231C]/60 hover:bg-[#EEF3EC] cursor-pointer shrink-0"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </label>

            {mode === 'login' && !isAdmin && (
              <div className="flex justify-end">
                <button type="button" onClick={() => setForgot((v) => !v)} className="text-xs font-semibold text-[#174D36] hover:underline cursor-pointer">
                  Forgot password?
                </button>
              </div>
            )}
            {forgot && (
              <p className="text-xs rounded-xl bg-white border border-[#DCE5DB] p-3 text-[#17231C]/75">
                This is a sandbox: any password works. Use your demo email, name or matric number, or pick a demo account below.
              </p>
            )}

            {mode === 'signup' && (pub === 'student' || pub === 'vendor') && !isAdmin && (
              <p className="text-xs rounded-xl bg-[#FBF0D6] border border-[#B48020]/20 p-3 text-[#7A5410]">
                {pub === 'student' ? 'Student' : 'Vendor'} accounts are reviewed by a program admin before you can {pub === 'student' ? 'claim meals' : 'redeem vouchers'}.
              </p>
            )}

            {error && (
              <p role="alert" className="text-xs font-semibold text-[#B42318]">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="text-xs font-semibold text-[#174D36]">
                {notice}
              </p>
            )}

            <button type="submit" disabled={busy} className="btn w-full">
              {busy ? 'Signing in…' : isAdmin ? 'Enter admin console' : mode === 'login' ? 'Log in' : 'Create account'}
            </button>
          </form>

          {!isAdmin && (
            <>
              <div className="flex items-center gap-3 text-xs text-[#17231C]/50">
                <span className="h-px flex-1 bg-[#DCE5DB]" />
                or continue with a simulated sign-in
                <span className="h-px flex-1 bg-[#DCE5DB]" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {['Google', 'Apple', 'iPayBTC'].map((p) => (
                  <button key={p} type="button" onClick={() => social(p)} className="btn-ghost text-xs !px-2">
                    {p === 'iPayBTC' && <Zap className="w-3.5 h-3.5 text-[#F7931A]" aria-hidden="true" />}
                    {p}
                  </button>
                ))}
              </div>

              {mode === 'login' && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#17231C]/65">Quick demo accounts</p>
                  <div className="flex flex-wrap gap-2">
                    {quick.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => void finish(loginAs(pub, q.id))}
                        className="rounded-full border border-[#DCE5DB] bg-white px-3 py-1.5 text-xs hover:bg-[#FAF7F0] cursor-pointer"
                      >
                        <span className="font-bold">{q.label}</span> <span className="text-[#17231C]/55 capitalize">· {q.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-center text-sm text-[#17231C]/75">
                {mode === 'login' ? 'New to SatsMeal?' : 'Already registered?'}{' '}
                <button
                  type="button"
                  onClick={() => navigate(`/${mode === 'login' ? 'signup' : 'login'}/${pub}`)}
                  className="font-bold text-[#174D36] hover:underline cursor-pointer"
                >
                  {mode === 'login' ? 'Create an account' : 'Log in'}
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
