/**
 * Client-only account layer (no backend).
 * Holds demo accounts, application approvals, sessions, meal bundles and
 * platform settings in localStorage. The existing sandbox API keeps owning
 * orders, vouchers and redemptions.
 */
import { useSyncExternalStore } from 'react';

export type Approval = 'approved' | 'pending' | 'rejected';
export type Tone = 'peach' | 'sage' | 'butter' | 'sky';
export type PublicRole = 'sponsor' | 'student' | 'vendor';
export type AnyRole = PublicRole | 'admin';

export interface SponsorAccount {
  id: string;
  name: string;
  organization: string;
  location: string;
  email: string;
  tone: Tone;
  joinedAt: number;
}

export interface StudentAccount {
  id: string;
  fullName: string;
  alias: string;
  email: string;
  campusId: string;
  department: string;
  matric: string;
  status: Approval;
  appliedAt: number;
  tone: Tone;
}

export interface VendorAccount {
  id: string;
  businessName: string;
  ownerName: string;
  campusId: string;
  kitchenId: string;
  cuisine: string;
  email: string;
  status: Approval;
  appliedAt: number;
  tone: Tone;
}

export interface Bundle {
  id: string;
  label: string;
  mealCount: number;
  description: string;
  active: boolean;
  featured?: boolean;
}

export interface PlatformSettings {
  mealUnitPriceNgn: number;
  btcNgnRate: number;
  voucherExpiryHours: number;
  allowPublicImpactView: boolean;
}

export interface OrderMeta {
  method: string;
  sponsorId: string;
  sponsorName: string;
  bundleLabel?: string;
}

export interface ActivityItem {
  id: string;
  at: number;
  title: string;
  detail: string;
}

export interface Session {
  role: AnyRole;
  userId: string;
}

interface LocalState {
  sponsors: SponsorAccount[];
  students: StudentAccount[];
  vendors: VendorAccount[];
  bundles: Bundle[];
  settings: PlatformSettings;
  orderMeta: Record<string, OrderMeta>;
  activity: ActivityItem[];
  session: Session | null;
}

export const PAYMENT_METHODS = [
  'Simulated Lightning invoice',
  'Demo Bitcoin on-chain',
  'Demo NGN-to-sats bridge',
] as const;

export const CAMPUS_KITCHEN: Record<string, string> = {
  'bayero-kano': 'kitchen-a',
  'abu-zaria': 'kitchen-b',
  'uniabuja-main': 'kitchen-c',
};

export const CAMPUS_OPTIONS = [
  { id: 'bayero-kano', name: 'Bayero Campus (BUK Kano)' },
  { id: 'abu-zaria', name: 'ABU Samaru Campus (Zaria)' },
  { id: 'uniabuja-main', name: 'UniAbuja Main Campus' },
];

const STORAGE_KEY = 'satsmeal_local_v2';
const DAY = 86_400_000;

