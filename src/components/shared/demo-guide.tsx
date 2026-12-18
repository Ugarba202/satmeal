"use client"

import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { getDemoGuideStep } from "@/data/mock/demo-workflow-logic"

const steps = ["Find a deal", "Pay (simulated)", "Merchant hands over", "Earn cashback"] as const

/**
 * Judge-facing stepper for the single guided demo journey.
 * One primary next action at a time; derived from shared mock state so it
 * stays correct across the student and merchant workspaces.
 */
export function DemoGuide() {
  const { state, backendMode } = useDemoWorkflow()
  const current = getDemoGuideStep(state)

  const next =
    current === 4
      ? state.payout === "paid_simulated"
        ? { href: "/perks/rewards", label: "See paid reward in ledger" }
        : state.payout === "pending_simulated" || state.payout === "unknown"
          ? { href: "/perks/rewards", label: "Check payout status" }
          : state.earnedRewardSats > 0
            ? { href: "/perks/rewards/claim", label: `Claim ${state.earnedRewardSats} sats cashback` }
            : { href: "/perks/rewards", label: "View rewards" }
      : current === 3
        ? { href: "/merchant/redemptions", label: "Merchant: confirm handover" }
        : current === 2
          ? { href: "/perks/offers/offer-demo-01", label: "Next: open the demo deal" }
          : { href: "/perks/offers/offer-demo-01", label: "Next: open the demo deal" }

  return (
    <section aria-label="Guided demo progress" className="rounded-xl border-2 border-primary/25 bg-secondary p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold">
          90-second guided demo <span className="font-normal text-muted-foreground">· step {current} of 4 · simulated, no real money · {backendMode === "server" ? "backend connected — server validates every step" : "local fallback — backend not connected"}</span>
        </p>
        <Link href={next.href} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90">
          {next.label} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <ol className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {steps.map((label, index) => {
          const step = (index + 1) as 1 | 2 | 3 | 4
          const done = step < current || (current === 4 && step === 4 && state.payout === "paid_simulated")
          const active = step === current && !done
          return (
            <li key={label} aria-current={active ? "step" : undefined} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium sm:text-sm ${active ? "bg-primary text-primary-foreground" : done ? "bg-success-surface text-success" : "bg-card text-muted-foreground"}`}>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-bold" aria-hidden="true">
                {done ? <Check size={12} /> : step}
              </span>
              {label}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
