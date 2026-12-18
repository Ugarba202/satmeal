import Link from "next/link"
import { ArrowRight, Utensils } from "lucide-react"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { demoMealCampaign } from "@/data/mock/fixtures"

export default function SponsorMealsPage() {
  return <PageContainer className="flex-1 py-8 lg:py-12"><SectionHeading eyebrow="Sponsored Perks" title="Meal sponsorship campaigns" description="Review meal, campus and vendor details before choosing a sample quantity." /><div className="mt-5 max-w-3xl"><DemoNotice>Campaign and funding values are synthetic examples and do not correspond to a live vendor.</DemoNotice></div><Link className="mt-6 block max-w-3xl rounded-xl border border-border bg-card p-5 hover:border-primary" href={`/sponsor/meals/${demoMealCampaign.id}`}><div className="flex items-start justify-between"><Utensils className="text-primary" size={21} /><ArrowRight className="text-muted-foreground" size={17} /></div><h2 className="mt-4 font-semibold">{demoMealCampaign.title}</h2><p className="mt-1 text-sm text-muted-foreground">{demoMealCampaign.mealName} · {demoMealCampaign.vendorName} · {demoMealCampaign.campusName}</p><p className="mt-3 text-sm">Demo sponsorship unit: {demoMealCampaign.unitPriceSats} sats · not a live price</p><span className="mt-4 inline-block text-sm font-semibold text-primary">View campaign</span></Link></PageContainer>
}
