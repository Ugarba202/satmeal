"use client"

import Link from "next/link"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { useDemoWorkflow } from "@/data/mock/demo-workflow"
import { demoMealCampaign } from "@/data/mock/fixtures"

export default function SponsorImpactPage() {
  const { state } = useDemoWorkflow()
  const funded = state.mealsFunded
  const claimed = state.mealClaimed || state.mealRedeemed ? 1 : 0
  const redeemed = state.mealRedeemed ? 1 : 0
  const available = Math.max(0, funded - claimed)

  return (
    <PageContainer className="flex-1 py-8 lg:py-12">
      <SectionHeading eyebrow="Sponsor impact" title="Aggregate impact · demo" description={`${demoMealCampaign.title} — counts only. No student identities, stories or voucher codes are shown to sponsors.`} />
      <div className="mt-5 max-w-3xl"><DemoNotice>Browser-local synthetic data. No sponsor funds are taken in this demo.</DemoNotice></div>
      <section aria-label="Impact totals" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[["Funded", funded], ["Available", available], ["Claimed", claimed], ["Redeemed", redeemed]].map(([label, value]) => (
          <article className="rounded-xl border border-border bg-card p-5" key={label as string}>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{value as number}</p>
          </article>
        ))}
      </section>
      <p className="mt-6 max-w-3xl text-sm leading-6 text-muted-foreground">
        {funded === 0
          ? "No meals funded yet in this demo. Fund a synthetic meal campaign to see impact counts move."
          : "Funded means a sponsor covered the meal in this demonstration. Redeemed means the vendor recorded handover — it is not independent proof a meal was consumed."}
      </p>
      <Link className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-semibold" href="/sponsor/meals">Open meal campaigns</Link>
    </PageContainer>
  )
}
