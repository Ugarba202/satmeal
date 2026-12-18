"use client"

import Link from "next/link"
import { useMemo, useState, type FormEvent } from "react"
import { Archive, ArrowRight, Eye, Pause, Play, Plus } from "lucide-react"

import { AmountDisplay } from "@/components/shared/amount-display"
import { DemoNotice } from "@/components/shared/demo-notice"
import { StatusBadge } from "@/components/shared/status-badge"
import { demoCampus, demoMerchant, demoOffers } from "@/data/mock/fixtures"
import { offerFormSchema } from "@/lib/validation/offer-form"

type LocalStatus = "active" | "paused" | "ended"

export function OfferManagement({ form = false }: { form?: boolean }) {
  const [statuses, setStatuses] = useState<Record<string, LocalStatus>>({})
  const [message, setMessage] = useState("")
  const [errors, setErrors] = useState<string[]>([])
  const offers = useMemo(() => demoOffers.map((offer) => ({ ...offer, status: statuses[offer.id] ?? offer.status })), [statuses])

  if (form) {
    function submit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault()
      const formData = new FormData(event.currentTarget)
      const parsed = offerFormSchema.safeParse({
        title: formData.get("title"),
        description: formData.get("description"),
        category: formData.get("category"),
        listPriceSats: Number(formData.get("listPriceSats")),
        discountBps: Number(formData.get("discountBps")),
        cashbackBps: Number(formData.get("cashbackBps")),
        budgetTotalSats: Number(formData.get("budgetTotalSats")),
        minPurchaseSats: Number(formData.get("minPurchaseSats")),
        maxCashbackSats: Number(formData.get("maxCashbackSats")),
        startsAt: formData.get("startsAt"),
        endsAt: formData.get("endsAt"),
        terms: formData.get("terms"),
      })
      if (!parsed.success) {
        setErrors(parsed.error.issues.map((issue) => `${issue.path.join(" ")}: ${issue.message}`))
        setMessage("")
        return
      }
      setErrors([])
      setMessage("Offer draft is valid in this browser preview. It has not been saved, funded, submitted or approved.")
    }

    return <form className="mt-6 max-w-3xl space-y-5 rounded-xl border border-border bg-card p-5 sm:p-6" onSubmit={submit}>
      <DemoNotice>Draft preview only. Campaign budget is not reserved and this offer cannot be activated.</DemoNotice>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Offer title" name="title" required />
        <label className="grid gap-1.5 text-sm font-medium">Category<select className="h-11 rounded-lg border border-input bg-background px-3 font-normal" defaultValue="Printing" name="category"><option>Meals</option><option>Printing</option><option>Transport</option><option>Books</option><option>Connectivity</option><option>Retail</option></select></label>
        <Field label="Description" name="description" required />
        <label className="grid gap-1.5 text-sm font-medium">Campus<select className="h-11 rounded-lg border border-input bg-background px-3 font-normal" defaultValue={demoCampus.name}><option>{demoCampus.name} · demo</option></select></label>
        <NumberField label="Original price (sats)" name="listPriceSats" defaultValue={500} min={1} />
        <NumberField label="Discount (basis points)" name="discountBps" defaultValue={1000} min={0} max={10000} />
        <NumberField label="Cashback (basis points)" name="cashbackBps" defaultValue={200} min={0} max={10000} />
        <NumberField label="Minimum purchase (sats)" name="minPurchaseSats" defaultValue={0} min={0} />
        <NumberField label="Maximum reward (sats)" name="maxCashbackSats" defaultValue={25} min={0} />
        <NumberField label="Campaign budget (sats)" name="budgetTotalSats" defaultValue={500} min={0} />
        <label className="grid gap-1.5 text-sm font-medium">Starts<input className="h-11 rounded-lg border border-input bg-background px-3 font-normal" defaultValue="2026-12-18" name="startsAt" required type="date" /></label>
        <label className="grid gap-1.5 text-sm font-medium">Expires<input className="h-11 rounded-lg border border-input bg-background px-3 font-normal" defaultValue="2027-01-31" name="endsAt" required type="date" /></label>
        <Field className="sm:col-span-2" label="Terms" name="terms" required />
      </div>
      {errors.length > 0 && <ul aria-live="polite" className="rounded-lg bg-destructive-surface p-3 text-sm text-destructive">{errors.map((error) => <li key={error}>{error}</li>)}</ul>}
      {message && <p aria-live="polite" className="rounded-lg bg-success-surface p-3 text-sm text-success">{message}</p>}
      <div className="flex flex-wrap gap-2"><button className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" type="submit">Validate draft</button><Link className="inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-medium" href="/merchant/offers">Cancel</Link></div>
    </form>
  }

  return <div className="mt-6"><div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{offers.length} synthetic examples · {demoMerchant.name}</p><Link className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" href="/merchant/offers/new"><Plus size={16} /> Create draft</Link></div><div className="mt-4 space-y-3">{offers.map((offer) => <article className="rounded-xl border border-border bg-card p-4 sm:p-5" key={offer.id}><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{offer.title}</h2><StatusBadge status={offer.status === "active" ? "active" : offer.status === "paused" ? "paused" : "ended"} /></div><p className="mt-1 text-sm text-muted-foreground">{offer.category} · {demoCampus.name} · {demoMerchant.name}</p><p className="mt-2 text-xs text-muted-foreground">Pay <AmountDisplay sats={offer.amountDueSats} /> · Potential reward <AmountDisplay sats={offer.cashbackSats} /> · Sandbox budget example</p></div><div className="flex flex-wrap gap-2"><Link aria-label={`Preview ${offer.title}`} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border px-3 text-sm" href={`/perks/offers/${offer.id}`}><Eye size={15} /> Preview</Link><Link aria-label={`Edit ${offer.title}`} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border px-3 text-sm" href={`/merchant/offers/${offer.id}/edit`}>Edit</Link>{offer.status === "active" ? <button className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border px-3 text-sm" onClick={() => setStatuses((current) => ({ ...current, [offer.id]: "paused" }))}><Pause size={15} /> Pause</button> : offer.status === "paused" ? <button className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border px-3 text-sm" onClick={() => setStatuses((current) => ({ ...current, [offer.id]: "active" }))}><Play size={15} /> Resume</button> : <button className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border px-3 text-sm" disabled><Archive size={15} /> Archived</button>}</div></div></article>)}</div><p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><ArrowRight size={14} />Pause and resume changes are temporary browser demo state; no offer is changed remotely.</p></div>
}

function Field({ label, name, required = false, className = "" }: { label: string; name: string; required?: boolean; className?: string }) {
  const isLong = name === "description" || name === "terms"
  return <label className={`grid gap-1.5 text-sm font-medium ${className}`}>{label}{isLong ? <textarea className="min-h-24 rounded-lg border border-input bg-background px-3 py-2 font-normal" name={name} required={required} /> : <input className="h-11 rounded-lg border border-input bg-background px-3 font-normal" name={name} required={required} />}</label>
}

function NumberField({ label, name, defaultValue, min, max }: { label: string; name: string; defaultValue: number; min: number; max?: number }) {
  return <label className="grid gap-1.5 text-sm font-medium">{label}<input className="h-11 rounded-lg border border-input bg-background px-3 font-normal tabular-nums" defaultValue={defaultValue} max={max} min={min} name={name} required type="number" /></label>
}
