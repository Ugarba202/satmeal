import crypto from 'node:crypto';
import type {
  AppSnapshot,
  AuditEvent,
  Campus,
  ImpactSummary,
  MealPackage,
  Order,
  Role,
  SessionInfo,
  Vendor,
  VoucherView,
} from '../shared/types.ts';

interface InternalVoucher extends Omit<VoucherView, 'qrPayload'> {
  tokenHash: string;
  manualCodeHash: string;
}

interface StoreState {
  campuses: Campus[];
  vendors: Vendor[];
  meals: MealPackage[];
  orders: Order[];
  idempotencyMap: Map<string, string>;
  vouchers: InternalVoucher[];
  studentEligible: boolean;
  audit: AuditEvent[];
  seedOrdersCount: number;
}

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DEFAULT_CAMPUSES: Campus[] = [
  {
    id: 'bayero-kano',
    name: 'Bayero Campus (New Site)',
    shortName: 'BUK Kano',
    city: 'Kano',
  },
  {
    id: 'abu-zaria',
    name: 'ABU Samaru Campus',
    shortName: 'ABU Zaria',
    city: 'Zaria',
  },
  {
    id: 'uniabuja-main',
    name: 'UniAbuja Main Campus',
    shortName: 'UniAbuja',
    city: 'Abuja',
  },
];

const DEFAULT_VENDORS: Vendor[] = [
  {
    id: 'kitchen-a',
    name: 'Demo Kitchen A',
    campusId: 'bayero-kano',
    status: 'approved',
    pickupCounter: 'Block B Canteen · Counter 2',
    openingHours: '08:00 – 19:00 WAT',
  },
  {
    id: 'kitchen-b',
    name: 'Arewa Campus Kitchen',
    campusId: 'abu-zaria',
    status: 'approved',
    pickupCounter: 'Social Science Courtyard · Stall 4',
    openingHours: '07:30 – 18:30 WAT',
  },
  {
    id: 'kitchen-c',
    name: 'Zaria Student Canteen',
    campusId: 'uniabuja-main',
    status: 'approved',
    pickupCounter: 'Student Union Arcade · Window 1',
    openingHours: '08:30 – 20:00 WAT',
  },
];

const DEFAULT_MEALS: MealPackage[] = [
  {
    id: 'jollof-rice',
    vendorId: 'kitchen-a',
    campusId: 'bayero-kano',
    name: 'Jollof Rice & Spiced Chicken',
    nameHa: 'Shinkafar Jollof da Kaza',
    description: 'Smoky party jollof rice with roasted spiced chicken quarter and sweet fried plantains.',
    descriptionHa: 'Dafaffiyar shinkafar Jollof mai ƙamshi tare da gasasshiyar kaza da soyayyen ayaba.',
    unitSats: 2500,
    unitNgn: 2500,
    dailyCapacity: 40,
    reservedToday: 2,
    fundedAvailable: 2,
    redeemedCount: 1,
    imageUrl: '/src/assets/images/meal_jollof_rice_1797535508646.jpg',
    active: true,
  },
  {
    id: 'tuwo-miyan',
    vendorId: 'kitchen-b',
    campusId: 'abu-zaria',
    name: 'Tuwo Shinkafa & Miyan Taushe',
    nameHa: 'Tuwon Shinkafa da Miyan Taushe',
    description: 'Soft Northern rice swallow paired with rich pumpkin-peanut stew and tender braised beef.',
    descriptionHa: 'Tuwon shinkafa mai laushi tare da miyan taushe mai gyaɗa da naman sa.',
    unitSats: 2200,
    unitNgn: 2200,
    dailyCapacity: 35,
    reservedToday: 1,
    fundedAvailable: 1,
    redeemedCount: 0,
    imageUrl: '/src/assets/images/meal_tuwo_miyan_1797535509432.jpg',
    active: true,
  },
  {
    id: 'beans-plantain',
    vendorId: 'kitchen-a',
    campusId: 'bayero-kano',
    name: 'Stewed Honey Beans & Plantain',
    nameHa: 'Wake da Soyayyen Ayaba',
    description: 'Slow-simmered honey beans with rich pepper sauce and caramelized ripe plantains.',
    descriptionHa: 'Dafaffen wake mai daɗi tare da miyan barkono da soyayyen ayaba.',
    unitSats: 1800,
    unitNgn: 1800,
    dailyCapacity: 30,
    reservedToday: 0,
    fundedAvailable: 0,
    redeemedCount: 0,
    imageUrl: '/src/assets/images/meal_beans_plantain_1797535509292.jpg',
    active: true,
  },
  {
    id: 'masa-suya',
    vendorId: 'kitchen-c',
    campusId: 'uniabuja-main',
    name: 'Masa Cakes & Beef Suya',
    nameHa: 'Masa da Tsiren Nama',
    description: 'Warm pan-griddled fermented rice cakes served with spiced beef suya, onions and tomatoes.',
    descriptionHa: 'Gasasshiyar masa mai zafi tare da tsiren nama, albasa da tumatur.',
    unitSats: 2400,
    unitNgn: 2400,
    dailyCapacity: 25,
    reservedToday: 1,
    fundedAvailable: 1,
    redeemedCount: 0,
    imageUrl: '/src/assets/images/meal_masa_suya_1797535510272.jpg',
    active: true,
  },
];

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function safeHashEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function generateRawToken(): string {
  return crypto.randomBytes(16).toString('hex');
}

function generateManualCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = () => chars[crypto.randomInt(0, chars.length)];
  return `SM-${pick()}${pick()}${pick()}${pick()}-${pick()}${pick()}${pick()}${pick()}`;
}

function normalizeManualCode(input: string): string {
  return input.trim().toUpperCase();
}

export class SatsMealError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export class SatsMealStore {
  private state: StoreState;

  constructor() {
    this.state = this.createInitialState();
  }

  private createInitialState(): StoreState {
    const now = Date.now();
    const seedOrder1: Order = {
      id: 'ORD-DEMO-1001',
      vendorId: 'kitchen-a',
      mealId: 'jollof-rice',
      campusId: 'bayero-kano',
      qty: 3,
      unitSats: 2500,
      totalSats: 7500,
      status: 'paid',
      settled: true,
      createdAt: now - 3_600_000,
      expiresAt: now - 2_700_000,
      sponsorNote: 'Initial sandbox demonstration pool',
      invoiceRef: 'SIMULATED-INVOICE:ORD-DEMO-1001',
    };

    const seedOrder2: Order = {
      id: 'ORD-DEMO-1002',
      vendorId: 'kitchen-b',
      mealId: 'tuwo-miyan',
      campusId: 'abu-zaria',
      qty: 1,
      unitSats: 2200,
      totalSats: 2200,
      status: 'paid',
      settled: true,
      createdAt: now - 2_400_000,
      expiresAt: now - 1_500_000,
      sponsorNote: 'ABU Zaria sandbox lunch pool',
      invoiceRef: 'SIMULATED-INVOICE:ORD-DEMO-1002',
    };

    const seedOrder3: Order = {
      id: 'ORD-DEMO-1003',
      vendorId: 'kitchen-c',
      mealId: 'masa-suya',
      campusId: 'uniabuja-main',
      qty: 1,
      unitSats: 2400,
      totalSats: 2400,
      status: 'paid',
      settled: true,
      createdAt: now - 1_800_000,
      expiresAt: now - 900_000,
      sponsorNote: 'UniAbuja sandbox pool',
      invoiceRef: 'SIMULATED-INVOICE:ORD-DEMO-1003',
    };

    const redeemedVoucherToken = generateRawToken();
    const redeemedCode = 'SM-DEMO-1001';
    const seedVoucher: InternalVoucher = {
      id: 'VCH-DEMO-1001',
      vendorId: 'kitchen-a',
      mealId: 'jollof-rice',
      campusId: 'bayero-kano',
      mealName: 'Jollof Rice & Spiced Chicken',
      mealNameHa: 'Shinkafar Jollof da Kaza',
      vendorName: 'Demo Kitchen A',
      campusName: 'Bayero Campus (New Site)',
      pickupCounter: 'Block B Canteen · Counter 2',
      manualCode: redeemedCode,
      status: 'redeemed',
      createdAt: now - 3_000_000,
      expiresAt: now + 3_600_000,
      tokenExpiresAt: now - 1_000,
      redeemedAt: now - 2_200_000,
      studentAlias: 'Demo Student #01',
      tokenHash: sha256(redeemedVoucherToken),
      manualCodeHash: sha256(redeemedCode),
    };

    return {
      campuses: DEFAULT_CAMPUSES.map((c) => ({ ...c })),
      vendors: DEFAULT_VENDORS.map((v) => ({ ...v })),
      meals: DEFAULT_MEALS.map((m) => ({ ...m })),
      orders: [seedOrder3, seedOrder2, seedOrder1],
      idempotencyMap: new Map(),
      vouchers: [seedVoucher],
      studentEligible: true,
      seedOrdersCount: 3,
      audit: [
        {
          id: 'AUD-1003',
          at: now - 2_200_000,
          actorRole: 'vendor',
          actorLabel: 'Demo Kitchen A',
          action: 'voucher.redeemed',
          entityType: 'voucher',
          entityId: 'VCH-DEMO-1001',
          summary: 'Confirmed handover for Jollof Rice & Spiced Chicken (SM-DEMO-1001)',
        },
        {
          id: 'AUD-1002',
          at: now - 3_000_000,
          actorRole: 'student',
          actorLabel: 'Demo Student #01',
          action: 'voucher.claimed',
          entityType: 'voucher',
          entityId: 'VCH-DEMO-1001',
          summary: 'Claimed 1 Jollof Rice voucher from Demo Kitchen A',
        },
        {
          id: 'AUD-1001',
          at: now - 3_600_000,
          actorRole: 'sponsor',
          actorLabel: 'Sandbox Sponsor',
          action: 'order.settled',
          entityType: 'order',
          entityId: 'ORD-DEMO-1001',
          summary: 'Settled 3 meals (7,500 test sats) at Demo Kitchen A',
        },
      ],
    };
  }

