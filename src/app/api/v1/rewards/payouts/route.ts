import { z } from "zod"

import { apiError, apiOk, requireIdempotencyKey } from "@/lib/server/api"
import { createPayout, publicReward } from "@/lib/server/purchases-service"


const bodySchema = z.object({ rewardLedgerId: z.string().min(1), lightningInvoice: z.string().min(8).max(4096) }).strict()

/**
 * Pay one full reward-ledger entry to a student Lightning invoice.
 * Mock mode accepts the labelled synthetic invoice; Alby NWC mode validates
 * the BOLT11 amount/expiry and pays from the separate reward wallet.
 * Ambiguous results stay locked as unknown — never blindly retry.
 */
export async function POST(request: Request) {
  const idempotencyKey = requireIdempotencyKey(request)
  if (!idempotencyKey) return apiError("VALIDATION_FAILED", "Idempotency-Key header (8-128 chars) is required", { status: 400 })
  const parsed = bodySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return apiError("VALIDATION_FAILED", "Body must be { rewardLedgerId, lightningInvoice }", { status: 400 })

  const result = await createPayout({ ...parsed.data, idempotencyKey })
  if (!result.ok) return apiError(result.error.code, result.error.message, { status: result.error.status })
  return apiOk({ reward: publicReward(result.value) })
}
