import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { OfferBrowser } from "@/components/student/offer-browser"

export default function OffersPage() {
  return <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12"><SectionHeading eyebrow="Campus Deals" title="Offers for your campus" description="Compare the price, discount and potential cashback before opening offer terms." /><div className="mt-5 max-w-3xl"><DemoNotice>Synthetic offers only · Nothing here can be purchased from a live merchant.</DemoNotice></div><OfferBrowser /></PageContainer>
}
