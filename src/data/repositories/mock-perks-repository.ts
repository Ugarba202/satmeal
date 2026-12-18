import type { PerksRepository } from "@/data/repositories/perks-repository"
import {
  demoCampus,
  demoCampusPass,
  demoOffer,
  demoOffers,
  demoPayment,
  demoPurchase,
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
    return campusId === demoOffer.campusId ? demoOffers.map((offer) => ({ ...offer })) : []
  },
  async getPurchase(purchaseId) {
    return purchaseId === demoPurchase.id ? { ...demoPurchase } : null
  },
  async getPayment(purchaseId) {
    return purchaseId === demoPayment.purchaseId ? { ...demoPayment } : null
  },
  async getRewards(_studentId) {
    return []
  },
  async getRewardPayouts(_studentId) {
    return []
  },
  async getRewardSummary(_studentId) {
    return { earnedSats: 0, availableSats: 0, reservedSats: 0, paidSats: 0 }
  },
  async getSponsoredCampaigns(campusId) {
    return campusId === demoSponsoredCampaign.campusId
      ? [{ ...demoSponsoredCampaign }]
      : []
  },
  async getMealVouchers(_studentId) {
    return []
  },
}
