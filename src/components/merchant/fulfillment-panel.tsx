"use client"

import Link from "next/link"
import { FormEvent, useState } from "react"
import { AlertCircle, Camera, Check, RotateCcw } from "lucide-react"

import { DemoNotice } from "@/components/shared/demo-notice"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { confirmDemoOfferFulfillment } from "@/data/mock/demo-workflow-logic"
import { demoOffers } from "@/data/mock/fixtures"
import { DemoGuide } from "@/components/shared/demo-guide"

type Verification = "idle" | "valid" | "invalid" | "not_paid" | "expired" | "already_used" | "wrong_merchant"

export function FulfillmentPanel() {
  const { state, update } = useDemoWorkflow()
  const selectedOffer = demoOffers.find((offer) => offer.id === state.selectedOfferId) ?? demoOffers[0]
  const [code, setCode] = useState("")
  const [verification, setVerification] = useState<Verification>("idle")
  const [notice, setNotice] = useState("")
  const paymentVerified = state.payment === "paid_simulated"

  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalized = code.trim().toUpperCase()
    if (normalized !== "DEMO-ORDER") setVerification("invalid")
    else if (state.offerFulfilled) setVerification("already_used")
    else if (!paymentVerified) setVerification("not_paid")
    else setVerification("valid")
  }

  function confirmFulfillment() {
    const result = confirmDemoOfferFulfillment(state, selectedOffer.cashbackSats)
    update(result.state)
    setNotice(result.result === "completed" ? "Handover marked complete · simulated. The browser state is not authoritative." : result.result === "already_fulfilled" ? "This demo purchase was already fulfilled. Replayed fulfilment was rejected." : "Payment is not verified. Do not fulfil this purchase in a real workflow.")
    setVerification(result.result === "completed" ? "valid" : result.result === "already_fulfilled" ? "already_used" : "not_paid")
  }

  const verificationLabel = {
    idle: "Not checked",
    valid: "Valid demo order · simulated",
    invalid: "Invalid code · simulated",
    not_paid: "Payment not verified",
    expired: "Expired · simulated",
    already_used: "Already fulfilled · replay rejected",
    wrong_merchant: "Wrong merchant · simulated",
  }[verification]

  return <><div className="mt-6"><DemoGuide /></div><section className="mt-5 grid gap-5 lg:grid-cols-[1fr_0.8fr]">
    <div className="rounded-xl border border-border bg-card p-5"><div className="flex items-center gap-3"><Camera className="text-primary" size={20} /><div><h2 className="font-semibold">Verify demo purchase</h2><p className="text-sm text-muted-foreground">Camera scanning is not connected; manual fallback remains available.</p></div></div><DemoNotice>Use DEMO-ORDER for this sample only. It is a non-secret label and cannot redeem a real purchase.</DemoNotice><form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={verify}><label className="sr-only" htmlFor="demo-order-code">Manual demo order code</label><input autoComplete="off" className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm" id="demo-order-code" onChange={(event) => setCode(event.target.value)} placeholder="Enter demo order code" value={code} /><Button className="min-h-11" type="submit">Verify</Button><button className="min-h-11 rounded-lg border border-dashed border-primary px-3 text-sm font-medium text-primary" onClick={() => setCode("DEMO-ORDER")} type="button">Tap to fill demo code</button></form><p className="mt-3 text-xs text-muted-foreground">Real QR scanning and server-side merchant authorization are not implemented.</p><div aria-live="polite" className="mt-4 flex items-center gap-2 text-sm"><StatusBadge status={verification === "valid" ? "verified" : verification === "invalid" || verification === "wrong_merchant" ? "failed" : verification === "not_paid" ? "pending" : verification === "already_used" ? "redeemed" : "unknown"} label={verificationLabel} /></div></div>
    <div className="rounded-xl border border-border bg-card p-5"><h2 className="font-semibold">Confirm handover</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Confirm only when the demo order is marked paid and the sample service has been handed over.</p><div className="mt-4 rounded-lg bg-muted p-3 text-sm"><p>Payment: <strong>{paymentVerified ? "Paid · simulated" : state.payment === "unknown" ? "Unknown" : state.payment}</strong></p><p className="mt-1">Fulfilment: <strong>{state.offerFulfilled ? "Completed · simulated" : "Pending"}</strong></p></div>{notice && <p aria-live="polite" className="mt-3 rounded-lg bg-secondary p-3 text-sm leading-5">{notice}</p>}{!state.offerFulfilled ? <AlertDialog><AlertDialogTrigger render={<Button className="mt-4 min-h-11 w-full" disabled={!paymentVerified || verification !== "valid"}>Confirm demo handover</Button>} /><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Confirm sample fulfilment?</AlertDialogTitle><AlertDialogDescription>This updates only the mock UI state. It does not confirm a real payment or product handover.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Go back</AlertDialogCancel><AlertDialogAction onClick={confirmFulfillment}>Confirm demo handover</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog> : <Button className="mt-4 min-h-11 w-full" onClick={() => { const result = confirmDemoOfferFulfillment(state, selectedOffer.cashbackSats); update(result.state); setNotice("Replay rejected · simulated. No second reward is created."); setVerification("already_used") }} variant="outline"><RotateCcw size={16} /> Try replay · rejection demo</Button>}{state.offerFulfilled && <p className="mt-3 flex items-center gap-2 text-sm text-success"><Check size={16} />{state.earnedRewardSats > 0 ? "Reward entitlement unlocked · simulated, not paid." : "Purchase completed · this offer has no cashback reward."}</p>}{verification === "invalid" && <p className="mt-3 flex items-center gap-2 text-sm text-destructive"><AlertCircle size={15} />Code not recognized.</p>}{state.offerFulfilled && <div className="mt-4"><Link className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" href="/perks/rewards">Back to student rewards — cashback earned</Link></div>}</div>
  </section></>
}
