import type { DemoWorkflowState } from "@/data/mock/demo-workflow"

export type FulfillmentResult = "completed" | "payment_not_verified" | "already_fulfilled"

export function confirmDemoOfferFulfillment(state: DemoWorkflowState, rewardSats: number) {
  if (state.payment !== "paid_simulated") return { state, result: "payment_not_verified" as const }
  if (state.offerFulfilled) return { state: { ...state, replayRejected: true }, result: "already_fulfilled" as const }
  if (!Number.isSafeInteger(rewardSats) || rewardSats < 0) return { state, result: "invalid_reward" as const }
  return { state: { ...state, offerFulfilled: true, earnedRewardSats: rewardSats }, result: "completed" as const }
}

export type MealClaimResult = "claimed" | "not_funded" | "already_claimed" | "already_redeemed"

export function claimDemoMeal(state: DemoWorkflowState) {
  if (state.mealRedeemed) return { state, result: "already_redeemed" as const }
  if (state.mealClaimed) return { state, result: "already_claimed" as const }
  if (state.mealClaimUsedToday) return { state, result: "daily_limit" as const }
  if (state.mealsFunded < 1) return { state, result: "not_funded" as const }
  return { state: { ...state, mealClaimed: true, mealClaimUsedToday: true, mealClaimExpired: false }, result: "claimed" as const }
}

export function redeemDemoMeal(state: DemoWorkflowState) {
  if (state.mealRedeemed) return { state: { ...state, replayRejected: true }, result: "already_redeemed" as const }
  if (!state.mealClaimed) return { state, result: "not_claimed" as const }
  return { state: { ...state, mealClaimed: false, mealRedeemed: true }, result: "redeemed" as const }
}

export function expireDemoMealClaim(state: DemoWorkflowState) {
  if (!state.mealClaimed) return { state, result: "not_claimed" as const }
  return { state: { ...state, mealClaimed: false, mealClaimExpired: true }, result: "expired" as const }
}

export function beginDemoPayout(state: DemoWorkflowState) {
  if (!state.offerFulfilled || state.earnedRewardSats < 1) return { state, result: "no_reward" as const }
  if (state.payout === "pending_simulated" || state.payout === "unknown" || state.payout === "paid_simulated") {
    return { state, result: "locked" as const }
  }
  return { state: { ...state, payout: "pending_simulated" as const }, result: "submitted" as const }
}

export type DemoGuideStep = 1 | 2 | 3 | 4

/** Guided-demo position: 1 deal, 2 pay, 3 merchant fulfilment, 4 earn/claim cashback. */
export function getDemoGuideStep(state: DemoWorkflowState): DemoGuideStep {
  if (state.offerFulfilled) return 4
  if (state.payment === "paid_simulated") return 3
  return 2
}

export type DemoPayoutResolution = "paid_simulated" | "unknown" | "failed"

/** Resolve a pending simulated payout once. Unknown/paid states stay locked (no blind retry). */
export function resolveDemoPayout(state: DemoWorkflowState, outcome: DemoPayoutResolution) {
  if (state.payout !== "pending_simulated") return { state, result: "locked" as const }
  return { state: { ...state, payout: outcome }, result: "resolved" as const }
}

export function getDemoRewardSummary(state: DemoWorkflowState) {
  const earned = state.offerFulfilled && Number.isSafeInteger(state.earnedRewardSats) && state.earnedRewardSats > 0 ? state.earnedRewardSats : 0
  return {
    earnedSats: earned,
    availableSats: earned > 0 && (state.payout === "not_requested" || state.payout === "failed") ? earned : 0,
    reservedSats: earned > 0 && (state.payout === "pending_simulated" || state.payout === "unknown") ? earned : 0,
    paidSats: earned > 0 && state.payout === "paid_simulated" ? earned : 0,
  }
}
