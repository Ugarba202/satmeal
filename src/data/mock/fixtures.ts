import type {
  Campus,
  CampusPass,
  CashbackReward,
  MealVoucher,
  Merchant,
  Offer,
  Payment,
  Purchase,
  RewardPayout,
  RewardSummary,
  SponsoredCampaign,
  StudentProfile,
} from "@/types/frontend"

export const SYNTHETIC_FIXTURE_LABEL = "Synthetic demo data — not live"

export const demoCampus = {
  id: "campus-demo-01",
  name: "Demo Campus",
  city: "Zaria",
  state: "Kaduna",
} satisfies Campus

export const demoStudent = {
  id: "student-demo-01",
  displayName: "Demo Student",
  campusId: demoCampus.id,
  campusPassStatus: "verified",
} satisfies StudentProfile

export const demoCampusPass = {
  studentId: demoStudent.id,
  campusId: demoCampus.id,
  status: "verified",
  verifiedAt: "2026-01-15T09:00:00.000Z",
} satisfies CampusPass

export const demoMerchant = {
  id: "merchant-demo-01",
  name: "Demo Campus Print Hub",
  campusId: demoCampus.id,
  category: "Printing",
} satisfies Merchant

export const demoOffer = {
  id: "offer-demo-01",
  merchantId: demoMerchant.id,
  campusId: demoCampus.id,
  title: "Student printing offer",
  description: "A clearly labelled interface fixture for the design system.",
  category: "Printing",
  listPriceSats: 500,
  discountSats: 50,
  amountDueSats: 450,
  cashbackSats: 9,
  startsAt: "2026-01-01T00:00:00.000Z",
  endsAt: "2026-12-31T23:59:59.000Z",
  terms: "Synthetic fixture only. No real offer or payment is available.",
  budgetBacking: "sandbox_backed",
  status: "active",
} satisfies Offer

export const demoPurchase = {
  id: "purchase-demo-01",
  offerId: demoOffer.id,
  amountDueSats: 450,
  cashbackSats: 9,
  status: "pending_payment",
  mode: "mock",
  expiresAt: "2026-12-31T23:59:59.000Z",
} satisfies Purchase

export const demoPayment = {
  id: "payment-demo-01",
  purchaseId: demoPurchase.id,
  amountMsats: 450_000,
  status: "pending",
  mode: "mock",
  expiresAt: "2026-12-31T23:59:59.000Z",
} satisfies Payment

export const demoReward = {
  id: "reward-demo-01",
  purchaseId: demoPurchase.id,
  amountSats: 9,
  status: "reserved_for_payout",
} satisfies CashbackReward

export const demoRewardPayout = {
  id: "payout-demo-01",
  rewardLedgerId: demoReward.id,
  amountSats: 9,
  status: "pending",
  createdAt: "2026-01-15T09:30:00.000Z",
} satisfies RewardPayout

export const demoRewardSummary = {
  earnedSats: 9,
  availableSats: 0,
  reservedSats: 9,
  paidSats: 0,
} satisfies RewardSummary

export const demoSponsoredCampaign = {
  id: "campaign-demo-01",
  title: "Sponsored campus meals",
  campusId: demoCampus.id,
  sponsorLabel: "Demo sponsor",
  status: "active",
  benefitLabel: "Meal voucher",
} satisfies SponsoredCampaign

export const demoMealVoucher = {
  id: "meal-voucher-demo-01",
  sponsorshipId: "sponsorship-demo-01",
  campusId: demoCampus.id,
  vendorName: "Demo campus vendor",
  status: "funded",
  expiresAt: "2026-12-31T23:59:59.000Z",
} satisfies MealVoucher
