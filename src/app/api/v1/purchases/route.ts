import { z } from "zod"

import { apiError, apiOk, requireIdempotencyKey } from "@/lib/server/api"
import { createPurchase, publicPurchase } from "@/lib/server/purchases-service"


const bodySchema = z.object({ offerId: z.string().min(1) }).strict()

/**
 * Create a purchase intent. Client sends only { offerId } + Idempotency-Key;
 * price, discount, cashback and invoice are all server/provider generated.
 */
export async function POST(request: Request) {
  const idempotencyKey = requireIdempotencyKey(request)
  if (!idempotencyKey) return apiError("VALIDATION_FAILED", "Idempotency-Key header (8-128 chars) is required", { status: 400 })
  const parsed = bodySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return apiError("VALIDATION_FAILED", "Body must be { offerId }", { status: 400 })

  const result = await createPurchase({ offerId: parsed.data.offerId, idempotencyKey })
  if (!result.ok) return apiError(result.error.code, result.error.message, { status: result.error.status })
  return apiOk({ purchase: publicPurchase(result.value.purchase), replayed: result.value.replayed }, { status: result.value.replayed ? 200 : 201 })
}
