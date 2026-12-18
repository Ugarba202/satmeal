import { apiError, apiOk } from "@/lib/server/api"
import { publicPurchase, simulatePaid } from "@/lib/server/purchases-service"


/** Mock-provider only: stands in for the student paying in their wallet. */
export async function POST(_request: Request, { params }: { params: Promise<{ purchaseId: string }> }) {
  const { purchaseId } = await params
  const result = await simulatePaid(purchaseId)
  if (!result.ok) return apiError(result.error.code, result.error.message, { status: result.error.status })
  return apiOk({ purchase: publicPurchase(result.value), simulated: true })
}
