import { purchases } from "@/lib/demo-store"
import { apiError, apiOk } from "@/lib/server/api"
import { publicPurchase } from "@/lib/server/purchases-service"


export async function GET(_request: Request, { params }: { params: Promise<{ purchaseId: string }> }) {
  const { purchaseId } = await params
  const purchase = purchases.get(purchaseId)
  if (!purchase) return apiError("NOT_FOUND", "Purchase not found", { status: 404 })
  return apiOk({ purchase: publicPurchase(purchase) })
}
