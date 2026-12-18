import { describe, expect, it } from "vitest"

import { beginDemoPayout, claimDemoMeal, confirmDemoOfferFulfillment, expireDemoMealClaim, getDemoGuideStep, getDemoRewardSummary, redeemDemoMeal, resolveDemoPayout } from "@/data/mock/demo-workflow-logic"
import { offerFormSchema } from "@/lib/validation/offer-form"
import { applyDemoWorkflowPatch } from "@/lib/workflow-machine"

const demoWorkflowFixture = {
  payment: "pending" as const,
  selectedOfferId: "offer-demo-01",
  offerFulfilled: false,
  earnedRewardSats: 0,
  payout: "not_requested" as const,
  mealsFunded: 0,
  selectedMealQuantity: 1,
  sponsorshipPayment: "pending" as const,
  mealClaimed: false,
  mealClaimUsedToday: false,
  mealClaimExpired: false,
  mealRedeemed: false,
  replayRejected: false,
}

describe("synthetic workflow transitions", () => {
  it("does not fulfil an order before the simulated payment state", () => {
    expect(confirmDemoOfferFulfillment(demoWorkflowFixture, 9).result).toBe("payment_not_verified")
  })

  it("unlocks one reward only after fulfilment and rejects replay", () => {
    const paid = { ...demoWorkflowFixture, payment: "paid_simulated" as const }
    const first = confirmDemoOfferFulfillment(paid, 9)
    expect(first.result).toBe("completed")
    expect(getDemoRewardSummary(first.state).availableSats).toBe(9)
    const replay = confirmDemoOfferFulfillment(first.state, 9)
    expect(replay.result).toBe("already_fulfilled")
    expect(getDemoRewardSummary(replay.state).earnedSats).toBe(9)
  })

  it("keeps an unknown payout reserved and blocks a retry", () => {
    const eligible = { ...demoWorkflowFixture, payment: "paid_simulated" as const, offerFulfilled: true, earnedRewardSats: 9, payout: "unknown" as const }
    expect(getDemoRewardSummary(eligible).reservedSats).toBe(9)
    expect(beginDemoPayout(eligible).result).toBe("locked")
  })

  it("guides the demo: pay → fulfil → earn, and resolves a pending payout once", () => {
    expect(getDemoGuideStep(demoWorkflowFixture)).toBe(2)
    const paid = { ...demoWorkflowFixture, payment: "paid_simulated" as const }
    expect(getDemoGuideStep(paid)).toBe(3)
    const fulfilled = confirmDemoOfferFulfillment(paid, 9).state
    expect(getDemoGuideStep(fulfilled)).toBe(4)
    const pending = beginDemoPayout(fulfilled).state
    expect(pending.payout).toBe("pending_simulated")
    const resolved = resolveDemoPayout(pending, "paid_simulated")
    expect(resolved.result).toBe("resolved")
    expect(getDemoRewardSummary(resolved.state).paidSats).toBe(9)
    expect(resolveDemoPayout(resolved.state, "paid_simulated").result).toBe("locked")
    const unknown = resolveDemoPayout(pending, "unknown").state
    expect(getDemoRewardSummary(unknown).reservedSats).toBe(9)
    expect(beginDemoPayout(unknown).result).toBe("locked")
  })

  it("claims and redeems synthetic meal capacity once", () => {
    const funded = { ...demoWorkflowFixture, mealsFunded: 2 }
    const claim = claimDemoMeal(funded)
    expect(claim.result).toBe("claimed")
    expect(claimDemoMeal(claim.state).result).toBe("already_claimed")
    const redemption = redeemDemoMeal(claim.state)
    expect(redemption.result).toBe("redeemed")
    expect(redeemDemoMeal(redemption.state).result).toBe("already_redeemed")
  })

  it("returns an expired meal to availability but keeps the daily claim limit", () => {
    const claimed = claimDemoMeal({ ...demoWorkflowFixture, mealsFunded: 1 })
    const expired = expireDemoMealClaim(claimed.state)
    expect(expired.state.mealsFunded).toBe(1)
    expect(expired.state.mealClaimUsedToday).toBe(true)
    expect(claimDemoMeal(expired.state).result).toBe("daily_limit")
  })
})

