"use client"

import Link from "next/link"
import { ArrowRight, BadgeCheck, Clock3, History, Utensils } from "lucide-react"

import { MerchantOfferCard } from "@/components/shared/merchant-offer-card"
import { PageContainer } from "@/components/shared/page-container"
import { RewardSummaryCard } from "@/components/shared/reward-summary-card"
import { SectionHeading } from "@/components/shared/section-heading"
import { DemoNotice } from "@/components/shared/demo-notice"
import { demoCampus, demoOffers, demoStudent, getDemoMerchant } from "@/data/mock/fixtures"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { getDemoRewardSummary } from "@/data/mock/demo-workflow-logic"
import { DemoResetButton } from "@/components/shared/demo-reset-button"
import { DemoGuide } from "@/components/shared/demo-guide"

export default function StudentPerksPage() {
  const { state } = useDemoWorkflow()
  const rewardSummary = getDemoRewardSummary(state)
  return (
    <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><SectionHeading eyebrow="Student space" title={`Good morning, ${demoStudent.displayName}`} description={`${demoCampus.name} · ${demoCampus.city}, ${demoCampus.state}`} /><div className="flex items-center gap-2 self-start"><span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">Synthetic demo</span><DemoResetButton /></div></div>
      <div className="mt-6 max-w-3xl"><DemoNotice>Synthetic demo data — not live. These examples are not live student or merchant records.</DemoNotice></div>
      <div className="mt-6"><DemoGuide /></div>
      <section aria-label="Membership and rewards" className="mt-7 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col justify-between gap-5 rounded-xl bg-primary p-5 text-primary-foreground sm:flex-row sm:items-center sm:p-6"><div><p className="text-sm text-primary-foreground/75">CampusPass</p><h2 className="mt-2 text-xl font-semibold">Membership verified · demo</h2><p className="mt-1 text-sm text-primary-foreground/80">{demoCampus.name}</p></div><div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm"><BadgeCheck size={18} /> Approved sample</div><Link className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline" href="/perks/campus-pass">Membership details <ArrowRight size={15} /></Link></div>
        <RewardSummaryCard summary={rewardSummary} />
      </section>
      <section className="mt-10"><div className="flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-primary">Picked for your campus</p><h2 className="mt-1 text-xl font-semibold">Campus deals</h2></div><Link className="text-sm font-semibold text-primary" href="/perks/offers">Browse all</Link></div><div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{demoOffers.slice(0, 3).map((offer) => <MerchantOfferCard campusName={`${demoCampus.name} · demo`} key={offer.id} merchantName={getDemoMerchant(offer.merchantId).name} offer={offer} />)}</div></section>
      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <Link className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-5 hover:border-primary" href="/satsmeal/student"><div className="flex items-center gap-3"><span className="rounded-lg bg-secondary p-2.5 text-primary"><Utensils size={20} /></span><div><h2 className="font-semibold">Sponsored meals</h2><p className="mt-1 text-sm text-muted-foreground">See synthetic SatsMeal availability</p></div></div><ArrowRight className="text-muted-foreground" size={18} /></Link>
        <Link className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-5 hover:border-primary" href="/perks/activity"><div className="flex items-center gap-3"><span className="rounded-lg bg-secondary p-2.5 text-primary"><History size={20} /></span><div><h2 className="font-semibold">Recent activity</h2><p className="mt-1 text-sm text-muted-foreground">Purchases, rewards and benefits</p></div></div><ArrowRight className="text-muted-foreground" size={18} /></Link>
      </section>
      <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><Clock3 size={14} /> Activity and reward status examples are not connected to a service.</p>
    </PageContainer>
  )
}
