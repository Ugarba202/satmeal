"use client"

import Link from "next/link"
import { ArrowRight, ClipboardCheck, Tags, WalletCards } from "lucide-react"

import { AmountDisplay } from "@/components/shared/amount-display"
import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { demoMerchantCampaign, demoOffers, demoOffer, getDemoMerchant, SYNTHETIC_FIXTURE_LABEL } from "@/data/mock/fixtures"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { StatusBadge } from "@/components/shared/status-badge"

export default function MerchantPage() {
  const { state } = useDemoWorkflow()
  const offer = demoOffers.find((item) => item.id === state.selectedOfferId) ?? demoOffer
  const merchant = getDemoMerchant(offer.merchantId)
  return (
    <PageContainer className="pb-10 pt-8 lg:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4"><SectionHeading eyebrow="Merchant overview" title={merchant.name} description="Campus activity and offer management preview." /><Link className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" href="/merchant/offers/new">Create offer <ArrowRight size={16} /></Link></div>
      <div className="mt-5 max-w-3xl"><DemoNotice>{SYNTHETIC_FIXTURE_LABEL}. Metrics are examples, not merchant records.</DemoNotice></div>
      <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Demo merchant summary">
        {[["Offer examples", `${demoOffers.length}`], ["Demo purchase", state.payment === "paid_simulated" ? "Paid · simulated" : "Pending"], ["Cashback budget", `${demoMerchantCampaign.budgetTotalSats} sats · demo`], ["Reward after fulfilment", state.offerFulfilled && state.earnedRewardSats > 0 ? `${state.earnedRewardSats} sats · earned demo` : "Not earned"]].map(([label, value]) => <article className="rounded-xl border border-border bg-card p-4" key={label}><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 font-semibold">{value}</p></article>)}
      </section>
      <section className="mt-8 grid gap-4 lg:grid-cols-2">
        <Link className="rounded-xl border border-border bg-card p-5 hover:border-primary" href="/merchant/offers"><div className="flex items-center justify-between"><Tags className="text-primary" size={20} /><ArrowRight className="text-muted-foreground" size={17} /></div><h2 className="mt-4 font-semibold">Offers and campaigns</h2><p className="mt-1 text-sm text-muted-foreground">Review drafts, pause examples and validate offer terms.</p></Link>
        <Link className="rounded-xl border border-border bg-card p-5 hover:border-primary" href="/merchant/redemptions"><div className="flex items-center justify-between"><ClipboardCheck className="text-primary" size={20} /><ArrowRight className="text-muted-foreground" size={17} /></div><h2 className="mt-4 font-semibold">Purchase fulfilment</h2><p className="mt-1 text-sm text-muted-foreground">Check demo payment state before confirming handover.</p><p className="mt-3 text-xs text-muted-foreground">Payment: <StatusBadge status={state.payment === "paid_simulated" ? "paid" : state.payment === "pending" ? "pending" : state.payment === "failed" ? "failed" : state.payment === "expired" ? "expired" : "unknown"} label={state.payment === "paid_simulated" ? "Paid · simulated" : state.payment} /></p></Link>
      </section>
      <section className="mt-8 rounded-xl border border-border bg-card p-5"><div className="flex items-center gap-3"><WalletCards aria-hidden="true" className="text-primary" size={19} /><h2 className="font-semibold">Recent demo purchase</h2></div><div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><div><p className="font-medium">{offer.title}</p><p className="mt-1 text-sm text-muted-foreground">Amount due: <AmountDisplay sats={offer.amountDueSats} /></p></div><StatusBadge status={state.offerFulfilled ? "completed" : state.payment === "paid_simulated" ? "paid" : "pending"} label={state.offerFulfilled ? "Completed · simulated" : state.payment === "paid_simulated" ? "Paid · simulated" : "Awaiting payment"} /></div></section>
    </PageContainer>
  )
}
