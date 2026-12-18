import { z } from "zod"

import { applyWorkflowPatch } from "@/lib/demo-store"
import { apiError, apiOk } from "@/lib/server/api"


const patchSchema = z.object({
  patch: z
    .object({
      payment: z.enum(["pending", "paid_simulated", "failed", "expired", "unknown"]).optional(),
      selectedOfferId: z.enum(["offer-demo-01", "offer-demo-books", "offer-demo-meal"]).optional(),
      offerFulfilled: z.boolean().optional(),
      earnedRewardSats: z.number().int().nonnegative().optional(),
      payout: z.enum(["not_requested", "pending_simulated", "paid_simulated", "failed", "unknown"]).optional(),
      mealsFunded: z.number().int().min(0).max(100).optional(),
      selectedMealQuantity: z.number().int().min(1).max(10).optional(),
      sponsorshipPayment: z.enum(["pending", "settled_simulated", "failed", "unknown"]).optional(),
      mealClaimed: z.boolean().optional(),
      mealClaimUsedToday: z.boolean().optional(),
      mealClaimExpired: z.boolean().optional(),
      mealRedeemed: z.boolean().optional(),
      replayRejected: z.boolean().optional(),
    })
    .strict(),
})

/** Apply a client-requested workflow patch under server transition rules. */
export async function POST(request: Request) {
  const parsed = patchSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return apiError("VALIDATION_FAILED", "Invalid workflow patch", { status: 400 })
  const { state, version } = applyWorkflowPatch(parsed.data.patch)
  return apiOk({ state, version })
}
