"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DemoNotice } from "@/components/shared/demo-notice"
import { StatusBadge } from "@/components/shared/status-badge"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { beginDemoPayout, resolveDemoPayout } from "@/data/mock/demo-workflow-logic"

export function DemoPayoutClaim() {
  const { state, update } = useDemoWorkflow()
  const [invoice, setInvoice] = useState("")
  const [message, setMessage] = useState("")
  const expected = `DEMO-INVOICE-${state.earnedRewardSats}-SATS`

  const submit = () => {
    if (state.earnedRewardSats < 1 || invoice.trim() !== expected) {
      setMessage("Enter the exact synthetic invoice label for an earned reward — or tap “Fill demo invoice” below.")
      return
    }
    const result = beginDemoPayout(state)
    update(result.state)
    setMessage(result.result === "submitted" ? "One synthetic payout attempt is pending · simulated." : "No payout attempt started; check the reward state.")
  }

  const resolve = (outcome: "paid_simulated" | "unknown" | "failed") => {
    const result = resolveDemoPayout(state, outcome)
    update(result.state)
    setMessage(outcome === "paid_simulated" ? "Payout marked paid · simulated (demo only — no sats moved)." : "Unknown remains locked pending reconciliation — do not retry blindly.")
  }

  const payoutBadge =
    state.payout === "paid_simulated" ? "paid" : state.payout === "pending_simulated" ? "pending" : state.payout === "unknown" ? "payout_unknown" : state.payout === "failed" ? "failed" : "earned"
  const payoutLabel =
    state.payout === "paid_simulated" ? "Paid · simulated" : state.payout === "pending_simulated" ? "Pending · simulated" : state.payout === "unknown" ? "Unknown · locked" : state.payout === "failed" ? "Failed · simulated" : "Earned · simulated"

  return (
    <section className="mt-6 max-w-2xl rounded-xl border border-border bg-card p-5">
      <DemoNotice>No invoice is decoded or sent. This field accepts only the synthetic label shown here; a real payout needs a verified Lightning invoice and an approved payout method.</DemoNotice>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">Eligible entitlement: <strong>{state.earnedRewardSats} sats</strong></p>
        <StatusBadge status={payoutBadge} label={payoutLabel} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Reward is earned only after verified payment + merchant fulfilment. Payout is a separate step with its own status.</p>

      {state.payout === "not_requested" && (
        <>
          <label className="mt-4 grid gap-2 text-sm font-medium">
            Non-routable demo invoice label
            <input aria-label="Non-routable demo invoice label" className="h-11 rounded-lg border border-input bg-background px-3" onChange={(event) => setInvoice(event.target.value)} value={invoice} placeholder={state.earnedRewardSats > 0 ? expected : "Earn a reward first"} />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="min-h-11 rounded-lg border border-dashed border-primary px-3 text-sm font-medium text-primary" disabled={state.earnedRewardSats < 1} onClick={() => setInvoice(expected)} type="button">Fill demo invoice</button>
            <Button className="min-h-11" disabled={state.earnedRewardSats < 1} onClick={submit}>Create demo payout attempt</Button>
          </div>
        </>
      )}

      {state.payout === "pending_simulated" && (
        <div className="mt-4 rounded-lg bg-muted p-4">
          <p className="text-sm font-medium">Payout attempt is pending · simulated. In a real system this waits for provider confirmation.</p>
          <p className="mt-1 text-xs text-muted-foreground">Demo controls — pick the happy path to finish, or “unknown” to show why we never blind-retry:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button className="min-h-11" onClick={() => resolve("paid_simulated")}>Mark paid · simulated</Button>
            <button className="min-h-11 rounded-lg border border-border px-3 text-sm font-medium" onClick={() => resolve("unknown")} type="button">Mark unknown · locked</button>
          </div>
        </div>
      )}

      {state.payout === "unknown" && <p role="alert" className="mt-4 rounded-lg bg-warning-surface p-3 text-sm text-warning">Unknown remains locked pending reconciliation. The reward stays reserved — never blindly retry an ambiguous payout.</p>}
      {state.payout === "paid_simulated" && (
        <div className="mt-4 rounded-lg bg-success-surface p-4">
          <p className="text-sm font-semibold text-success">Cashback paid · simulated. Demo complete — no real sats moved.</p>
          <Link className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" href="/perks/rewards">View rewards ledger <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      )}

      {message && <p aria-live="polite" className="mt-3 text-sm">{message}</p>}
    </section>
  )
}