  private pushAudit(
    actorRole: Role | 'system',
    actorLabel: string,
    action: string,
    entityType: AuditEvent['entityType'],
    entityId: string,
    summary: string,
  ): void {
    this.state.audit.unshift({
      id: `AUD-${crypto.randomInt(10000, 99999)}`,
      at: Date.now(),
      actorRole,
      actorLabel,
      action,
      entityType,
      entityId,
      summary,
    });
    if (this.state.audit.length > 100) {
      this.state.audit.length = 100;
    }
  }

  private expireStaleRecords(): void {
    const now = Date.now();
    for (const order of this.state.orders) {
      if ((order.status === 'pending' || order.status === 'timeout') && !order.settled && now > order.expiresAt) {
        order.status = 'expired';
        const meal = this.state.meals.find((m) => m.id === order.mealId);
        if (meal) {
          meal.reservedToday = Math.max(0, meal.reservedToday - order.qty);
        }
      }
    }
    for (const voucher of this.state.vouchers) {
      if (voucher.status === 'active' && now > voucher.expiresAt) {
        voucher.status = 'expired';
      }
    }
  }

  resetDemo(): AppSnapshot {
    this.state = this.createInitialState();
    this.pushAudit('system', 'Sandbox Reset', 'demo.reset', 'system', 'demo', 'Reset sandbox demonstration data');
    return this.getSnapshot();
  }

  issueSession(role: Role, label?: string): SessionInfo {
    const expiresAt = Date.now() + 8 * 3600_000;
    const cleanLabel = (label || `Sandbox ${role.charAt(0).toUpperCase() + role.slice(1)}`).slice(0, 48);
    const payload = Buffer.from(JSON.stringify({ role, label: cleanLabel, exp: expiresAt })).toString('base64url');
    const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
    return {
      role,
      label: cleanLabel,
      token: `${payload}.${sig}`,
      expiresAt,
    };
  }

