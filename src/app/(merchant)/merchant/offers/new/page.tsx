import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { OfferManagement } from "@/components/merchant/offer-management"

export default function NewMerchantOfferPage() {
  return <PageContainer className="pb-10 pt-8 lg:pt-12"><SectionHeading eyebrow="Offer draft" title="Create a campus offer" description="Enter bounded satoshi amounts and confirm the advertised reward fits the sample budget." /><div className="mt-5 max-w-3xl"><DemoNotice>Draft form only · No offer is saved or submitted for approval.</DemoNotice></div><OfferManagement form /></PageContainer>
}
