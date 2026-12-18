"use client"

import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"

import { useDemoWorkflow } from "@/data/mock/demo-workflow"

export function OfferCheckoutLink({ offerId }: { offerId: string }) {
  const router = useRouter()
  const { state, update } = useDemoWorkflow()
  const canStartPurchase = state.payment === "pending" && !state.offerFulfilled && state.payout === "not_requested"
  return <div className="mt-5"><button className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50" disabled={!canStartPurchase} onClick={() => { update({ selectedOfferId: offerId }); router.push("/perks/checkout/demo-purchase") }}>Continue to demo checkout <ArrowRight size={16} /></button>{!canStartPurchase && <p className="mt-2 text-xs leading-5 text-muted-foreground">This demo purchase already has a status. Reset the demo before beginning a new sample purchase.</p>}</div>
}
