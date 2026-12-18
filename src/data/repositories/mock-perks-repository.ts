import type { PerksRepository } from "@/data/repositories/perks-repository"
import {
  demoCampus,
  demoCampusPass,
  demoMealVoucher,
  demoOffer,
  demoPayment,
  demoPurchase,
  demoReward,
  demoRewardPayout,
  demoRewardSummary,
  demoSponsoredCampaign,
  demoStudent,
} from "@/data/mock/fixtures"

/** Mock-only repository. Replace with an API-backed implementation when APIs exist. */
export const mockPerksRepository: PerksRepository = {
  async getCurrentStudent() {
    return { ...demoStudent }
  },
  async getCampusPass(studentId) {
    return studentId === demoStudent.id ? { ...demoCampusPass } : null
  },
  async getCampus(campusId) {
    return campusId === demoCampus.id ? { ...demoCampus } : null
  },
  async getOffers(campusId) {
    return campusId === demoOffer.campusId ? [{ ...demoOffer }] : []
  },
  async getPurchase(purchaseId) {
    return purchaseId === demoPurchase.id ? { ...demoPurchase } : null
  },
  async getPayment(purchaseId) {
    return purchaseId === demoPayment.purchaseId ? { ...demoPayment } : null
  },
  async getRewards(studentId) {
    return studentId === demoStudent.id ? [{ ...demoReward }] : []
  },
  async getRewardPayouts(studentId) {
    return studentId === demoStudent.id ? [{ ...demoRewardPayout }] : []
  },
  async getRewardSummary(studentId) {
    return studentId === demoStudent.id
      ? { ...demoRewardSummary }
      : { earnedSats: 0, availableSats: 0, reservedSats: 0, paidSats: 0 }
  },
  async getSponsoredCampaigns(campusId) {
    return campusId === demoSponsoredCampaign.campusId
      ? [{ ...demoSponsoredCampaign }]
      : []
  },
  async getMealVouchers(studentId) {
    return studentId === demoStudent.id ? [{ ...demoMealVoucher }] : []
  },
}
