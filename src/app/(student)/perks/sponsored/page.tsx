import Link from "next/link"
import { ArrowRight, BookOpen, Signal, Utensils } from "lucide-react"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { demoMealCampaign } from "@/data/mock/fixtures"

export default function SponsoredPerksPage() {
  return <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12"><SectionHeading eyebrow="Sponsored Perks" title="Essential support for campus" description="Benefits are funded by a sponsor and follow their own eligibility and redemption rules." /><div className="mt-5 max-w-3xl"><DemoNotice>Synthetic campaign examples. No sponsor funds or student entitlements exist in a live service.</DemoNotice></div><div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3"><Link className="rounded-xl border border-border bg-card p-5 hover:border-primary" href="/satsmeal/student"><Utensils className="text-primary" size={22} /><h2 className="mt-4 font-semibold">Meals · SatsMeal</h2><p className="mt-2 text-sm leading-5 text-muted-foreground">{demoMealCampaign.title}. Claim a sponsored meal demo voucher.</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">Explore meals <ArrowRight size={15} /></span></Link>{[[BookOpen, "Printing", "Sponsored printing credits · preview"], [Signal, "Connectivity", "Sponsored data essentials · preview"]].map(([Icon, title, description]) => <article className="rounded-xl border border-dashed border-border bg-card p-5" key={title as string}><Icon className="text-muted-foreground" size={22} /><h2 className="mt-4 font-semibold">{title as string}</h2><p className="mt-2 text-sm leading-5 text-muted-foreground">{description as string}</p><span className="mt-4 inline-block text-xs text-muted-foreground">Not available in this demo</span></article>)}</div></PageContainer>
}
