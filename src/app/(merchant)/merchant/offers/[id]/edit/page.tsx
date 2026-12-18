import { notFound } from "next/navigation"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { OfferManagement } from "@/components/merchant/offer-management"
import { demoOffers } from "@/data/mock/fixtures"

export function generateStaticParams() {
  return demoOffers.map(({ id }) => ({ id }))
}

export default async function EditMerchantOfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const offer = demoOffers.find((item) => item.id === id)
  if (!offer) notFound()
  return <PageContainer className="pb-10 pt-8 lg:pt-12"><SectionHeading eyebrow="Offer editor preview" title={`Edit: ${offer.title}`} description="This form validates a new draft shape; it does not change the sample offer record." /><div className="mt-5 max-w-3xl"><DemoNotice>Edit is a frontend preview only. Existing offer values are not saved or overwritten.</DemoNotice></div><OfferManagement form /></PageContainer>
}
