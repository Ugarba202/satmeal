export type CampusPassStatus = "pending" | "verified" | "rejected" | "expired"

export type PaymentStatus = "pending" | "settled" | "expired" | "failed" | "unknown"

export type PurchaseStatus =
  | "creating"
  | "pending_payment"
  | "paid"
  | "completed"
  | "expired"
  | "failed"
  | "unknown"
  | "reconciliation_required"
  | "cancelled"

export type CashbackRewardStatus =
  | "earned"
  | "reserved_for_payout"
  | "paid"
  | "payout_unknown"
  | "cancelled"

export type RewardPayoutStatus = "creating" | "pending" | "paid" | "failed" | "unknown"

export interface StudentProfile {
  id: string
  displayName: string
  campusId: string
  campusPassStatus: CampusPassStatus
}

export interface CampusPass {
  studentId: string
  campusId: string
  status: CampusPassStatus
  verifiedAt?: string
  expiresAt?: string
}

export interface Campus {
  id: string
  name: string
  city: string
  state: string
}

export interface Merchant {
  id: string
  name: string
  campusId: string
  category: string
}

export interface Offer {
  id: string
  merchantId: string
  campusId: string
  title: string
  description: string
  category: string
  listPriceSats: number
  discountSats: number
  amountDueSats: number
  cashbackSats: number
  startsAt: string
  endsAt: string
  terms: string
  budgetBacking: "funded" | "sandbox_backed" | "mock"
  status: "active" | "paused" | "ended"
}

export interface Purchase {
  id: string
  offerId: string
  amountDueSats: number
  cashbackSats: number
  status: PurchaseStatus
  mode: "sandbox" | "mock"
  expiresAt: string
}

export interface Payment {
  id: string
  purchaseId: string
  amountMsats: number
  status: PaymentStatus
  mode: "sandbox" | "mock"
  expiresAt: string
  settledAt?: string
}

export interface CashbackReward {
  id: string
  purchaseId: string
  amountSats: number
  status: CashbackRewardStatus
}

export interface RewardPayout {
  id: string
  rewardLedgerId: string
  amountSats: number
  status: RewardPayoutStatus
  createdAt: string
}

export interface RewardSummary {
  earnedSats: number
  availableSats: number
  reservedSats: number
  paidSats: number
}

export interface SponsoredCampaign {
  id: string
  title: string
  campusId: string
  sponsorLabel: string
  status: "upcoming" | "active" | "ended"
  benefitLabel: string
}

export interface MealVoucher {
  id: string
  sponsorshipId: string
  campusId: string
  vendorName: string
  status: "funded" | "claimed" | "redeemed" | "expired"
  expiresAt: string
}
