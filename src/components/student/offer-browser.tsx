"use client"

import { useMemo, useState } from "react"

import { MerchantOfferCard } from "@/components/shared/merchant-offer-card"
import { EmptyState } from "@/components/shared/empty-state"
import { demoCampus, demoOffers, getDemoMerchant } from "@/data/mock/fixtures"

export function OfferBrowser() {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All categories")
  const offers = useMemo(() => demoOffers.filter((offer) => {
    const matchesQuery = `${offer.title} ${offer.description} ${offer.category} ${getDemoMerchant(offer.merchantId).name}`.toLowerCase().includes(query.toLowerCase())
    return matchesQuery && (category === "All categories" || offer.category === category)
  }), [query, category])

  return <>
    <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_220px]"><label className="grid gap-1.5 text-sm font-medium">Search offers<input className="h-11 rounded-lg border border-input bg-card px-3 font-normal" onChange={(event) => setQuery(event.target.value)} placeholder="Try meals or printing" type="search" value={query} /></label><label className="grid gap-1.5 text-sm font-medium">Category<select className="h-11 rounded-lg border border-input bg-card px-3 font-normal" onChange={(event) => setCategory(event.target.value)} value={category}><option>All categories</option>{[...new Set(demoOffers.map((offer) => offer.category))].map((value) => <option key={value}>{value}</option>)}</select></label></div>
    {offers.length ? <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{offers.map((offer) => <MerchantOfferCard campusName={`${demoCampus.name} · demo`} key={offer.id} merchantName={getDemoMerchant(offer.merchantId).name} offer={offer} />)}</div> : <div className="mt-6"><EmptyState title="No matching offers" description="Try a different word or reset the category filter." action={<button className="min-h-11 rounded-lg border border-border px-4 text-sm font-medium" onClick={() => { setQuery(""); setCategory("All categories") }}>Clear filters</button>} /></div>}
  </>
}
