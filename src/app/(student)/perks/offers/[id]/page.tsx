import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, MapPin } from "lucide-react"

import { AmountDisplay } from "@/components/shared/amount-display"
import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { StatusBadge } from "@/components/shared/status-badge"
import { demoCampus, demoOffers, getDemoMerchant } from "@/data/mock/fixtures"
import { OfferCheckoutLink } from "@/components/student/offer-checkout-link"
import { DemoGuide } from "@/components/shared/demo-guide"

export function generateStaticParams() {
  return demoOffers.map(({ id }) => ({ id }))
}

export default async function OfferDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const offer = demoOffers.find((item) => item.id === id)
  if (!offer) notFound()
  const merchant = getDemoMerchant(offer.merchantId)
  return <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12"><Link className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-muted-foreground" href="/perks/offers"><ArrowLeft size={16} /> All deals</Link><div className="mt-6 max-w-3xl"><DemoNotice>Offer details and values below are synthetic. The campaign is not live.</DemoNotice></div><div className="mt-5 max-w-3xl"><DemoGuide /></div><section className="mt-6 grid gap-7 lg:grid-cols-[1fr_350px]"><div><SectionHeading eyebrow={offer.category} title={offer.title} description={offer.description} /><p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><MapPin size={16} />{merchant.name} · {demoCampus.name}</p><div className="mt-5"><StatusBadge status="active" label="Mock demo offer" /></div><div className="mt-7 rounded-xl border border-border bg-card p-5"><h2 className="font-semibold">Offer terms</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{offer.terms}</p><ul className="mt-4 space-y-2 text-sm text-muted-foreground"><li>Campus eligibility: verified CampusPass (service not connected)</li><li>Example validity: 1 Jan – 31 Dec 2026</li><li>Reward is an entitlement example. Payout is separate.</li></ul></div></div><aside className="h-fit rounded-xl border border-border bg-card p-5 shadow-card"><h2 className="font-semibold">Price breakdown</h2><div className="mt-5 space-y-3 text-sm"><div className="flex justify-between text-muted-foreground"><span>Original price</span><AmountDisplay sats={offer.listPriceSats} /></div><div className="flex justify-between text-muted-foreground"><span>Discount</span><AmountDisplay sats={offer.discountSats} /></div><div className="flex justify-between border-t border-border pt-3 font-semibold"><span>Amount due</span><AmountDisplay sats={offer.amountDueSats} /></div><div className="flex justify-between rounded-lg bg-warning-surface p-3 text-warning"><span>Potential cashback</span><AmountDisplay sats={offer.cashbackSats} /></div></div><p className="mt-3 text-xs leading-5 text-muted-foreground">Mock budget example. Reward eligibility requires verified payment and merchant fulfilment.</p><OfferCheckoutLink offerId={offer.id} /></aside></section></PageContainer>
}
