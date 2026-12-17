import type {
  AppSnapshot,
  MealPackage,
  Order,
  Role,
  SessionInfo,
  Vendor,
  VoucherView,
} from '../shared/types.ts';

const VOUCHER_CACHE_KEY = 'satsmeal_cached_vouchers_v1';
const SNAPSHOT_CACHE_KEY = 'satsmeal_cached_snapshot_v1';

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let inMemorySession: SessionInfo | null = null;

export function getInMemorySession(): SessionInfo | null {
  if (inMemorySession && Date.now() > inMemorySession.expiresAt) {
    inMemorySession = null;
  }
  return inMemorySession;
}

export function setInMemorySession(session: SessionInfo | null): void {
  inMemorySession = session;
}

export function cacheVoucherLocally(voucher: VoucherView): void {
  try {
    const raw = localStorage.getItem(VOUCHER_CACHE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, VoucherView>) : {};
    map[voucher.id] = voucher;
    localStorage.setItem(VOUCHER_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCachedVoucherLocally(id: string): VoucherView | null {
  try {
    const raw = localStorage.getItem(VOUCHER_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, VoucherView>;
    return map[id] ?? null;
  } catch {
    return null;
  }
}

export function cacheSnapshotLocally(snapshot: AppSnapshot): void {
  try {
    localStorage.setItem(SNAPSHOT_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCachedSnapshotLocally(): AppSnapshot | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_CACHE_KEY);
    return raw ? (JSON.parse(raw) as AppSnapshot) : null;
  } catch {
    return null;
  }
}

async function requestJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const session = getInMemorySession();
  if (session && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${session.token}`);
  }

  let res: Response;
  try {
    res = await fetch(url, { ...init, headers });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Unable to reach SatsMeal server. Check your connection and retry.');
  }

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const errBody = data as { error?: string; code?: string } | null;
    throw new ApiError(
      res.status,
      errBody?.code || 'REQUEST_FAILED',
      errBody?.error || `Request failed (${res.status})`,
    );
  }

  return data as T;
}

export async function signInAsRole(role: Role, label?: string): Promise<SessionInfo> {
  const data = await requestJson<{ session: SessionInfo }>('/api/v1/auth/session', {
    method: 'POST',
    body: JSON.stringify({ role, label }),
  });
  setInMemorySession(data.session);
  return data.session;
}

export async function ensureRoleSession(role: Role): Promise<SessionInfo> {
  const current = getInMemorySession();
  if (current && current.role === role) {
    return current;
  }
  return signInAsRole(role);
}

export async function fetchSnapshot(): Promise<AppSnapshot> {
  const snapshot = await requestJson<AppSnapshot>('/api/v1/state');
  cacheSnapshotLocally(snapshot);
  return snapshot;
}

export async function createOrder(input: {
  mealId: string;
  qty: number;
  sponsorNote?: string;
  idempotencyKey: string;
}): Promise<Order> {
  const data = await requestJson<{ order: Order }>('/api/v1/orders', {
    method: 'POST',
    headers: { 'Idempotency-Key': input.idempotencyKey },
    body: JSON.stringify({
      mealId: input.mealId,
      qty: input.qty,
      sponsorNote: input.sponsorNote,
    }),
  });
  return data.order;
}

export async function fetchOrder(id: string): Promise<Order> {
  const data = await requestJson<{ order: Order }>(`/api/v1/orders/${encodeURIComponent(id)}`);
  return data.order;
}

export async function settleOrder(
  id: string,
  action: 'simulate_paid' | 'simulate_timeout' | 'check_status' | 'simulate_expire',
): Promise<Order> {
  const data = await requestJson<{ order: Order }>(`/api/v1/orders/${encodeURIComponent(id)}/settlement`, {
    method: 'POST',
    body: JSON.stringify({ action }),
  });
  return data.order;
}

export async function claimVoucher(input: { mealId: string; studentAlias?: string }): Promise<VoucherView> {
  const data = await requestJson<{ voucher: VoucherView }>('/api/v1/vouchers/claim', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  cacheVoucherLocally(data.voucher);
  return data.voucher;
}

export async function fetchVoucher(id: string): Promise<VoucherView> {
  const data = await requestJson<{ voucher: VoucherView }>(`/api/v1/vouchers/${encodeURIComponent(id)}`);
  const existing = getCachedVoucherLocally(id);
  const merged = existing?.qrPayload && !data.voucher.qrPayload ? { ...data.voucher, qrPayload: existing.qrPayload } : data.voucher;
  cacheVoucherLocally(merged);
  return merged;
}

export async function rotateVoucher(id: string): Promise<VoucherView> {
  const data = await requestJson<{ voucher: VoucherView }>(`/api/v1/vouchers/${encodeURIComponent(id)}/rotate`, {
    method: 'POST',
  });
  cacheVoucherLocally(data.voucher);
  return data.voucher;
}

export async function verifyVoucherCode(vendorId: string, code: string): Promise<VoucherView> {
  const data = await requestJson<{ voucher: VoucherView }>('/api/v1/vouchers/verify', {
    method: 'POST',
    body: JSON.stringify({ vendorId, code }),
  });
  return data.voucher;
}

export async function redeemVoucherCode(vendorId: string, code: string): Promise<VoucherView> {
  const data = await requestJson<{ voucher: VoucherView }>('/api/v1/vouchers/redeem', {
    method: 'POST',
    body: JSON.stringify({ vendorId, code }),
  });
  return data.voucher;
}

export async function createVendorPackage(input: {
  vendorId: string;
  name: string;
  nameHa?: string;
  description: string;
  unitSats: number;
  dailyCapacity: number;
}): Promise<MealPackage> {
  await ensureRoleSession('vendor');
  const data = await requestJson<{ package: MealPackage }>('/api/v1/vendor/packages', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.package;
}

export async function updateVendorPackage(
  id: string,
  patch: { unitSats?: number; dailyCapacity?: number; active?: boolean },
): Promise<MealPackage> {
  await ensureRoleSession('vendor');
  const data = await requestJson<{ package: MealPackage }>(`/api/v1/vendor/packages/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  return data.package;
}

export async function toggleVendorStatus(vendorId: string): Promise<Vendor> {
  await ensureRoleSession('admin');
  const data = await requestJson<{ vendor: Vendor }>(`/api/v1/admin/vendors/${encodeURIComponent(vendorId)}/toggle`, {
    method: 'POST',
  });
  return data.vendor;
}

export async function toggleStudentEligibility(eligible?: boolean): Promise<boolean> {
  await ensureRoleSession('admin');
  const data = await requestJson<{ studentEligible: boolean }>('/api/v1/admin/students/eligibility', {
    method: 'POST',
    body: JSON.stringify({ eligible }),
  });
  return data.studentEligible;
}

export async function resetDemoData(): Promise<AppSnapshot> {
  const snapshot = await requestJson<AppSnapshot>('/api/v1/demo/reset', { method: 'POST' });
  try {
    localStorage.removeItem(VOUCHER_CACHE_KEY);
  } catch {
    // Ignore
  }
  cacheSnapshotLocally(snapshot);
  return snapshot;
}
