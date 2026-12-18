"use client"

import Link from "next/link"
import { ArrowLeft, Clock3, Utensils } from "lucide-react"

import { DemoNotice } from "@/components/shared/demo-notice"
import { DemoQrPreview } from "@/components/shared/demo-qr-preview"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { StatusBadge } from "@/components/shared/status-badge"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { expireDemoMealClaim } from "@/data/mock/demo-workflow-logic"
import { demoMealCampaign } from "@/data/mock/fixtures"

export function MealVoucherDemo() {
  const { state, update } = useDemoWorkflow()
  const status = state.mealRedeemed ? "redeemed" : state.mealClaimExpired ? "expired" : state.mealClaimed ? "verified" : "pending"
  return <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12"><Link className="inline-flex min-h-10 items-center gap-2 text-sm text-muted-foreground" href="/satsmeal/student"><ArrowLeft size={16} /> Back to meals</Link><div className="mt-4"><SectionHeading eyebrow="SatsMeal voucher" title="Your sponsored meal" description="The sponsor has already covered the meal in this demonstration." /></div><div className="mt-5 max-w-3xl"><DemoNotice>QR payload is fixed demo text only, not a voucher credential. It cannot be redeemed.</DemoNotice></div><section className="mt-6 grid max-w-3xl gap-5 rounded-xl border border-border bg-card p-5 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="flex items-center gap-2 text-sm font-semibold"><Utensils size={17} className="text-primary" />{demoMealCampaign.mealName}</p><p className="mt-2 text-sm text-muted-foreground">{demoMealCampaign.vendorName} · {demoMealCampaign.campusName}</p><div className="mt-4"><StatusBadge status={status} label={state.mealRedeemed ? "Redeemed · simulated" : state.mealClaimExpired ? "Expired · simulated" : state.mealClaimed ? "Claimed · simulated" : "Not claimed"} /></div><p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><Clock3 size={14} />Demo expiry policy: 30 minutes after claim; no active countdown.</p></div><DemoQrPreview /></section><div className="mt-4 flex flex-wrap gap-2">{state.mealClaimed && <button className="min-h-11 rounded-lg border border-border px-4 text-sm font-medium" onClick={() => update(expireDemoMealClaim(state).state)}>Simulate expiry</button>}<Link className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" href="/satsmeal/vendor">Open vendor redemption demo</Link></div>{!state.mealClaimed && <p className="mt-4 text-sm text-muted-foreground">No active voucher exists. Claim an available meal from the student meal page first.</p>}</PageContainer>
}
