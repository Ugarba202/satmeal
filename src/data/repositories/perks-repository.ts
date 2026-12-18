import type {
  Campus,
  CampusPass,
  MealVoucher,
  Offer,
  Payment,
  Purchase,
  CashbackReward,
  RewardPayout,
  RewardSummary,
  SponsoredCampaign,
  StudentProfile,
} from "@/types/frontend"

export interface PerksRepository {
  getCurrentStudent(): Promise<StudentProfile | null>
  getCampusPass(studentId: string): Promise<CampusPass | null>
  getCampus(campusId: string): Promise<Campus | null>
  getOffers(campusId: string): Promise<Offer[]>
  getPurchase(purchaseId: string): Promise<Purchase | null>
  getPayment(purchaseId: string): Promise<Payment | null>
  getRewards(studentId: string): Promise<CashbackReward[]>
  getRewardPayouts(studentId: string): Promise<RewardPayout[]>
  getRewardSummary(studentId: string): Promise<RewardSummary>
  getSponsoredCampaigns(campusId: string): Promise<SponsoredCampaign[]>
  getMealVouchers(studentId: string): Promise<MealVoucher[]>
}
