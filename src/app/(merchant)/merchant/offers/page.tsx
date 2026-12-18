import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { OfferManagement } from "@/components/merchant/offer-management"

export default function MerchantOffersPage() {
  return <PageContainer className="pb-10 pt-8 lg:pt-12"><SectionHeading eyebrow="Offer management" title="Campus offers" description="Manage draft previews and inspect the terms students would see." /><div className="mt-5 max-w-3xl"><DemoNotice>Offer status changes stay in this page session. No campaign budgets are actually reserved.</DemoNotice></div><OfferManagement /></PageContainer>
}
