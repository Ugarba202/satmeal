import { useState } from 'react';
import { ArrowRight, Globe, GraduationCap, HeartHandshake, LogIn, Store, UserPlus } from 'lucide-react';
import { ClayBotanicalLeft, ClayBowlRight, SatsMealLogoMark } from '../components/Illustrations.tsx';
import type { PublicRole } from '../lib/accounts.ts';

const ROLES: Array<{
  role: PublicRole;
  title: string;
  body: string;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
  dot: string;
}> = [
  {
    role: 'sponsor',
    title: 'Sponsor',
    body: 'Fund hot campus meals with test sats from anywhere in the world and follow verified handovers.',
    icon: HeartHandshake,
    tint: 'tint-peach',
    dot: 'bg-[#E05D22]',
  },
  {
    role: 'student',
    title: 'Student',
    body: 'Apply once, claim one funded meal at a time, and show a private rotating QR at the counter.',
    icon: GraduationCap,
    tint: 'tint-sage',
    dot: 'bg-[#174D36]',
  },
  {
    role: 'vendor',
    title: 'Campus vendor',
    body: 'Verify student vouchers at your stall, confirm handover and track your redemptions.',
    icon: Store,
    tint: 'tint-butter',
    dot: 'bg-[#C98519]',
  },
];

export function EntryView({ navigate }: { navigate: (to: string) => void }) {
  const [selected, setSelected] = useState<PublicRole>('sponsor');
  const active = ROLES.find((r) => r.role === selected) ?? ROLES[0];

  return (
    <div className="relative">
      <div className="hidden xl:block absolute -left-4 bottom-0 pointer-events-none opacity-90" aria-hidden="true">
        <ClayBotanicalLeft />
      </div>
      <div className="hidden xl:block absolute -right-4 bottom-0 pointer-events-none opacity-90" aria-hidden="true">
        <ClayBowlRight />
      </div>

      <div className="relative max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <SatsMealLogoMark className="w-12 h-12 mx-auto" />
          <p className="text-xs font-semibold tracking-wide text-[#174D36]">Small sats · Real meals · Better futures</p>
          <h1>Welcome to SatsMeal. How would you like to join?</h1>
          <p className="text-sm sm:text-base text-[#17231C]/75">
            Pick your role, then log in with a demo account or create a new one. Everything runs as a sandbox with test sats.
          </p>
        </div>

        <div role="radiogroup" aria-label="Choose your role" className="grid gap-4 md:grid-cols-3">
          {ROLES.map((item) => {
            const Icon = item.icon;
            const isSelected = selected === item.role;
            return (
              <button
                key={item.role}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelected(item.role)}
                className={`text-left rounded-2xl p-5 border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                  isSelected ? `${item.tint} !border-[#174D36] -translate-y-0.5` : 'bg-white border-[#DCE5DB] hover:border-[#9EB5A3]'
                }`}
              >
                <div className="space-y-3">
                  <span className={`medallion w-12 h-12 rounded-2xl ${item.dot} text-white flex items-center justify-center`}>
                    <Icon className="w-6 h-6" />
                  </span>
                  <h2 className="text-lg">{item.title}</h2>
                  <p className="text-sm text-[#17231C]/75">{item.body}</p>
                </div>
                <span className="flex items-center justify-between text-xs font-bold pt-3 border-t border-[#17231C]/10">
                  <span className={isSelected ? 'text-[#174D36]' : 'text-[#17231C]/55'}>
                    {isSelected ? 'Selected' : 'Select role'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>

        <div className="card tint-sage flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="text-xs font-semibold text-[#174D36]">Continuing as {active.title.toLowerCase()}</p>
            <p className="text-base font-bold">Already have an account, or are you new?</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" className="btn" onClick={() => navigate(`/login/${selected}`)}>
              <LogIn className="w-4 h-4" aria-hidden="true" />
              Log in
            </button>
            <button type="button" className="btn-ghost" onClick={() => navigate(`/signup/${selected}`)}>
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              Sign up
            </button>
          </div>
        </div>

        <div className="text-center">
          <button type="button" onClick={() => navigate('/')} className="btn-ghost text-xs">
            <Globe className="w-4 h-4" aria-hidden="true" />
            Explore the public website
          </button>
        </div>
      </div>
    </div>
  );
}
