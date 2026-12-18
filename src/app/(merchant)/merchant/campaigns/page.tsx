"use client"

import Link from "next/link"

import { AmountDisplay } from "@/components/shared/amount-display"
import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { demoMerchantCampaign } from "@/data/mock/fixtures"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"

export default function MerchantCampaignsPage() {
  const { state } = useDemoWorkflow()
  const reserved = state.offerFulfilled || state.payment === "failed" || state.payment === "expired" ? 0 : demoMerchantCampaign.rewardReservedSats
  const spent = state.offerFulfilled ? state.earnedRewardSats : demoMerchantCampaign.rewardSpentSats
  const remaining = Math.max(0, demoMerchantCampaign.budgetTotalSats - reserved - spent)
  return <PageContainer className="pb-10 pt-8 lg:pt-12"><SectionHeading eyebrow="Sats Cashback" title="Reward campaign budget" description="Reserved, spent and remaining amounts are shown separately." /><div className="mt-5 max-w-3xl"><DemoNotice>Budget values are synthetic. No campaign funds have been deposited or reserved.</DemoNotice></div><article className="mt-6 max-w-3xl rounded-xl border border-border bg-card p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">{demoMerchantCampaign.title}</h2><p className="mt-1 text-sm text-muted-foreground">Status: active demo record</p></div><Link className="inline-flex min-h-10 items-center rounded-lg border border-border px-3 text-sm" href="/merchant/campaigns/new">Create campaign</Link></div><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["Total", demoMerchantCampaign.budgetTotalSats], ["Reserved", reserved], ["Spent", spent], ["Remaining", remaining]].map(([label, sats]) => <div className="rounded-lg bg-muted p-3" key={label}><p className="text-xs text-muted-foreground">{label as string}</p><AmountDisplay className="mt-1 block font-semibold" sats={sats as number} /></div>)}</div><div className="mt-5 h-2 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${spent} of ${demoMerchantCampaign.budgetTotalSats} demo sats spent`}><div className="h-full bg-primary" style={{ width: `${(spent / demoMerchantCampaign.budgetTotalSats) * 100}%` }} /></div><p className="mt-2 text-xs text-muted-foreground">Reward eligibility follows the shared demo purchase and fulfilment state. It is not a wallet balance.</p></article></PageContainer>
}
