import { EmptyState } from "@/components/shared/empty-state"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"

export default function MerchantPage() {
  return (
    <PageContainer>
      <SectionHeading
        eyebrow="Merchant workspace"
        title="Your campus presence"
        description="A responsive shell for future merchant tools."
      />
      <EmptyState
        title="Merchant tools are not connected yet"
        description="This prototype has no merchant account, offers, campaign budgets, or redemption data."
      />
    </PageContainer>
  )
}
