import type { ComponentType, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Approval } from '../lib/accounts.ts';

const CHIP_TONES: Record<string, string> = {
  approved: 'bg-[#E4EDE7] text-[#174D36]',
  active: 'bg-[#E4EDE7] text-[#174D36]',
  paid: 'bg-[#E4EDE7] text-[#174D36]',
  funded: 'bg-[#E4EDE7] text-[#174D36]',
  redeemed: 'bg-[#E2EDF4] text-[#1D4866]',
  pending: 'bg-[#FBF0D6] text-[#7A5410]',
  timeout: 'bg-[#FBF0D6] text-[#7A5410]',
  rejected: 'bg-[#FEF3F2] text-[#B42318]',
  expired: 'bg-[#EAE5DA] text-[#17231C]/70',
  suspended: 'bg-[#FEF3F2] text-[#B42318]',
};

export function StatusChip({ status, label }: { status: Approval | string; label?: string }) {
  return (
    <span className={`chip ${CHIP_TONES[status] ?? 'bg-[#EAE5DA] text-[#17231C]/70'}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
      <span className="capitalize">{label ?? status}</span>
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = 'plain',
  icon: Icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: 'plain' | 'peach' | 'sage' | 'butter' | 'sky';
  icon?: LucideIcon;
}) {
  const cls = tone === 'plain' ? 'bg-white border border-[#DCE5DB]' : `tint-${tone}`;
  return (
    <div className={`rounded-2xl p-5 space-y-1 ${cls}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#17231C]/65">{label}</p>
        {Icon && <Icon className="w-4 h-4 text-[#17231C]/45" aria-hidden="true" />}
      </div>
      <p className="text-3xl font-extrabold tabular-nums text-[#17231C]">{value}</p>
      {hint && <p className="text-xs text-[#17231C]/60">{hint}</p>}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="card text-center py-10 space-y-3">
      <div className="mx-auto w-12 h-12 rounded-2xl tint-sage flex items-center justify-center">
        <Icon className="w-6 h-6 text-[#174D36]" aria-hidden="true" />
      </div>
      <h3 className="text-base">{title}</h3>
      <p className="text-sm text-[#17231C]/70 max-w-sm mx-auto">{body}</p>
      {action}
    </div>
  );
}

export function IconField({
  icon: Icon,
  as = 'input',
  children,
  ...rest
}: {
  icon: ComponentType<{ className?: string }>;
  as?: 'input' | 'select';
  children?: ReactNode;
} & InputHTMLAttributes<HTMLInputElement> &
  SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className="icon-field">
      <span className="icon-dot" aria-hidden="true">
        <Icon className="w-4 h-4" />
      </span>
      {as === 'select' ? (
        <select {...(rest as SelectHTMLAttributes<HTMLSelectElement>)}>{children}</select>
      ) : (
        <input {...(rest as InputHTMLAttributes<HTMLInputElement>)} />
      )}
    </label>
  );
}

export function PageHeading({
  eyebrow,
  title,
  body,
  action,
}: {
  eyebrow: string;
  title: ReactNode;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-[#174D36]">{eyebrow}</p>
        <h1>{title}</h1>
        {body && <p className="text-sm text-[#17231C]/75 max-w-2xl">{body}</p>}
      </div>
      {action}
    </div>
  );
}
