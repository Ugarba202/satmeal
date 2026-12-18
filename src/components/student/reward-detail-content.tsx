"use client"

import Link from "next/link"
import { AmountDisplay } from "@/components/shared/amount-display"
import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { demoOffers, getDemoMerchant } from "@/data/mock/fixtures"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"

export default function RewardDetailContent({ rewardId }: { rewardId: string }) {
  const { state } = useDemoWorkflow()
  const offer = demoOffers.find((item) => item.id === state.selectedOfferId) ?? demoOffers[0]
  if (rewardId !== "demo-reward" || !state.offerFulfilled || state.earnedRewardSats < 1) return <PageContainer className="pt-10"><SectionHeading eyebrow="Reward detail" title="No earned reward" description="This demo reward is available after eligible fulfilment." /><Link className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm" href="/perks/rewards">Back to rewards</Link></PageContainer>
  return <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12"><SectionHeading eyebrow="Reward detail" title="Campus purchase reward" description="A sample ledger entitlement tied to a single purchase fulfilment." /><div className="mt-5 max-w-2xl"><DemoNotice>Synthetic detail only. No Bitcoin payout is recorded.</DemoNotice></div><dl className="mt-6 max-w-2xl divide-y divide-border rounded-xl border border-border bg-card px-5"><Detail label="Source offer" value={offer.title} /><Detail label="Merchant" value={getDemoMerchant(offer.merchantId).name} /><Detail label="Reward amount" value={<AmountDisplay sats={state.earnedRewardSats} />} /><Detail label="Reward status" value="Earned · simulated" /><Detail label="Payout status" value={state.payout} /><Detail label="Eligibility" value="Payment and fulfilment demo states only" /></dl><Link className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm" href="/perks/rewards">Back to rewards</Link></PageContainer>
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="flex flex-col gap-1 py-4 sm:flex-row sm:justify-between"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="text-sm font-medium">{value}</dd></div>
}
