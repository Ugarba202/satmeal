"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import type { ReactNode } from "react"

import { AmountDisplay } from "@/components/shared/amount-display"
import { DemoNotice } from "@/components/shared/demo-notice"
import { demoMealCampaign } from "@/data/mock/fixtures"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"

export function MealCampaignDetail() {
  const router = useRouter()
  const { state, update } = useDemoWorkflow()
  const [quantity, setQuantity] = useState(1)
  const total = quantity * demoMealCampaign.unitPriceSats
  function continueToCheckout() {
    update({ selectedMealQuantity: quantity })
    router.push("/sponsor/checkout")
  }
  return <section className="mt-6 max-w-3xl rounded-xl border border-border bg-card p-5 sm:p-6"><DemoNotice>Price and capacity are sample values only. No sponsorship payment is requested.</DemoNotice><dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2"><Info label="Benefit" value={demoMealCampaign.mealName} /><Info label="Campus" value={demoMealCampaign.campusName} /><Info label="Vendor" value={demoMealCampaign.vendorName} /><Info label="Funding source" value="Sponsor funded · demo" /><Info label="Sample unit amount" value={<AmountDisplay sats={demoMealCampaign.unitPriceSats} />} /><Info label="Sample capacity" value={`${demoMealCampaign.maxDemoQuantity} meal units`} /></dl><label className="mt-5 grid max-w-xs gap-1.5 text-sm font-medium">Quantity (1–{demoMealCampaign.maxDemoQuantity})<input className="h-11 rounded-lg border border-input bg-background px-3" disabled={state.sponsorshipPayment === "settled_simulated"} max={demoMealCampaign.maxDemoQuantity} min={1} onChange={(event) => setQuantity(Math.max(1, Math.min(demoMealCampaign.maxDemoQuantity, Number(event.target.value) || 1)))} type="number" value={quantity} /></label><div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4"><div><p className="text-xs text-muted-foreground">Sample total</p><AmountDisplay className="mt-1 block text-xl font-semibold" sats={total} /></div><button className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50" disabled={state.sponsorshipPayment === "settled_simulated"} onClick={continueToCheckout}>{state.sponsorshipPayment === "settled_simulated" ? "Demo capacity already funded" : "Continue to demo checkout"}</button></div><p className="mt-4 text-xs leading-5 text-muted-foreground">A connected service would reserve capacity before invoice creation, verify settlement independently, and issue exactly the funded number of meal entitlements.</p></section>
}

function Info({ label, value }: { label: string; value: ReactNode }) {
  return <div className="rounded-lg bg-muted p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div>
}