describe("server workflow machine (client patches are not trusted)", () => {
  const cashback = (offerId: string) => (offerId === "offer-demo-01" ? 9 : offerId === "offer-demo-meal" ? 16 : 0)

  it("refuses fulfilment before payment and computes the reward server-side", () => {
    const early = applyDemoWorkflowPatch(demoWorkflowFixture, { offerFulfilled: true, earnedRewardSats: 9999 }, cashback)
    expect(early.offerFulfilled).toBe(false)
    expect(early.earnedRewardSats).toBe(0)

    const paid = applyDemoWorkflowPatch(demoWorkflowFixture, { payment: "paid_simulated" }, cashback)
    const fulfilled = applyDemoWorkflowPatch(paid, { offerFulfilled: true, earnedRewardSats: 9999 }, cashback)
    expect(fulfilled.offerFulfilled).toBe(true)
    expect(fulfilled.earnedRewardSats).toBe(9)
  })

  it("rejects replay fulfilment without changing the reward", () => {
    const paid = applyDemoWorkflowPatch(demoWorkflowFixture, { payment: "paid_simulated" }, cashback)
    const fulfilled = applyDemoWorkflowPatch(paid, { offerFulfilled: true }, cashback)
    const replay = applyDemoWorkflowPatch(fulfilled, { offerFulfilled: true, earnedRewardSats: 500 }, cashback)
    expect(replay.earnedRewardSats).toBe(9)
    expect(replay.replayRejected).toBe(true)
  })

  it("locks an unknown payout and ignores client attempts to unlock it", () => {
    const paid = applyDemoWorkflowPatch(demoWorkflowFixture, { payment: "paid_simulated" }, cashback)
    const fulfilled = applyDemoWorkflowPatch(paid, { offerFulfilled: true }, cashback)
    const pending = applyDemoWorkflowPatch(fulfilled, { payout: "pending_simulated" }, cashback)
    expect(pending.payout).toBe("pending_simulated")
    const unknown = applyDemoWorkflowPatch(pending, { payout: "unknown" }, cashback)
    expect(unknown.payout).toBe("unknown")
    expect(applyDemoWorkflowPatch(unknown, { payout: "pending_simulated" }, cashback).payout).toBe("unknown")
    expect(applyDemoWorkflowPatch(unknown, { payout: "paid_simulated" }, cashback).payout).toBe("unknown")
  })

  it("funds meals only on settlement and requires stock to claim", () => {
    expect(applyDemoWorkflowPatch(demoWorkflowFixture, { mealClaimed: true }, cashback).mealClaimed).toBe(false)
    const settled = applyDemoWorkflowPatch(demoWorkflowFixture, { sponsorshipPayment: "settled_simulated", selectedMealQuantity: 2 }, cashback)
    expect(settled.mealsFunded).toBe(2)
    const claimed = applyDemoWorkflowPatch(settled, { mealClaimed: true }, cashback)
    expect(claimed.mealClaimed).toBe(true)
    expect(applyDemoWorkflowPatch(claimed, { mealClaimed: true }, cashback).mealClaimUsedToday).toBe(true)
  })
})

describe("merchant offer form rules", () => {
  const validOffer = {
    title: "Campus print deal",
    description: "Save on a demo set of course printouts.",
    category: "Printing",
    listPriceSats: 500,
    discountBps: 1000,
    cashbackBps: 200,
    budgetTotalSats: 500,
    minPurchaseSats: 0,
    maxCashbackSats: 25,
    startsAt: "2026-12-18",
    endsAt: "2027-01-31",
    terms: "Synthetic demo offer terms only.",
  }

  it("accepts bounded integer satoshi amounts and a funded sample budget", () => {
    expect(offerFormSchema.safeParse(validOffer).success).toBe(true)
  })

  it("rejects a zero-pay price or a budget below the advertised reward", () => {
    expect(offerFormSchema.safeParse({ ...validOffer, discountBps: 10_000 }).success).toBe(false)
    expect(offerFormSchema.safeParse({ ...validOffer, budgetTotalSats: 1 }).success).toBe(false)
  })

  it("rejects an end date before the start date", () => {
    expect(offerFormSchema.safeParse({ ...validOffer, endsAt: "2026-01-01" }).success).toBe(false)
  })
})