function seed(): LocalState {
  const now = Date.now();
  return {
    sponsors: [
      { id: 'sp-1', name: 'Adaeze Okonkwo', organization: 'Diaspora Giving Circle', location: 'Houston, USA', email: 'adaeze@diasporacircle.demo', tone: 'peach', joinedAt: now - 40 * DAY },
      { id: 'sp-2', name: 'Tunde Bakare', organization: 'Lagos Lightning Collective', location: 'Lagos, Nigeria', email: 'tunde@lagoslightning.demo', tone: 'butter', joinedAt: now - 26 * DAY },
      { id: 'sp-3', name: 'Chidi Nwosu', organization: 'Class of 2018 Alumni', location: 'Abuja, Nigeria', email: 'chidi@alumni2018.demo', tone: 'sky', joinedAt: now - 12 * DAY },
    ],
    students: [
      { id: 'st-1', fullName: 'Amina Yusuf', alias: 'Scholar #2041', email: 'amina@student.demo', campusId: 'bayero-kano', department: 'Computer Science', matric: 'BUK/22/CSC/0412', status: 'approved', appliedAt: now - 30 * DAY, tone: 'sage' },
      { id: 'st-2', fullName: 'Samuel Adeyemi', alias: 'Scholar #1187', email: 'samuel@student.demo', campusId: 'abu-zaria', department: 'Mechanical Engineering', matric: 'ABU/21/MEE/1187', status: 'approved', appliedAt: now - 22 * DAY, tone: 'butter' },
      { id: 'st-3', fullName: 'Chinedu Eze', alias: 'Scholar #3302', email: 'chinedu@student.demo', campusId: 'uniabuja-main', department: 'Law', matric: 'UA/23/LAW/3302', status: 'pending', appliedAt: now - 2 * DAY, tone: 'peach' },
      { id: 'st-4', fullName: 'Zainab Bello', alias: 'Scholar #0856', email: 'zainab@student.demo', campusId: 'abu-zaria', department: 'Pharmacy', matric: 'ABU/22/PHM/0856', status: 'approved', appliedAt: now - 15 * DAY, tone: 'sky' },
      { id: 'st-5', fullName: 'Ibrahim Musa', alias: 'Scholar #2719', email: 'ibrahim@student.demo', campusId: 'bayero-kano', department: 'Economics', matric: 'BUK/23/ECO/2719', status: 'pending', appliedAt: now - 1 * DAY, tone: 'sage' },
    ],
    vendors: [
      { id: 'vn-1', businessName: 'Mama Put Kitchen', ownerName: 'Hauwa Garba', campusId: 'bayero-kano', kitchenId: 'kitchen-a', cuisine: 'Rice & stews', email: 'mamaput@vendor.demo', status: 'approved', appliedAt: now - 60 * DAY, tone: 'peach' },
      { id: 'vn-2', businessName: 'Campus Grill & Rice', ownerName: 'Musa Danladi', campusId: 'abu-zaria', kitchenId: 'kitchen-b', cuisine: 'Grill & suya', email: 'campusgrill@vendor.demo', status: 'approved', appliedAt: now - 45 * DAY, tone: 'butter' },
      { id: 'vn-3', businessName: 'Buka Express', ownerName: 'Ngozi Obi', campusId: 'uniabuja-main', kitchenId: 'kitchen-c', cuisine: 'Local swallow meals', email: 'bukaexpress@vendor.demo', status: 'approved', appliedAt: now - 33 * DAY, tone: 'sage' },
      { id: 'vn-4', businessName: 'Naija Bowl Spot', ownerName: 'Yusuf Lawal', campusId: 'abu-zaria', kitchenId: 'kitchen-b', cuisine: 'Rice bowls', email: 'naijabowl@vendor.demo', status: 'pending', appliedAt: now - 3 * DAY, tone: 'sky' },
    ],
    bundles: [
      { id: 'bd-1', label: 'Starter Bowl Pack', mealCount: 3, description: 'A first gift: three hot meals for three students.', active: true },
      { id: 'bd-2', label: 'Weekly Campus Pack', mealCount: 7, description: 'One hot meal a day for a student for a full week.', active: true, featured: true },
      { id: 'bd-3', label: 'Study Group Pack', mealCount: 15, description: 'Feed a whole study group through a heavy revision stretch.', active: true },
      { id: 'bd-4', label: 'Exam Week Boost', mealCount: 25, description: 'Maximum single-invoice pack for exam-week support.', active: true },
    ],
    settings: { mealUnitPriceNgn: 1500, btcNgnRate: 98_000_000, voucherExpiryHours: 24, allowPublicImpactView: true },
    orderMeta: {},
    activity: [],
    session: null,
  };
}

function load(): LocalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...seed(), ...(JSON.parse(raw) as Partial<LocalState>) };
  } catch {
    // fall through to seed
  }
  return seed();
}

let state: LocalState = load();
const listeners = new Set<() => void>();

