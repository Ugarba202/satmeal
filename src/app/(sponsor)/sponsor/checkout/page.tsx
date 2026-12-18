import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { DemoSponsorshipCheckout } from "@/components/sponsor/demo-sponsorship-checkout"

export default function SponsorCheckoutPage() {
  return <PageContainer className="flex-1 py-8 lg:py-12"><SectionHeading eyebrow="SatsMeal sponsorship" title="Review meal funding" description="Quantity and sample total are shown before the demo state controls." /><DemoSponsorshipCheckout /></PageContainer>
}
