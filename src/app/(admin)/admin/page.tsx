"use client"

import { useState } from "react"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { StatusBadge } from "@/components/shared/status-badge"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"

type Category = "student" | "merchant" | "offer" | "exception" | "voucher"
type Review = { id: string; category: Category; title: string; detail: string; status: "pending" | "approved" | "rejected" | "unknown" | "redeemed" }

const initialReviews: Review[] = [
  { id: "student-review-demo", category: "student", title: "Demo Student Two", detail: "CampusPass verification · synthetic membership reference", status: "pending" },
  { id: "merchant-review-demo", category: "merchant", title: "Demo Stationery Shop", detail: "Merchant and campus approval · synthetic sample", status: "pending" },
  { id: "offer-review-demo", category: "offer", title: "Course materials offer", detail: "Offer terms and cashback budget · synthetic sample", status: "pending" },
]

const filters: Array<["all" | Category, string]> = [["all", "All"], ["student", "Students"], ["merchant", "Merchants"], ["offer", "Offers"], ["exception", "Exceptions"], ["voucher", "Vouchers"]]

export default function AdminPage() {
  const { state } = useDemoWorkflow()
  const [reviews, setReviews] = useState(initialReviews)
  const [filter, setFilter] = useState<"all" | Category>("all")
  const [query, setQuery] = useState("")
  const workflowRows: Review[] = [
    ...(state.payment === "unknown" ? [{ id: "payment-unknown-demo", category: "exception" as const, title: "Purchase payment unknown", detail: "No provider lookup is connected. Keep reward and budget reserved until reconciliation.", status: "unknown" as const }] : []),
    ...(state.payout === "unknown" ? [{ id: "payout-unknown-demo", category: "exception" as const, title: "Reward payout unknown", detail: "Reward stays locked. Do not retry from this interface.", status: "unknown" as const }] : []),
    ...(state.mealRedeemed ? [{ id: "meal-redemption-demo", category: "voucher" as const, title: "SatsMeal handover recorded", detail: "Vendor-confirmed demo redemption; no student identity shown.", status: "redeemed" as const }] : []),
  ]
  const visible = [...reviews, ...workflowRows].filter((item) => (filter === "all" || item.category === filter) && `${item.title} ${item.detail}`.toLowerCase().includes(query.toLowerCase()))
  const pending = reviews.filter((item) => item.status === "pending").length
  const exceptions = workflowRows.filter((item) => item.category === "exception").length

  function decide(id: string, status: "approved" | "rejected") {
    setReviews((items) => items.map((item) => item.id === id ? { ...item, status } : item))
  }

  return <PageContainer className="py-8 lg:py-12"><SectionHeading eyebrow="Operations preview" title="Administration" description="Review synthetic membership, merchant, offer and reconciliation states." /><div className="mt-5 max-w-3xl"><DemoNotice>Approval buttons change only local sample rows. They do not approve real identities, merchants, offers or payments.</DemoNotice></div><section className="mt-6 grid gap-3 sm:grid-cols-3">{[["Pending reviews", pending], ["Unresolved exceptions", exceptions], ["SatsMeal handovers", state.mealRedeemed ? 1 : 0]].map(([label, count]) => <article className="rounded-xl border border-border bg-card p-4" key={label}><p className="text-sm text-muted-foreground">{label as string}</p><p className="mt-2 text-2xl font-semibold tabular-nums">{count as number}</p></article>)}</section><section className="mt-7"><div className="flex flex-col gap-3 sm:flex-row"><label className="grid flex-1 gap-1.5 text-sm font-medium">Search reviews<input className="h-11 rounded-lg border border-input bg-card px-3 font-normal" onChange={(event) => setQuery(event.target.value)} placeholder="Search sample records" type="search" value={query} /></label><div className="flex flex-wrap gap-2" aria-label="Review filters">{filters.map(([key, label]) => <button aria-pressed={filter === key} className={`min-h-10 rounded-full px-3 text-sm ${filter === key ? "bg-primary text-primary-foreground" : "border border-border"}`} key={key} onClick={() => setFilter(key)}>{label}</button>)}</div></div><div className="mt-4 space-y-3">{visible.length === 0 ? <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No matching demo records.</p> : visible.map((item) => <article className="rounded-xl border border-border bg-card p-4" key={item.id}><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{item.category}</span><StatusBadge status={item.status === "approved" ? "verified" : item.status === "rejected" ? "rejected" : item.status === "redeemed" ? "redeemed" : item.status === "unknown" ? "unknown" : "pending"} label={item.status} /></div><h2 className="mt-2 font-semibold">{item.title}</h2><p className="mt-1 text-sm leading-5 text-muted-foreground">{item.detail}</p></div>{item.category !== "exception" && item.category !== "voucher" && item.status === "pending" && <div className="flex gap-2"><DecisionDialog title={item.title} decision="approved" onDecision={() => decide(item.id, "approved")} /><DecisionDialog title={item.title} decision="rejected" onDecision={() => decide(item.id, "rejected")} /></div>}</div></article>)}</div></section><p className="mt-6 text-xs leading-5 text-muted-foreground">A connected admin experience requires authenticated role checks, server authorization, RLS, audited state transitions and carefully scoped data access.</p></PageContainer>
}

function DecisionDialog({ title, decision, onDecision }: { title: string; decision: "approved" | "rejected"; onDecision: () => void }) {
  return <AlertDialog><AlertDialogTrigger render={<Button className="min-h-10" variant={decision === "rejected" ? "outline" : "default"}>{decision === "approved" ? "Approve demo" : "Reject demo"}</Button>} /><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Confirm demo {decision}?</AlertDialogTitle><AlertDialogDescription>This will only change the local sample review for “{title}”. No real status will change.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={onDecision}>Confirm {decision}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
}
