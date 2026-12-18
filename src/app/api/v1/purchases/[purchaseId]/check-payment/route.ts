import { apiError, apiOk } from "@/lib/server/api"
import { checkPayment, publicPurchase } from "@/lib/server/purchases-service"


/** Ask the receiving provider whether this invoice settled (idempotent). */
export async function POST(_request: Request, { params }: { params: Promise<{ purchaseId: string }> }) {
  const { purchaseId } = await params
  const result = await checkPayment(purchaseId)
  if (!result.ok) return apiError(result.error.code, result.error.message, { status: result.error.status })
  return apiOk({ purchase: publicPurchase(result.value) })
}
