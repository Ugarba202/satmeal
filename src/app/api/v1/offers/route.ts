import { demoCampus, demoOffers, getDemoMerchant } from "@/data/mock/fixtures"
import { apiOk } from "@/lib/server/api"


/** Public approved demo offers (server data; prices are server-known). */
export async function GET() {
  return apiOk({
    campus: demoCampus,
    offers: demoOffers.map((offer) => ({
      id: offer.id,
      title: offer.title,
      description: offer.description,
      category: offer.category,
      merchantName: getDemoMerchant(offer.merchantId).name,
      listPriceSats: offer.listPriceSats,
      discountSats: offer.discountSats,
      amountDueSats: offer.amountDueSats,
      cashbackSats: offer.cashbackSats,
      budgetBacking: offer.budgetBacking,
      status: offer.status,
      terms: offer.terms,
    })),
  })
}
