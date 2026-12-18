"use client"

import Link from "next/link"
import { AmountDisplay } from "@/components/shared/amount-display"
import { DemoNotice } from "@/components/shared/demo-notice"
import { DemoQrPreview } from "@/components/shared/demo-qr-preview"
import { StatusBadge } from "@/components/shared/status-badge"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { demoMealCampaign } from "@/data/mock/fixtures"

export function DemoSponsorshipCheckout() {
  const { state, update } = useDemoWorkflow()
  const totalSats = state.selectedMealQuantity * demoMealCampaign.unitPriceSats
  const settle = () => {
    if (state.sponsorshipPayment !== "settled_simulated") update({ sponsorshipPayment: "settled_simulated", mealsFunded: state.selectedMealQuantity })
  }
  const badge = state.sponsorshipPayment === "settled_simulated" ? "paid" : state.sponsorshipPayment === "failed" ? "failed" : state.sponsorshipPayment === "unknown" ? "unknown" : "pending"
  return <section className="mt-6 max-w-3xl rounded-xl border border-border bg-card p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">Sponsorship summary</h2><p className="mt-1 text-sm text-muted-foreground">{demoMealCampaign.mealName} · {demoMealCampaign.vendorName}</p></div><StatusBadge status={badge} label={state.sponsorshipPayment === "settled_simulated" ? "Settled · simulated" : state.sponsorshipPayment === "pending" ? "Pending" : `${state.sponsorshipPayment} · simulated`} /></div><dl className="mt-5 grid gap-3 rounded-lg bg-muted p-4 text-sm sm:grid-cols-3"><Info label="Quantity" value={`${state.selectedMealQuantity} meals`} /><Info label="Sample unit amount" value={<AmountDisplay sats={demoMealCampaign.unitPriceSats} />} /><Info label="Sample total" value={<AmountDisplay sats={totalSats} />} /></dl><div className="mt-5 flex flex-col items-center gap-4 rounded-lg border border-dashed border-border p-4 sm:flex-row sm:items-center"><DemoQrPreview /><p className="max-w-md text-sm leading-6 text-muted-foreground">This visual QR contains only a fixed “not redeemable” demo notice. It is not an invoice and cannot be used to pay.</p></div><div className="mt-5"><DemoNotice>Settlement buttons alter only browser demo state. A real sponsorship requires independent provider verification before any meal availability changes.</DemoNotice></div>{state.sponsorshipPayment !== "settled_simulated" && <div className="mt-4 flex flex-wrap gap-2"><button className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" onClick={settle}>Simulate settlement</button><button className="min-h-11 rounded-lg border border-border px-4 text-sm" onClick={() => update({ sponsorshipPayment: "pending", mealsFunded: 0 })}>Pending</button><button className="min-h-11 rounded-lg border border-border px-4 text-sm" onClick={() => update({ sponsorshipPayment: "failed", mealsFunded: 0 })}>Failed · simulated</button><button className="min-h-11 rounded-lg border border-border px-4 text-sm" onClick={() => update({ sponsorshipPayment: "unknown", mealsFunded: 0 })}>Unknown · simulated</button></div>}{state.sponsorshipPayment === "unknown" && <p className="mt-3 rounded-lg bg-warning-surface p-3 text-sm text-warning">Unknown is not settled. No meal entitlement is funded; reconcile before retry.</p>}{state.sponsorshipPayment === "settled_simulated" && <div className="mt-5 border-t border-border pt-4"><p className="font-semibold">Sample meal capacity funded · simulated</p><p className="mt-1 text-sm text-muted-foreground">{state.mealsFunded} demo meals are now available to the student experience.</p><Link className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" href="/satsmeal/student">Open student meal view</Link></div>}</section>
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value}</p></div>
}