  verifySessionToken(token: string | undefined): { role: Role; label: string } | null {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
    if (!safeHashEqual(sig, expectedSig)) return null;
    try {
      const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
        role: Role;
        label: string;
        exp: number;
      };
      if (!parsed.exp || Date.now() > parsed.exp) return null;
      if (!['sponsor', 'student', 'vendor', 'admin'].includes(parsed.role)) return null;
      return { role: parsed.role, label: parsed.label };
    } catch {
      return null;
    }
  }

  getImpactSummary(): ImpactSummary {
    this.expireStaleRecords();
    const totalRedeemedMeals = this.state.meals.reduce((acc, m) => acc + m.redeemedCount, 0);
    const remainingAvailableMeals = this.state.meals.reduce((acc, m) => acc + m.fundedAvailable, 0);
    const totalClaimedVouchers = this.state.vouchers.length;
    const activeVouchers = this.state.vouchers.filter((v) => v.status === 'active').length;
    const totalFundedMeals = totalRedeemedMeals + remainingAvailableMeals + activeVouchers;
    const totalTestSatsFunded = this.state.orders
      .filter((o) => o.settled)
      .reduce((acc, o) => acc + o.totalSats, 0);
    const activeKitchens = this.state.vendors.filter((v) => v.status === 'approved').length;

    const byCampus = this.state.campuses.map((campus) => {
      const campusMeals = this.state.meals.filter((m) => m.campusId === campus.id);
      const campusVouchers = this.state.vouchers.filter((v) => v.campusId === campus.id);
      const redeemedMeals = campusMeals.reduce((acc, m) => acc + m.redeemedCount, 0);
      const remainingMeals = campusMeals.reduce((acc, m) => acc + m.fundedAvailable, 0);
      const activeCampusVouchers = campusVouchers.filter((v) => v.status === 'active').length;
      return {
        campusId: campus.id,
        campusName: campus.name,
        city: campus.city,
        fundedMeals: redeemedMeals + remainingMeals + activeCampusVouchers,
        claimedVouchers: campusVouchers.length,
        redeemedMeals,
        remainingMeals,
        activeKitchens: this.state.vendors.filter((v) => v.campusId === campus.id && v.status === 'approved').length,
      };
    });

    return {
      totalFundedMeals,
      totalClaimedVouchers,
      totalRedeemedMeals,
      remainingAvailableMeals,
      totalTestSatsFunded,
      activeKitchens,
      byCampus,
    };
  }

  getSnapshot(): AppSnapshot {
    this.expireStaleRecords();
    return {
      campuses: this.state.campuses.map((c) => ({ ...c })),
      vendors: this.state.vendors.map((v) => ({ ...v })),
      meals: this.state.meals.map((m) => ({ ...m })),
      orders: this.state.orders.map((o) => ({ ...o })),
      vouchers: this.state.vouchers.map((v) => this.toVoucherView(v)),
      studentEligible: this.state.studentEligible,
      audit: this.state.audit.map((a) => ({ ...a })),
      impact: this.getImpactSummary(),
      sandboxMode: true,
    };
  }

  private toVoucherView(v: InternalVoucher, qrPayload?: string): VoucherView {
    const { tokenHash: _th, manualCodeHash: _mh, ...rest } = v;
    return qrPayload ? { ...rest, qrPayload } : rest;
  }

  createOrder(input: {
    mealId: string;
    qty: number;
    sponsorNote?: string;
    idempotencyKey?: string;
  }): Order {
    this.expireStaleRecords();

    if (input.idempotencyKey) {
      const existingId = this.state.idempotencyMap.get(input.idempotencyKey);
      if (existingId) {
        const existing = this.state.orders.find((o) => o.id === existingId);
        if (existing) return { ...existing };
      }
    }

    const qty = Number(input.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 25) {
      throw new SatsMealError(400, 'INVALID_QTY', 'Quantity must be a whole number between 1 and 25.');
    }

    const meal = this.state.meals.find((m) => m.id === input.mealId && m.active);
    if (!meal) {
      throw new SatsMealError(404, 'MEAL_NOT_FOUND', 'Selected meal package is unavailable.');
    }

    const vendor = this.state.vendors.find((v) => v.id === meal.vendorId);
    if (!vendor || vendor.status !== 'approved') {
      throw new SatsMealError(403, 'VENDOR_SUSPENDED', 'This kitchen is currently suspended and cannot accept sponsorships.');
    }

    if (meal.reservedToday + qty > meal.dailyCapacity) {
      const left = Math.max(0, meal.dailyCapacity - meal.reservedToday);
      throw new SatsMealError(
        409,
        'CAPACITY_EXCEEDED',
        `Only ${left} meal slots remain in ${vendor.name}'s daily capacity.`,
      );
    }

    meal.reservedToday += qty;
    const now = Date.now();
    const id = `ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const order: Order = {
      id,
      vendorId: vendor.id,
      mealId: meal.id,
      campusId: meal.campusId,
      qty,
      // Server-side authoritative pricing: never trusts client amounts.
      unitSats: meal.unitSats,
      totalSats: meal.unitSats * qty,
      status: 'pending',
      settled: false,
      createdAt: now,
      expiresAt: now + 15 * 60_000,
      sponsorNote: input.sponsorNote?.trim().slice(0, 120) || undefined,
      invoiceRef: `SIMULATED-INVOICE:${id}`,
    };

    this.state.orders.unshift(order);
    if (input.idempotencyKey) {
      this.state.idempotencyMap.set(input.idempotencyKey, order.id);
    }

    this.pushAudit(
      'sponsor',
      'Sandbox Sponsor',
      'order.created',
      'order',
      order.id,
      `Created sandbox invoice for ${order.qty}x ${meal.name} (${order.totalSats.toLocaleString()} test sats)`,
    );

    return { ...order };
  }

  getOrder(id: string): Order {
    this.expireStaleRecords();
    const order = this.state.orders.find((o) => o.id === id);
    if (!order) {
      throw new SatsMealError(404, 'ORDER_NOT_FOUND', 'Sponsorship invoice not found.');
    }
    return { ...order };
  }

  settleOrder(
    id: string,
    action: 'simulate_paid' | 'simulate_timeout' | 'check_status' | 'simulate_expire',
  ): Order {
    this.expireStaleRecords();
    const order = this.state.orders.find((o) => o.id === id);
    if (!order) {
      throw new SatsMealError(404, 'ORDER_NOT_FOUND', 'Sponsorship invoice not found.');
    }

    // Issue exactly once guard: settled orders never double-credit capacity.
    if (order.settled) {
      return { ...order };
    }

    const meal = this.state.meals.find((m) => m.id === order.mealId);

    if (action === 'simulate_expire') {
      order.expiresAt = Date.now() - 1000;
      order.status = 'expired';
      if (meal) {
        meal.reservedToday = Math.max(0, meal.reservedToday - order.qty);
      }
      this.pushAudit('system', 'Sandbox Provider', 'order.expired', 'order', order.id, `Invoice ${order.id} expired`);
      return { ...order };
    }

    if (order.status === 'expired' || Date.now() > order.expiresAt) {
      order.status = 'expired';
      throw new SatsMealError(410, 'INVOICE_EXPIRED', 'This invoice has expired. Create a fresh sponsorship instead.');
    }

    if (action === 'simulate_timeout') {
      order.status = 'timeout';
      this.pushAudit(
        'system',
        'Sandbox Provider',
        'order.timeout',
        'order',
        order.id,
        `Provider confirmation pending for ${order.id}`,
      );
      return { ...order };
    }

    if (action === 'check_status') {
      if (order.status === 'timeout') {
        order.status = 'pending';
      }
      return { ...order };
    }

    if (action === 'simulate_paid') {
      order.status = 'paid';
      order.settled = true;
      if (meal) {
        meal.fundedAvailable += order.qty;
      }
      this.pushAudit(
        'sponsor',
        'Sandbox Provider',
        'order.settled',
        'order',
        order.id,
        `Settled ${order.qty} meal entitlements (${order.totalSats.toLocaleString()} test sats) for ${meal?.name ?? order.mealId}`,
      );
      return { ...order };
    }

    throw new SatsMealError(400, 'INVALID_ACTION', 'Unknown settlement action.');
  }

  claimVoucher(input: { mealId: string; studentAlias?: string }): VoucherView {
    this.expireStaleRecords();

    if (!this.state.studentEligible) {
      throw new SatsMealError(403, 'STUDENT_NOT_APPROVED', 'Student account is awaiting admin approval before claiming.');
    }

    const meal = this.state.meals.find((m) => m.id === input.mealId && m.active);
    if (!meal) {
      throw new SatsMealError(404, 'MEAL_NOT_FOUND', 'Meal package not found.');
    }

    const vendor = this.state.vendors.find((v) => v.id === meal.vendorId);
    if (!vendor || vendor.status !== 'approved') {
      throw new SatsMealError(403, 'VENDOR_SUSPENDED', 'Kitchen is currently suspended.');
    }

    const campus = this.state.campuses.find((c) => c.id === meal.campusId);

    if (meal.fundedAvailable < 1) {
      throw new SatsMealError(
        409,
        'NO_FUNDED_MEALS',
        `No funded ${meal.name} vouchers are left at ${vendor.name} right now.`,
      );
    }

    // Atomic locked pool decrement
    meal.fundedAvailable -= 1;

    const now = Date.now();
    const id = `VCH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const rawToken = generateRawToken();
    const manualCode = generateManualCode();
    const studentAlias = (input.studentAlias?.trim() || 'Verified Campus Student').slice(0, 48);

    const internal: InternalVoucher = {
      id,
      vendorId: vendor.id,
      mealId: meal.id,
      campusId: meal.campusId,
      mealName: meal.name,
      mealNameHa: meal.nameHa,
      vendorName: vendor.name,
      campusName: campus?.name ?? meal.campusId,
      pickupCounter: vendor.pickupCounter,
      manualCode,
      status: 'active',
      createdAt: now,
      expiresAt: now + 2 * 3_600_000,
      tokenExpiresAt: now + 120_000,
      studentAlias,
      tokenHash: sha256(rawToken),
      manualCodeHash: sha256(normalizeManualCode(manualCode)),
    };

    this.state.vouchers.unshift(internal);
    this.pushAudit(
      'student',
      studentAlias,
      'voucher.claimed',
      'voucher',
      internal.id,
      `Claimed ${meal.name} voucher (${manualCode}) at ${vendor.name}`,
    );

    return this.toVoucherView(internal, `SATSM:${internal.id}:${rawToken}`);
  }

  getVoucher(id: string): VoucherView {
    this.expireStaleRecords();
    const voucher = this.state.vouchers.find((v) => v.id === id);
    if (!voucher) {
      throw new SatsMealError(404, 'VOUCHER_NOT_FOUND', 'Voucher not found.');
    }
    return this.toVoucherView(voucher);
  }

  rotateVoucherToken(id: string): VoucherView {
    this.expireStaleRecords();
    const voucher = this.state.vouchers.find((v) => v.id === id);
    if (!voucher) {
      throw new SatsMealError(404, 'VOUCHER_NOT_FOUND', 'Voucher not found.');
    }
    if (voucher.status === 'redeemed') {
      throw new SatsMealError(409, 'VOUCHER_REDEEMED', 'Voucher has already been redeemed.');
    }
    if (voucher.status === 'expired' || Date.now() > voucher.expiresAt) {
      voucher.status = 'expired';
      throw new SatsMealError(410, 'VOUCHER_EXPIRED', 'Voucher has expired.');
    }

    const rawToken = generateRawToken();
    voucher.tokenHash = sha256(rawToken);
    voucher.tokenExpiresAt = Date.now() + 120_000;

    return this.toVoucherView(voucher, `SATSM:${voucher.id}:${rawToken}`);
  }

  private resolveVoucherForVendor(vendorId: string, rawInput: string): { voucher: InternalVoucher; viaToken: boolean } {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      throw new SatsMealError(400, 'EMPTY_CODE', 'Enter a manual voucher code or scan a student QR code.');
    }

    const vendor = this.state.vendors.find((v) => v.id === vendorId);
    if (!vendor) {
      throw new SatsMealError(404, 'VENDOR_NOT_FOUND', 'Vendor kitchen not found.');
    }
    if (vendor.status !== 'approved') {
      throw new SatsMealError(403, 'VENDOR_SUSPENDED', 'Suspended kitchens cannot verify or redeem vouchers.');
    }

    let matched: InternalVoucher | undefined;
    let viaToken = false;

    if (trimmed.startsWith('SATSM:')) {
      const parts = trimmed.split(':');
      if (parts.length !== 3) {
        throw new SatsMealError(400, 'INVALID_QR', 'Invalid QR voucher payload format.');
      }
      const [, voucherId, rawToken] = parts;
      const candidate = this.state.vouchers.find((v) => v.id === voucherId);
      if (candidate && safeHashEqual(candidate.tokenHash, sha256(rawToken))) {
        matched = candidate;
        viaToken = true;
      }
    } else {
      const codeHash = sha256(normalizeManualCode(trimmed));
      matched = this.state.vouchers.find((v) => safeHashEqual(v.manualCodeHash, codeHash));
    }

    if (!matched) {
      throw new SatsMealError(404, 'INVALID_VOUCHER', 'Voucher code not recognized or QR token has rotated.');
    }

    if (matched.vendorId !== vendorId) {
      throw new SatsMealError(
        403,
        'WRONG_VENDOR',
        `This voucher belongs to ${matched.vendorName}, not ${vendor.name}.`,
      );
    }

    if (matched.status === 'redeemed') {
      throw new SatsMealError(
        409,
        'REPLAY_REJECTED',
        `Replay rejected: voucher ${matched.manualCode} was already redeemed at ${new Date(matched.redeemedAt ?? matched.createdAt).toLocaleTimeString()}.`,
      );
    }

    if (matched.status === 'expired' || Date.now() > matched.expiresAt) {
      matched.status = 'expired';
      throw new SatsMealError(410, 'VOUCHER_EXPIRED', 'This voucher has expired and cannot be redeemed.');
    }

    if (viaToken && Date.now() > matched.tokenExpiresAt) {
      throw new SatsMealError(
        410,
        'TOKEN_ROTATED',
        'QR token window expired. Ask the student to refresh their QR or use the manual code.',
      );
    }

    return { voucher: matched, viaToken };
  }

  verifyVoucher(vendorId: string, code: string): VoucherView {
    this.expireStaleRecords();
    const { voucher } = this.resolveVoucherForVendor(vendorId, code);
    return this.toVoucherView(voucher);
  }

  redeemVoucher(vendorId: string, code: string): VoucherView {
    this.expireStaleRecords();
    const { voucher } = this.resolveVoucherForVendor(vendorId, code);

    voucher.status = 'redeemed';
    voucher.redeemedAt = Date.now();

    const meal = this.state.meals.find((m) => m.id === voucher.mealId);
    if (meal) {
      meal.redeemedCount += 1;
    }

    this.pushAudit(
      'vendor',
      voucher.vendorName,
      'voucher.redeemed',
      'voucher',
      voucher.id,
      `Handed over ${voucher.mealName} (${voucher.manualCode}) to ${voucher.studentAlias}`,
    );

    return this.toVoucherView(voucher);
  }

  createVendorPackage(input: {
    vendorId: string;
    name: string;
    nameHa?: string;
    description: string;
    descriptionHa?: string;
    unitSats: number;
    dailyCapacity: number;
  }): MealPackage {
    const vendor = this.state.vendors.find((v) => v.id === input.vendorId);
    if (!vendor) {
      throw new SatsMealError(404, 'VENDOR_NOT_FOUND', 'Kitchen not found.');
    }
    const unitSats = Number(input.unitSats);
    const dailyCapacity = Number(input.dailyCapacity);
    if (!Number.isInteger(unitSats) || unitSats < 500 || unitSats > 50_000) {
      throw new SatsMealError(400, 'INVALID_PRICE', 'Meal price must be between 500 and 50,000 test sats.');
    }
    if (!Number.isInteger(dailyCapacity) || dailyCapacity < 1 || dailyCapacity > 200) {
      throw new SatsMealError(400, 'INVALID_CAPACITY', 'Daily capacity must be between 1 and 200 meals.');
    }
    const name = input.name.trim().slice(0, 64);
    const description = input.description.trim().slice(0, 180);
    if (name.length < 3 || description.length < 5) {
      throw new SatsMealError(400, 'INVALID_DETAILS', 'Provide a meal name and short description.');
    }

    const pkg: MealPackage = {
      id: `pkg-${crypto.randomBytes(3).toString('hex').toLowerCase()}`,
      vendorId: vendor.id,
      campusId: vendor.campusId,
      name,
      nameHa: (input.nameHa?.trim() || name).slice(0, 64),
      description,
      descriptionHa: (input.descriptionHa?.trim() || description).slice(0, 180),
      unitSats,
      unitNgn: unitSats,
      dailyCapacity,
      reservedToday: 0,
      fundedAvailable: 0,
      redeemedCount: 0,
      imageUrl: '/src/assets/images/meal_jollof_rice_1797535508646.jpg',
      active: true,
    };

    this.state.meals.push(pkg);
    this.pushAudit(
      'vendor',
      vendor.name,
      'package.created',
      'package',
      pkg.id,
      `Added meal package "${pkg.name}" (${pkg.unitSats.toLocaleString()} test sats, cap ${pkg.dailyCapacity}/day)`,
    );

    return { ...pkg };
  }

  updateVendorPackage(
    id: string,
    patch: { unitSats?: number; dailyCapacity?: number; active?: boolean },
  ): MealPackage {
    const pkg = this.state.meals.find((m) => m.id === id);
    if (!pkg) {
      throw new SatsMealError(404, 'PACKAGE_NOT_FOUND', 'Meal package not found.');
    }

    if (patch.unitSats !== undefined) {
      const unitSats = Number(patch.unitSats);
      if (!Number.isInteger(unitSats) || unitSats < 500 || unitSats > 50_000) {
        throw new SatsMealError(400, 'INVALID_PRICE', 'Meal price must be between 500 and 50,000 test sats.');
      }
      pkg.unitSats = unitSats;
      pkg.unitNgn = unitSats;
    }

    if (patch.dailyCapacity !== undefined) {
      const cap = Number(patch.dailyCapacity);
      if (!Number.isInteger(cap) || cap < pkg.reservedToday || cap > 200) {
        throw new SatsMealError(
          400,
          'INVALID_CAPACITY',
          `Capacity must be between ${pkg.reservedToday} (already reserved) and 200.`,
        );
      }
      pkg.dailyCapacity = cap;
    }

    if (patch.active !== undefined) {
      pkg.active = Boolean(patch.active);
    }

    const vendor = this.state.vendors.find((v) => v.id === pkg.vendorId);
    this.pushAudit(
      'vendor',
      vendor?.name ?? pkg.vendorId,
      'package.updated',
      'package',
      pkg.id,
      `Updated ${pkg.name}: ${pkg.unitSats} test sats · cap ${pkg.dailyCapacity} · ${pkg.active ? 'active' : 'paused'}`,
    );

    return { ...pkg };
  }

  toggleVendorStatus(vendorId: string): Vendor {
    const vendor = this.state.vendors.find((v) => v.id === vendorId);
    if (!vendor) {
      throw new SatsMealError(404, 'VENDOR_NOT_FOUND', 'Vendor not found.');
    }
    vendor.status = vendor.status === 'approved' ? 'suspended' : 'approved';
    this.pushAudit(
      'admin',
      'Sandbox Admin',
      vendor.status === 'approved' ? 'vendor.approved' : 'vendor.suspended',
      'vendor',
      vendor.id,
      `${vendor.name} marked ${vendor.status}`,
    );
    return { ...vendor };
  }

  toggleStudentEligibility(eligible?: boolean): boolean {
    this.state.studentEligible = eligible !== undefined ? Boolean(eligible) : !this.state.studentEligible;
    this.pushAudit(
      'admin',
      'Sandbox Admin',
      this.state.studentEligible ? 'student.approved' : 'student.revoked',
      'student',
      'demo-student',
      `Demo student eligibility ${this.state.studentEligible ? 'approved' : 'revoked'}`,
    );
    return this.state.studentEligible;
  }
}

export const defaultStore = new SatsMealStore();
