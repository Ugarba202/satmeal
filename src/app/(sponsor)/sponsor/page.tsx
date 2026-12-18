import { EmptyState } from "@/components/shared/empty-state"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"

export default function SponsorPage() {
  return (
    <PageContainer>
      <SectionHeading
        eyebrow="Sponsored Perks"
        title="Support campus essentials"
        description="The shared sponsor shell retains a place for meal sponsorships and future essentials."
      />
      <EmptyState
        title="Sponsor services are not connected yet"
        description="SatsMeal remains a required retained module; no sponsorship, voucher, or impact data is loaded here."
      />
    </PageContainer>
  )
}
