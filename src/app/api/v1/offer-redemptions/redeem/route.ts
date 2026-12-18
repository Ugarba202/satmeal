import { z } from "zod"

import { apiError, apiOk } from "@/lib/server/api"
import { publicPurchase, publicReward, redeemByCode } from "@/lib/server/purchases-service"


const bodySchema = z.object({ code: z.string().min(3).max(32) }).strict()

/** Merchant confirms handover with the student's one-time code (single-use). */
export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return apiError("VALIDATION_FAILED", "Body must be { code }", { status: 400 })
  const result = await redeemByCode(parsed.data.code)
  if (!result.ok) return apiError(result.error.code, result.error.message, { status: result.error.status })
  return apiOk({
    purchase: publicPurchase(result.value.purchase),
    reward: result.value.reward ? publicReward(result.value.reward) : null,
  })
}
