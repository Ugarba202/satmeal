import type { DemoWorkflowState } from "@/data/mock/demo-workflow"

/**
 * Server-authoritative demo workflow transitions.
 *
 * The browser may *request* a patch, but the server recomputes every
 * money-relevant field (reward amount, payout locks, meal eligibility)
 * from its own state. Client-supplied earnedRewardSats / payout outcomes
 * are never trusted directly.
 */

const offerIds = ["offer-demo-01", "offer-demo-books", "offer-demo-meal"] as const
const paymentStates = ["pending", "paid_simulated", "failed", "expired", "unknown"] as const
const payoutStates = ["not_requested", "pending_simulated", "paid_simulated", "failed", "unknown"] as const
const sponsorshipStates = ["pending", "settled_simulated", "failed", "unknown"] as const

type Patch = Partial<DemoWorkflowState>

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : undefined
}

function boundedInt(value: unknown, min: number, max: number): number | undefined {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= min && value <= max ? value : undefined
}

/**
 * Apply a requested patch under server rules.
 * `cashbackForOffer` supplies the server-known reward for an offer id.
 */
export function applyDemoWorkflowPatch(
  current: DemoWorkflowState,
  patch: Patch,
  cashbackForOffer: (offerId: string) => number,
): DemoWorkflowState {
  const next: DemoWorkflowState = { ...current }

  // Selected offer may only change before a purchase is in flight.
  const offerId = oneOf(patch.selectedOfferId, offerIds)
  if (offerId && next.payment === "pending" && !next.offerFulfilled) {
    next.selectedOfferId = offerId
  }

  // Meal quantity (sponsor-controlled, bounded).
  const quantity = boundedInt(patch.selectedMealQuantity, 1, 10)
  if (quantity !== undefined) next.selectedMealQuantity = quantity

  // Sponsorship: settling funds exactly the selected quantity, once.
  const sponsorship = oneOf(patch.sponsorshipPayment, sponsorshipStates)
  if (sponsorship) {
    if (sponsorship === "settled_simulated" && current.sponsorshipPayment !== "settled_simulated") {
      next.sponsorshipPayment = "settled_simulated"
      next.mealsFunded = Math.min(100, current.mealsFunded + next.selectedMealQuantity)
    } else if (sponsorship !== "settled_simulated" && current.sponsorshipPayment === "settled_simulated") {
      // Client "reset sponsorship" actions clear availability with the state.
      next.sponsorshipPayment = sponsorship
      next.mealsFunded = 0
    } else if (current.sponsorshipPayment !== "settled_simulated") {
      next.sponsorshipPayment = sponsorship
    }
  }

  // Payment simulation (mock provider terminology stays explicit).
  const payment = oneOf(patch.payment, paymentStates)
  if (payment) {
    next.payment = payment
    if (payment !== "paid_simulated") {
      // Un-paying in the demo unwinds fulfilment/reward/payout together.
      next.offerFulfilled = false
      next.earnedRewardSats = 0
      next.payout = "not_requested"
    }
  }

  // Fulfilment: requires paid server-side; reward is computed server-side.
  // A second fulfilment is a rejected replay — reward never changes.
  if (patch.offerFulfilled === true) {
    if (next.offerFulfilled) {
      next.replayRejected = true
    } else if (next.payment === "paid_simulated") {
      next.offerFulfilled = true
      next.earnedRewardSats = cashbackForOffer(next.selectedOfferId)
      next.replayRejected = false
    }
    // Not paid: fulfilment request is ignored (server state stays unfulfilled).
  }

  // Payout: earned -> pending -> paid | failed | unknown(locked forever here).
  const payout = oneOf(patch.payout, payoutStates)
  if (payout && payout !== next.payout) {
    if (payout === "pending_simulated") {
      if (next.offerFulfilled && next.earnedRewardSats > 0 && (next.payout === "not_requested" || next.payout === "failed")) {
        next.payout = "pending_simulated"
      }
    } else if (next.payout === "pending_simulated" && (payout === "paid_simulated" || payout === "failed" || payout === "unknown")) {
      next.payout = payout
    }
    // unknown / paid_simulated are terminal in this demo: further changes ignored.
  }

  // Meal claim: requires funded stock and no prior claim today.
  if (patch.mealClaimed === true && !next.mealClaimed) {
    if (!next.mealRedeemed && !next.mealClaimUsedToday && next.mealsFunded >= 1) {
      next.mealClaimed = true
      next.mealClaimUsedToday = true
      next.mealClaimExpired = false
    }
  }

  // Meal expiry: claimed voucher expires, funded stock returns, daily limit stays.
  if (patch.mealClaimExpired === true && next.mealClaimed) {
    next.mealClaimed = false
    next.mealClaimExpired = true
  }

  // Meal redemption: vendor confirms once; replay flags rejection.
  if (patch.mealRedeemed === true) {
    if (next.mealRedeemed) {
      next.replayRejected = true
    } else if (next.mealClaimed) {
      next.mealClaimed = false
      next.mealRedeemed = true
      // mealsFunded stays the total funded; availability is derived by the UI.
    }
  }

  // Replay flag may be set by fulfilment/meal replay paths above; a client
  // patch explicitly carrying it false only clears on a fresh fulfilment.
  if (patch.replayRejected === false && patch.offerFulfilled === true && next.offerFulfilled && !current.offerFulfilled) {
    next.replayRejected = false
  }

  return next
}
