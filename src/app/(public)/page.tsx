import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"

export default function HomePage() {
  return (
    <PageContainer className="flex flex-col justify-center py-16 sm:py-24">
      <SectionHeading
        eyebrow="Campus benefits"
        title="Everyday benefits for campus life."
        description="A shared foundation for student offers and sponsored essentials. SatsMeal remains part of the SatsPerks experience."
      />
      <p className="max-w-2xl border-l-2 border-bitcoin pl-4 text-sm leading-6 text-muted-foreground">
        SatsPerks is a prototype. No accounts, live offers, payments, rewards, or
        sponsor campaigns are connected.
      </p>
    </PageContainer>
  )
}
