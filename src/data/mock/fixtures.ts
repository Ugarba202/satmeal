import type {
  Campus,
  CampusPass,
  Merchant,
  Offer,
  Payment,
  Purchase,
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
  budgetBacking: "mock",
  status: "active",
} satisfies Offer

export const demoOffers = [
  demoOffer,
  {
    ...demoOffer,
    id: "offer-demo-books",
    merchantId: "merchant-demo-books",
    title: "Save on course materials",
    description: "Synthetic offer example for a campus bookshop.",
    category: "Books",
    listPriceSats: 1200,
    discountSats: 120,
    amountDueSats: 1080,
    cashbackSats: 0,
    terms: "Synthetic demo only. One example purchase; no real merchant offer.",
  },
  {
    ...demoOffer,
    id: "offer-demo-meal",
    merchantId: "merchant-demo-meals",
    title: "Campus lunch deal",
    description: "Synthetic example of a meal discount with eligible cashback.",
    category: "Meals",
    listPriceSats: 900,
    discountSats: 90,
    amountDueSats: 810,
    cashbackSats: 16,
    terms: "Synthetic demo only. Cashback is an illustrative entitlement, not a wallet payment.",
  },
] satisfies Offer[]

export const demoBookMerchant = {
  id: "merchant-demo-books",
  name: "Demo Campus Bookshop",
  campusId: demoCampus.id,
  category: "Books",
} satisfies Merchant

export const demoMealMerchant = {
  id: "merchant-demo-meals",
  name: "Demo Campus Kitchen",
  campusId: demoCampus.id,
  category: "Meals",
} satisfies Merchant

export const demoMerchants = [demoMerchant, demoBookMerchant, demoMealMerchant] satisfies Merchant[]

export function getDemoMerchant(merchantId: string) {
  return demoMerchants.find((merchant) => merchant.id === merchantId) ?? demoMerchant
}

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

export const demoMerchantCampaign = {
  id: "campaign-printing-demo",
  title: "Campus printing rewards · demo",
  budgetTotalSats: 500,
  rewardReservedSats: 9,
  rewardSpentSats: 0,
  status: "active" as const,
}

export const demoSponsoredCampaign = {
  id: "campaign-demo-01",
  title: "Sponsored campus meals",
  campusId: demoCampus.id,
  sponsorLabel: "Demo sponsor",
  status: "active",
  benefitLabel: "Meal voucher",
} satisfies SponsoredCampaign

export const demoMealCampaign = {
  id: "satsmeal-campaign-demo",
  title: "Campus lunch sponsorship · demo",
  campusName: demoCampus.name,
  vendorName: "Demo Campus Kitchen",
  mealName: "Rice and vegetables",
  unitPriceSats: 100,
  maxDemoQuantity: 10,
  description: "Synthetic meal campaign for demonstrating sponsor, student and vendor screens.",
} as const
