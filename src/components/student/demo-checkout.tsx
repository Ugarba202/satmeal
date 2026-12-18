"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { useDemoWorkflow, type DemoPaymentState } from "@/data/mock/demo-workflow"
import { DemoNotice } from "@/components/shared/demo-notice"
import { StatusBadge } from "@/components/shared/status-badge"

const labels: Record<DemoPaymentState, string> = {
  pending: "pending",
  paid_simulated: "paid · simulated",
  failed: "failed · simulated",
  expired: "expired · simulated",
  unknown: "unknown · simulated",
}

const otherStates: Array<{ value: DemoPaymentState; label: string }> = [
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "expired", label: "Expired" },
  { value: "unknown", label: "Unknown" },
]

export function DemoCheckout() {
  const { state, update } = useDemoWorkflow()
  const setState = (payment: DemoPaymentState) => update({ payment, offerFulfilled: payment === "paid_simulated" ? state.offerFulfilled : false })
  const badge = state.payment === "paid_simulated" ? "paid" : state.payment === "pending" ? "pending" : state.payment === "failed" ? "failed" : state.payment === "expired" ? "expired" : "unknown"
  const isPaid = state.payment === "paid_simulated"

  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Pay with Lightning</h2>
          <p className="mt-1 text-sm text-muted-foreground">In the real app, a merchant invoice appears here and the server verifies settlement. In this demo, use the one button below.</p>
        </div>
        <StatusBadge status={badge} label={labels[state.payment]} />
      </div>
      <div className="mt-5 rounded-lg border border-dashed border-border bg-muted/60 p-5 text-center">
        <p className="font-medium">Lightning invoice preview</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-5 text-muted-foreground">No invoice or QR is generated. A connected checkout must provide a real invoice and independently verified status.</p>
      </div>
      <div className="mt-5"><DemoNotice>Simulated only — “paid · simulated” does not mean a payment settled or money moved.</DemoNotice></div>

      {!isPaid ? (
        <div className="mt-5">
          <button className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90" onClick={() => setState("paid_simulated")}>
            Simulate paid <ArrowRight size={16} aria-hidden="true" />
          </button>
          <p className="mt-2 text-center text-xs text-muted-foreground">This stands in for the student paying the invoice in their wallet.</p>
        </div>
      ) : (
        <div className="mt-5 border-t border-border pt-4">
          <p aria-live="polite" className="text-sm font-semibold text-success">Payment marked paid · simulated — next, the merchant hands over the printing.</p>
          <Link className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90" href="/perks/redeem/demo-purchase">
            Continue to demo fulfilment <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      )}

      {state.payment === "unknown" && <p aria-live="polite" className="mt-4 rounded-lg bg-warning-surface p-3 text-sm leading-5 text-warning">Unknown is not success. In a real system, keep the purchase reserved and reconcile before retrying.</p>}

      <details className="mt-5 border-t border-border pt-3">
        <summary className="min-h-10 cursor-pointer text-xs font-medium text-muted-foreground">Demo only: try other payment states (pending / failed / expired / unknown)</summary>
        <div className="mt-3 flex flex-wrap gap-2">
          {otherStates.map(({ value, label }) => (
            <button key={value} aria-pressed={state.payment === value} className={`min-h-10 rounded-lg px-3 text-sm font-medium ${state.payment === value ? "bg-primary text-primary-foreground" : "border border-border"}`} onClick={() => setState(value)}>{label}</button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Judges: you only need “Simulate paid” for the main demo. These show how each state is labelled honestly.</p>
      </details>
    </section>
  )
}
