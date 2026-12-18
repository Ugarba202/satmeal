"use client"

import Link from "next/link"
import { ArrowRight, CircleAlert, Utensils } from "lucide-react"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { claimDemoMeal } from "@/data/mock/demo-workflow-logic"
import { demoMealCampaign } from "@/data/mock/fixtures"

export default function StudentMealPage() {
  const { state, update } = useDemoWorkflow()
  const available = Math.max(0, state.mealsFunded - (state.mealClaimed || state.mealRedeemed ? 1 : 0))
  const claim = () => {
    const result = claimDemoMeal(state)
    update(result.state)
  }
  return <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12"><SectionHeading eyebrow="Sponsored Perks · SatsMeal" title="Sponsored meals" description="Students do not pay for a meal that has already been sponsored." /><div className="mt-5 max-w-3xl"><DemoNotice>Meal availability and claim statuses are browser-local simulation only. No student identity or voucher token is stored.</DemoNotice></div>{state.mealsFunded === 0 ? <section className="mt-6 rounded-xl border border-dashed border-border bg-card p-6"><CircleAlert className="text-warning" size={22} /><h2 className="mt-4 font-semibold">No available meals</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">No sample meal has been funded in this demo journey yet. The sponsor workspace can fund synthetic capacity for the walkthrough.</p><Link className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold" href="/sponsor/meals">Open sponsor demo <ArrowRight size={15} /></Link></section> : <section className="mt-6 max-w-3xl rounded-xl border border-border bg-card p-5"><div className="flex items-start gap-4"><span className="rounded-lg bg-secondary p-3 text-primary"><Utensils size={22} /></span><div className="flex-1"><h2 className="font-semibold">{demoMealCampaign.mealName}</h2><p className="mt-1 text-sm text-muted-foreground">{demoMealCampaign.vendorName} · {demoMealCampaign.campusName}</p><p className="mt-3 text-sm leading-6">{demoMealCampaign.description}</p><p className="mt-3 text-sm"><strong>{available}</strong> sample meals available</p>{state.mealClaimExpired && <p className="mt-3 rounded-lg bg-warning-surface p-3 text-sm text-warning">Your sample voucher expired. The funded meal returned to availability, but today&apos;s demo claim limit is used.</p>}{state.mealRedeemed && <p className="mt-3 rounded-lg bg-success-surface p-3 text-sm text-success">Meal handover marked redeemed · simulated.</p>}{state.mealClaimed ? <Link className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" href="/satsmeal/vouchers/demo-voucher">View my meal voucher <ArrowRight size={15} /></Link> : <button className="mt-4 min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50" disabled={available === 0 || state.mealClaimUsedToday} onClick={claim}>{state.mealClaimUsedToday ? "Daily demo claim limit used" : "Claim sponsored meal"}</button>}</div></div><p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">A future service will validate CampusPass, campus eligibility, claim limits, capacity, voucher expiry, and vendor access.</p></section>}</PageContainer>
}
