import { ClipboardCheck } from "lucide-react"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { FulfillmentPanel } from "@/components/merchant/fulfillment-panel"

export default function MerchantRedemptionsPage() {
  return <PageContainer className="pb-10 pt-8 lg:pt-12"><SectionHeading eyebrow="Merchant fulfilment" title="Purchases and redemptions" description="Payment and handover must be checked as separate events." /><div className="mt-5 max-w-3xl"><DemoNotice>No actual QR validation or merchant authorization occurs in this demo.</DemoNotice></div><div className="mt-7 flex items-center gap-3 rounded-xl border border-border bg-card p-4"><ClipboardCheck className="text-primary" size={20} /><div><p className="font-semibold">Student printing offer · demo</p><p className="mt-1 text-sm text-muted-foreground">A synthetic purchase for the shared journey.</p></div></div><FulfillmentPanel /></PageContainer>
}