function commit(next: LocalState) {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage may be unavailable; state still lives in memory
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useLocal(): LocalState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function getLocal(): LocalState {
  return state;
}

const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;
const TONES: Tone[] = ['peach', 'sage', 'butter', 'sky'];
const pickTone = (): Tone => TONES[Math.floor(Math.random() * TONES.length)];

function log(s: LocalState, title: string, detail: string): LocalState {
  return { ...s, activity: [{ id: uid('act'), at: Date.now(), title, detail }, ...s.activity].slice(0, 40) };
}

/* ---------- selectors ---------- */

export interface CurrentUser {
  role: AnyRole;
  id: string;
  name: string;
  sub: string;
  tone: Tone;
  status: Approval;
  kitchenId?: string;
  campusId?: string;
  alias?: string;
}

export function currentUser(s: LocalState): CurrentUser | null {
  const sess = s.session;
  if (!sess) return null;
  if (sess.role === 'admin') {
    return { role: 'admin', id: 'admin', name: 'Program Admin', sub: 'SatsMeal governance', tone: 'sky', status: 'approved' };
  }
  if (sess.role === 'sponsor') {
    const u = s.sponsors.find((x) => x.id === sess.userId);
    return u ? { role: 'sponsor', id: u.id, name: u.name, sub: u.organization, tone: u.tone, status: 'approved' } : null;
  }
  if (sess.role === 'student') {
    const u = s.students.find((x) => x.id === sess.userId);
    return u
      ? { role: 'student', id: u.id, name: u.fullName, sub: u.alias, tone: u.tone, status: u.status, campusId: u.campusId, alias: u.alias }
      : null;
  }
  const u = s.vendors.find((x) => x.id === sess.userId);
  return u
    ? { role: 'vendor', id: u.id, name: u.businessName, sub: u.cuisine, tone: u.tone, status: u.status, kitchenId: u.kitchenId, campusId: u.campusId }
    : null;
}

/* ---------- auth ---------- */

export type AuthResult = { ok: true; role: AnyRole } | { ok: false; error: string };

export function loginWithIdentifier(role: PublicRole, identifier: string): AuthResult {
  const q = identifier.trim().toLowerCase();
  if (!q) return { ok: false, error: 'Enter your demo email, name or matric number.' };
  let id: string | undefined;
  if (role === 'sponsor') {
    id = state.sponsors.find((x) => x.email.toLowerCase() === q || x.name.toLowerCase().includes(q))?.id;
  } else if (role === 'student') {
    id = state.students.find((x) => x.email.toLowerCase() === q || x.matric.toLowerCase() === q || x.fullName.toLowerCase().includes(q))?.id;
  } else {
    id = state.vendors.find((x) => x.email.toLowerCase() === q || x.businessName.toLowerCase().includes(q) || x.ownerName.toLowerCase().includes(q))?.id;
  }
  if (!id) {
    return { ok: false, error: `No ${role} account matches that. Pick a demo account below or sign up.` };
  }
  commit({ ...state, session: { role, userId: id } });
  return { ok: true, role };
}

export function loginAs(role: AnyRole, userId = role === 'admin' ? 'admin' : ''): AuthResult {
  commit({ ...state, session: { role, userId } });
  return { ok: true, role };
}

export function loginDefault(role: PublicRole): AuthResult {
  const first =
    role === 'sponsor'
      ? state.sponsors[0]?.id
      : role === 'student'
        ? state.students.find((x) => x.status === 'approved')?.id
        : state.vendors.find((x) => x.status === 'approved')?.id;
  return loginAs(role, first ?? '');
}

export function signOut() {
  commit({ ...state, session: null });
}

export function emailTaken(email: string): boolean {
  const e = email.trim().toLowerCase();
  return [...state.sponsors, ...state.students, ...state.vendors].some((x) => x.email.toLowerCase() === e);
}

export function signupSponsor(input: { name: string; email: string; organization: string; location: string }): AuthResult {
  const acct: SponsorAccount = {
    id: uid('sp'),
    name: input.name.trim(),
    organization: input.organization.trim() || 'Independent sponsor',
    location: input.location.trim() || 'Global',
    email: input.email.trim(),
    tone: pickTone(),
    joinedAt: Date.now(),
  };
  commit({ ...log(state, 'Sponsor joined', `${acct.name} (${acct.organization})`), sponsors: [...state.sponsors, acct], session: { role: 'sponsor', userId: acct.id } });
  return { ok: true, role: 'sponsor' };
}

export function signupStudent(input: { fullName: string; email: string; campusId: string; department: string; matric: string }): AuthResult {
  const acct: StudentAccount = {
    id: uid('st'),
    fullName: input.fullName.trim(),
    alias: `Scholar #${Math.floor(1000 + Math.random() * 8999)}`,
    email: input.email.trim(),
    campusId: input.campusId,
    department: input.department.trim() || 'Undergraduate studies',
    matric: input.matric.trim() || `NEW/${Math.floor(1000 + Math.random() * 8999)}`,
    status: 'pending',
    appliedAt: Date.now(),
    tone: pickTone(),
  };
  commit({ ...log(state, 'Student applied', `${acct.fullName} · ${acct.department}`), students: [...state.students, acct], session: { role: 'student', userId: acct.id } });
  return { ok: true, role: 'student' };
}

export function signupVendor(input: { businessName: string; ownerName: string; email: string; campusId: string; cuisine: string }): AuthResult {
  const acct: VendorAccount = {
    id: uid('vn'),
    businessName: input.businessName.trim(),
    ownerName: input.ownerName.trim() || input.businessName.trim(),
    campusId: input.campusId,
    kitchenId: CAMPUS_KITCHEN[input.campusId] ?? 'kitchen-a',
    cuisine: input.cuisine.trim() || 'Hot campus meals',
    email: input.email.trim(),
    status: 'pending',
    appliedAt: Date.now(),
    tone: pickTone(),
  };
  commit({ ...log(state, 'Vendor applied', `${acct.businessName} · ${acct.cuisine}`), vendors: [...state.vendors, acct], session: { role: 'vendor', userId: acct.id } });
  return { ok: true, role: 'vendor' };
}

/* ---------- admin actions ---------- */

export function reviewStudent(id: string, status: Approval) {
  const target = state.students.find((s) => s.id === id);
  if (!target) return;
  commit({
    ...log(state, status === 'approved' ? 'Student approved' : status === 'rejected' ? 'Student rejected' : 'Student reset to pending', target.fullName),
    students: state.students.map((s) => (s.id === id ? { ...s, status } : s)),
  });
}

export function reviewVendor(id: string, status: Approval) {
  const target = state.vendors.find((v) => v.id === id);
  if (!target) return;
  commit({
    ...log(state, status === 'approved' ? 'Vendor approved' : status === 'rejected' ? 'Vendor rejected' : 'Vendor reset to pending', target.businessName),
    vendors: state.vendors.map((v) => (v.id === id ? { ...v, status } : v)),
  });
}

export function saveBundle(b: Omit<Bundle, 'id'> & { id?: string }) {
  if (b.id) {
    commit({ ...state, bundles: state.bundles.map((x) => (x.id === b.id ? { ...x, ...b, id: x.id } : x)) });
  } else {
    commit({ ...log(state, 'Bundle added', b.label), bundles: [...state.bundles, { ...b, id: uid('bd') }] });
  }
}

export function removeBundle(id: string) {
  commit({ ...state, bundles: state.bundles.filter((b) => b.id !== id) });
}

export function updateSettings(patch: Partial<PlatformSettings>) {
  commit({ ...log(state, 'Settings updated', Object.keys(patch).join(', ')), settings: { ...state.settings, ...patch } });
}

export function saveOrderMeta(orderId: string, meta: OrderMeta) {
  commit({ ...state, orderMeta: { ...state.orderMeta, [orderId]: meta } });
}

export function resetLocal() {
  commit(seed());
}
