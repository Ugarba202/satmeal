import { LogOut } from 'lucide-react';
import { CAMPUS_OPTIONS, currentUser, getLocal, signOut, useLocal } from '../lib/accounts.ts';
import { ClayAvatarBadge } from '../components/Illustrations.tsx';
import { PageHeading, StatusChip } from '../components/ui.tsx';
import { formatDateTime } from '../lib/format.ts';

export function AccountView({ navigate }: { navigate: (to: string) => void }) {
  const local = useLocal();
  const user = currentUser(local);

  if (!user) {
    return (
      <div className="card max-w-md mx-auto text-center space-y-4">
        <h1 className="!text-2xl">You are not signed in</h1>
        <button type="button" className="btn" onClick={() => navigate('/welcome')}>
          Log in or sign up
        </button>
      </div>
    );
  }

  const s = getLocal();
  const rows: Array<[string, string]> = [];
  if (user.role === 'sponsor') {
    const a = s.sponsors.find((x) => x.id === user.id);
    if (a) rows.push(['Organization', a.organization], ['Location', a.location], ['Email', a.email], ['Joined', formatDateTime(a.joinedAt)]);
  } else if (user.role === 'student') {
    const a = s.students.find((x) => x.id === user.id);
    if (a) rows.push(['Private alias', a.alias], ['Email', a.email], ['Matric number', a.matric], ['Department', a.department], ['Campus', CAMPUS_OPTIONS.find((c) => c.id === a.campusId)?.name ?? a.campusId], ['Applied', formatDateTime(a.appliedAt)]);
  } else if (user.role === 'vendor') {
    const a = s.vendors.find((x) => x.id === user.id);
    if (a) rows.push(['Owner', a.ownerName], ['Email', a.email], ['Cuisine', a.cuisine], ['Campus', CAMPUS_OPTIONS.find((c) => c.id === a.campusId)?.name ?? a.campusId], ['Applied', formatDateTime(a.appliedAt)]);
  } else {
    rows.push(['Access', 'Program governance (demo)']);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeading eyebrow="Account" title="Your profile" />
      <div className="card space-y-5">
        <div className="flex items-center gap-4">
          <ClayAvatarBadge name={user.name} tone={user.tone} role={user.role} size="lg" />
          <div className="min-w-0">
            <p className="text-lg font-extrabold truncate">{user.name}</p>
            <div className="flex items-center gap-2 text-sm text-[#17231C]/70 capitalize">
              {user.role}
              {user.role !== 'admin' && user.role !== 'sponsor' && <StatusChip status={user.status} />}
            </div>
          </div>
        </div>
        <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 text-sm border-t border-[#DCE5DB]/70 pt-4">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-[#17231C]/60">{k}</dt>
              <dd className="font-semibold break-words">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" className="btn" onClick={() => navigate(user.role === 'admin' ? '/admin' : `/${user.role}`)}>
            Open dashboard
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              signOut();
              navigate('/welcome');
            }}
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
