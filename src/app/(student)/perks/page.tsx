import { EmptyState } from "@/components/shared/empty-state"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"

export default function StudentPerksPage() {
  return (
    <PageContainer className="pb-28 lg:pb-10">
      <SectionHeading
        eyebrow="Student space"
        title="Discover campus perks"
        description="The student navigation and page shell are ready for the CampusPass and offers work."
      />
      <EmptyState
        title="Student services are not connected yet"
        description="No profile, eligibility, offers, or reward data is loaded in this design-system phase."
      />
    </PageContainer>
  )
}
