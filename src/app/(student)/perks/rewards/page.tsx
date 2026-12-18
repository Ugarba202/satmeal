"use client"

import Link from "next/link"
import { ArrowRight, CircleDollarSign } from "lucide-react"

import { AmountDisplay } from "@/components/shared/amount-display"
import { DemoNotice } from "@/components/shared/demo-notice"
import { EmptyState } from "@/components/shared/empty-state"
import { PageContainer } from "@/components/shared/page-container"
import { RewardSummaryCard } from "@/components/shared/reward-summary-card"
import { SectionHeading } from "@/components/shared/section-heading"
import { StatusBadge } from "@/components/shared/status-badge"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { getDemoRewardSummary } from "@/data/mock/demo-workflow-logic"
import { demoMerchant, demoOffer } from "@/data/mock/fixtures"
import { DemoGuide } from "@/components/shared/demo-guide"

const rewardStatus = {
  not_requested: "earned" as const,
  pending_simulated: "reserved_for_payout" as const,
  paid_simulated: "paid" as const,
  failed: "earned" as const,
  unknown: "payout_unknown" as const,
}

export default function StudentRewardsPage() {
  const { state } = useDemoWorkflow()
  const summary = getDemoRewardSummary(state)
  return <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12"><SectionHeading eyebrow="Sats Cashback" title="Rewards ledger" description="Earned rewards are entitlements. They are not a wallet balance; payout has its own status." /><div className="mt-5 max-w-3xl"><DemoNotice>Mock reward workflow · No sats have been paid to a wallet.</DemoNotice></div><div className="mt-6 max-w-3xl"><DemoGuide /></div><div className="mt-5 max-w-3xl"><RewardSummaryCard summary={summary} /></div>{state.offerFulfilled && state.earnedRewardSats > 0 ? <article className="mt-5 flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center"><span className="self-start rounded-lg bg-warning-surface p-2.5 text-warning"><CircleDollarSign size={20} /></span><div className="min-w-0 flex-1"><h2 className="font-semibold">Purchase reward entitlement</h2><p className="mt-1 text-sm text-muted-foreground">{demoMerchant.name} · {demoOffer.title}</p><p className="mt-2 text-sm">Reward entitlement: <AmountDisplay sats={state.earnedRewardSats} /></p><p className="mt-1 text-xs text-muted-foreground">Synthetic reward unlocked after simulated fulfilment.</p></div><div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end"><StatusBadge status={rewardStatus[state.payout]} label={state.payout === "not_requested" || state.payout === "failed" ? "Earned · simulated" : state.payout === "pending_simulated" ? "Pending · simulated" : state.payout === "paid_simulated" ? "Paid · simulated" : "Unknown · locked"} /><Link className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-primary" href="/perks/rewards/demo-reward">Details <ArrowRight size={15} /></Link></div></article> : <div className="mt-5"><EmptyState title="No claimable reward" description={state.offerFulfilled ? "This offer does not include cashback." : "Complete the shared demo purchase and merchant fulfilment flow to unlock any eligible sample reward."} action={state.offerFulfilled && state.earnedRewardSats === 0 ? undefined : <Link className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" href="/perks/offers">Explore deals</Link>} /></div>}<div className="mt-5">{summary.availableSats > 0 ? <Link className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" href="/perks/rewards/claim">Claim one reward <ArrowRight size={16} /></Link> : state.payout === "unknown" ? <p className="max-w-2xl rounded-lg bg-warning-surface p-3 text-sm leading-5 text-warning">Payout state is unknown in this demo. Keep this reward locked until an authorized service reconciles it.</p> : state.payout === "pending_simulated" ? <p className="text-sm text-muted-foreground">One payout attempt is pending; the full reward remains reserved.</p> : state.payout === "paid_simulated" ? <p className="text-sm text-muted-foreground">This demo marks the attempt paid for illustration only. It does not confirm a wallet payment.</p> : null}</div></PageContainer>
}
