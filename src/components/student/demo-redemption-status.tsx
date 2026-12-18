"use client"

import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { StatusBadge } from "@/components/shared/status-badge"

export function DemoRedemptionStatus() {
  const { state } = useDemoWorkflow()
  const paymentStatus = state.payment === "paid_simulated" ? "paid" : state.payment === "pending" ? "pending" : state.payment === "failed" ? "failed" : state.payment === "expired" ? "expired" : "unknown"
  const fulfillmentStatus = state.offerFulfilled ? "completed" : "pending"
  return <div className="mt-5 grid gap-3 border-t border-border pt-4 sm:grid-cols-2"><div className="rounded-lg bg-muted p-3"><p className="text-xs text-muted-foreground">Payment</p><div className="mt-2"><StatusBadge status={paymentStatus} label={state.payment === "paid_simulated" ? "Paid · simulated" : paymentStatus} /></div></div><div className="rounded-lg bg-muted p-3"><p className="text-xs text-muted-foreground">Merchant fulfilment</p><div className="mt-2"><StatusBadge status={fulfillmentStatus} label={state.offerFulfilled ? "Completed · simulated" : "Not confirmed"} /></div></div></div>
}
