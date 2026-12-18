import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, Clock3, Store } from "lucide-react"

import { AmountDisplay } from "@/components/shared/amount-display"
import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { demoMerchant, demoOffer } from "@/data/mock/fixtures"
import { DemoRedemptionStatus } from "@/components/student/demo-redemption-status"
import { DemoGuide } from "@/components/shared/demo-guide"

export function generateStaticParams() {
  return [{ purchaseId: "demo-purchase" }]
}

export default async function PurchaseRedemptionPage({ params }: { params: Promise<{ purchaseId: string }> }) {
  const { purchaseId } = await params
  if (purchaseId !== "demo-purchase") notFound()
  return <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12"><SectionHeading eyebrow="Purchase fulfilment" title="Your demo purchase" description="Payment and merchant handover are shown as separate steps." /><div className="mt-5 max-w-3xl"><DemoNotice>No redeemable QR or token is issued by this prototype.</DemoNotice></div><div className="mt-5 max-w-3xl"><DemoGuide /></div><section className="mt-6 max-w-3xl rounded-xl border border-border bg-card p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">{demoOffer.title}</h2><p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><Store size={15} />{demoMerchant.name}</p></div><p className="font-semibold"><AmountDisplay sats={demoOffer.amountDueSats} /></p></div><p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><Clock3 size={14} />Voucher expiry would be set by a connected service. No expiry token is active.</p><DemoRedemptionStatus /><Link className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold" href="/merchant/redemptions">Open merchant fulfilment demo <ArrowRight size={16} /></Link></section></PageContainer>
}
