import { notFound } from "next/navigation"

import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { MealCampaignDetail } from "@/components/sponsor/meal-campaign-detail"
import { demoMealCampaign } from "@/data/mock/fixtures"

export function generateStaticParams() {
  return [{ campaignId: demoMealCampaign.id }]
}

export default async function SponsorMealCampaignPage({ params }: { params: Promise<{ campaignId: string }> }) {
  const { campaignId } = await params
  if (campaignId !== demoMealCampaign.id) notFound()
  return <PageContainer className="flex-1 py-8 lg:py-12"><SectionHeading eyebrow="Campaign details" title={demoMealCampaign.title} description={demoMealCampaign.description} /><MealCampaignDetail /></PageContainer>
}
