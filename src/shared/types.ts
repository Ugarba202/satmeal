export type Role = 'sponsor' | 'student' | 'vendor' | 'admin';

export type Language = 'en' | 'ha';

export interface Campus {
  id: string;
  name: string;
  shortName: string;
  city: string;
}

export interface Vendor {
  id: string;
  name: string;
  campusId: string;
  status: 'approved' | 'suspended';
  pickupCounter: string;
  openingHours: string;
}

export interface MealPackage {
  id: string;
  vendorId: string;
  campusId: string;
  name: string;
  nameHa: string;
  description: string;
  descriptionHa: string;
  unitSats: number;
  unitNgn: number;
  dailyCapacity: number;
  reservedToday: number;
  fundedAvailable: number;
  redeemedCount: number;
  imageUrl: string;
  active: boolean;
}

export type OrderStatus = 'pending' | 'paid' | 'timeout' | 'expired';

export interface Order {
  id: string;
  vendorId: string;
  mealId: string;
  campusId: string;
  qty: number;
  unitSats: number;
  totalSats: number;
  status: OrderStatus;
  settled: boolean;
  createdAt: number;
  expiresAt: number;
  sponsorNote?: string;
  invoiceRef: string;
}

export type VoucherStatus = 'active' | 'redeemed' | 'expired';

export interface VoucherView {
  id: string;
  vendorId: string;
  mealId: string;
  campusId: string;
  mealName: string;
  mealNameHa: string;
  vendorName: string;
  campusName: string;
  pickupCounter: string;
  manualCode: string;
  status: VoucherStatus;
  createdAt: number;
  expiresAt: number;
  tokenExpiresAt: number;
  redeemedAt?: number;
  studentAlias: string;
  qrPayload?: string;
}

export interface AuditEvent {
  id: string;
  at: number;
  actorRole: Role | 'system';
  actorLabel: string;
  action: string;
  entityType: 'order' | 'voucher' | 'vendor' | 'student' | 'package' | 'system';
  entityId: string;
  summary: string;
}

export interface CampusImpact {
  campusId: string;
  campusName: string;
  city: string;
  fundedMeals: number;
  claimedVouchers: number;
  redeemedMeals: number;
  remainingMeals: number;
  activeKitchens: number;
}

export interface ImpactSummary {
  totalFundedMeals: number;
  totalClaimedVouchers: number;
  totalRedeemedMeals: number;
  remainingAvailableMeals: number;
  totalTestSatsFunded: number;
  activeKitchens: number;
  byCampus: CampusImpact[];
}

export interface SessionInfo {
  role: Role;
  label: string;
  token: string;
  expiresAt: number;
}

export interface AppSnapshot {
  campuses: Campus[];
  vendors: Vendor[];
  meals: MealPackage[];
  orders: Order[];
  vouchers: VoucherView[];
  studentEligible: boolean;
  audit: AuditEvent[];
  impact: ImpactSummary;
  sandboxMode: true;
}
