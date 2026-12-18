"use client"

import { AmountDisplay } from "@/components/shared/amount-display"
import { DemoNotice } from "@/components/shared/demo-notice"
import { DemoCheckout } from "@/components/student/demo-checkout"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { demoOffer, demoOffers, getDemoMerchant } from "@/data/mock/fixtures"
import { DemoGuide } from "@/components/shared/demo-guide"

export function CheckoutContent() {
  const { state } = useDemoWorkflow()
  const offer = demoOffers.find((item) => item.id === state.selectedOfferId) ?? demoOffer
  const merchant = getDemoMerchant(offer.merchantId)
  return <><div className="mt-5 max-w-3xl"><DemoNotice>Mock checkout only · No invoice, wallet connection or payment is used.</DemoNotice></div><div className="mt-5"><DemoGuide /></div><div className="mt-6 grid gap-5 lg:grid-cols-[1fr_350px]"><section className="rounded-xl border border-border bg-card p-5"><h2 className="font-semibold">Order summary</h2><p className="mt-1 text-sm text-muted-foreground">{offer.title} · {merchant.name}</p><dl className="mt-5 space-y-3 border-t border-border pt-4 text-sm"><div className="flex justify-between text-muted-foreground"><dt>Amount due</dt><dd><AmountDisplay sats={offer.amountDueSats} /></dd></div><div className="flex justify-between text-muted-foreground"><dt>Potential cashback</dt><dd><AmountDisplay sats={offer.cashbackSats} /></dd></div><div className="flex justify-between text-muted-foreground"><dt>Payment method</dt><dd>Lightning · future integration</dd></div></dl><p className="mt-5 text-xs leading-5 text-muted-foreground">Cashback is not earned from a browser success screen. Eligibility requires verified payment and merchant fulfilment in a connected service.</p></section><DemoCheckout /></div></>
}
