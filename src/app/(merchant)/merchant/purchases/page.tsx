"use client"

import Link from "next/link"

import { AmountDisplay } from "@/components/shared/amount-display"
import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { StatusBadge } from "@/components/shared/status-badge"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { demoMerchant, demoOffer, demoPurchase } from "@/data/mock/fixtures"

export default function MerchantPurchasesPage() {
  const { state } = useDemoWorkflow()
  const paymentStatus = state.payment === "paid_simulated" ? "paid" : state.payment === "pending" ? "pending" : state.payment === "failed" ? "failed" : state.payment === "expired" ? "expired" : "unknown"
  const fulfillmentStatus = state.offerFulfilled ? "completed" : "pending"
  return <PageContainer className="pb-10 pt-8 lg:pt-12"><SectionHeading eyebrow="Purchases" title="Purchase history" description="Merchant payment state and fulfilment state stay distinct." /><div className="mt-5 max-w-3xl"><DemoNotice>One synthetic purchase example · No real invoice, student identity or order exists.</DemoNotice></div><div className="mt-6 flex flex-wrap gap-2" aria-label="Purchase filters"><button className="min-h-10 rounded-full bg-primary px-4 text-sm text-primary-foreground">All statuses</button><button className="min-h-10 rounded-full border border-border px-4 text-sm">Payment pending</button><button className="min-h-10 rounded-full border border-border px-4 text-sm">Fulfilment complete</button></div><article className="mt-4 rounded-xl border border-border bg-card p-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><h2 className="font-semibold">{demoOffer.title}</h2><p className="mt-1 text-sm text-muted-foreground">{demoMerchant.name} · Synthetic example</p><p className="mt-3 text-sm">Amount due: <AmountDisplay sats={demoPurchase.amountDueSats} /></p></div><div className="grid gap-3 sm:grid-cols-2"><div><p className="mb-1 text-xs text-muted-foreground">Payment</p><StatusBadge status={paymentStatus} label={state.payment === "paid_simulated" ? "Paid · simulated" : paymentStatus} /></div><div><p className="mb-1 text-xs text-muted-foreground">Fulfilment</p><StatusBadge status={fulfillmentStatus} label={state.offerFulfilled ? "Completed · simulated" : "Pending"} /></div></div></div><Link className="mt-5 inline-flex min-h-10 items-center rounded-lg border border-border px-3 text-sm font-medium" href="/merchant/redemptions">Open fulfilment view</Link></article></PageContainer>
}
