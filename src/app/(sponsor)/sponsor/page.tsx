"use client"

import Link from "next/link"
import { ArrowRight, Utensils } from "lucide-react"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { demoMealCampaign } from "@/data/mock/fixtures"

export default function SponsorPage() {
  const { state } = useDemoWorkflow()
  const funded = state.mealsFunded
  const redeemed = state.mealRedeemed ? 1 : 0
  const claimed = state.mealClaimed || state.mealRedeemed ? 1 : 0
  return <PageContainer className="flex-1 py-8 lg:py-12"><div className="flex flex-wrap items-end justify-between gap-4"><SectionHeading eyebrow="Sponsor workspace" title="Fund useful campus benefits" description="Select a synthetic campaign, review its details and follow aggregate status." /><Link className="inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-medium" href="/sponsor/settings">Sponsor profile</Link></div><div className="mt-5 max-w-3xl"><DemoNotice>Sponsor dashboard uses browser-local synthetic data. No funds are taken and no student identity is shown.</DemoNotice></div><section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[["Meals funded", funded], ["Available", Math.max(0, funded - claimed)], ["Claimed", claimed], ["Vendor handovers", redeemed]].map(([label, value]) => <article className="rounded-xl border border-border bg-card p-4" key={label}><p className="text-sm text-muted-foreground">{label as string}</p><p className="mt-2 text-2xl font-semibold tabular-nums">{value as number}</p></article>)}</section><Link className="mt-6 block max-w-3xl rounded-xl border border-border bg-card p-5 hover:border-primary" href="/sponsor/meals"><span className="flex items-center justify-between"><Utensils className="text-primary" size={21} /><ArrowRight className="text-muted-foreground" size={17} /></span><h2 className="mt-4 font-semibold">{demoMealCampaign.title}</h2><p className="mt-1 text-sm text-muted-foreground">{demoMealCampaign.mealName} · {demoMealCampaign.vendorName} · {demoMealCampaign.campusName}</p><span className="mt-3 inline-block text-sm font-medium text-primary">Explore meal campaigns</span></Link><p className="mt-6 max-w-3xl text-xs leading-5 text-muted-foreground">Recorded handover is a vendor confirmation in the demonstration; it is not independent proof that a meal was consumed.</p></PageContainer>
}
