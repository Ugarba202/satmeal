import Link from "next/link"
import {
  ArrowDownRight,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  BusFront,
  ChevronDown,
  Coffee,
  Gift,
  Printer,
  Signal,
  ShoppingBag,
  Sparkles,
  Utensils,
} from "lucide-react"

import { AmountDisplay } from "@/components/shared/amount-display"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { demoOffer, demoMerchant, SYNTHETIC_FIXTURE_LABEL } from "@/data/mock/fixtures"

const categories = [
  { title: "Meals", icon: Utensils },
  { title: "Printing", icon: Printer },
  { title: "Transport", icon: BusFront },
  { title: "Books", icon: BookOpen },
  { title: "Connectivity", icon: Signal },
  { title: "Everyday shopping", icon: ShoppingBag },
]

const steps = [
  ["01", "Find a campus deal", "Browse offers and sponsored essentials that fit your campus life."],
  ["02", "Pay the merchant", "Review the full price and terms before you choose how to pay."],
  ["03", "Save and earn rewards", "Eligible purchases can earn funded sats cashback after fulfilment."],
]

const faqs = [
  ["Who can use SatsPerks?", "CampusPass is designed for eligible students. Membership approval and campus eligibility are part of the future connected service."],
  ["Is cashback guaranteed?", "No. Cashback depends on an eligible offer and its available, funded campaign budget. Purchase completion and reward payout are separate states."],
  ["Do I need a Bitcoin wallet?", "A compatible Lightning payment method will be needed for future merchant checkout. Sponsored meal claims do not require students to pay."],
  ["How does SatsMeal fit in?", "SatsMeal is the meal sponsorship and one-time voucher module within Sponsored Perks. Sponsors fund meal entitlements; eligible students can claim them."],
  ["Can my business participate?", "The merchant workspace demonstrates how campus offers and fulfilment could be managed. Merchant onboarding and approval are not connected in this prototype."],
]

export default function HomePage() {
  return (
    <main className="flex-1">
      <section className="overflow-hidden border-b border-border bg-card">
        <PageContainer className="grid min-h-[600px] items-center gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div className="max-w-2xl">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-primary">
              <Sparkles aria-hidden="true" size={14} /> Built for campus life
            </span>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Spend smarter.<br />Save more. <span className="text-primary">Stack sats.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              Everyday campus deals, student rewards and sponsored essentials in one place.
              See what you pay and what you may earn before you act.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90" href="/perks/offers/offer-demo-01">
                Start the 90-second demo <ArrowRight aria-hidden="true" size={17} />
              </Link>
              <Link className="inline-flex min-h-12 items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-semibold hover:bg-muted" href="/auth/demo">
                Explore all roles
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Guided demo: deal → pay → merchant hands over → earn 9 sats cashback. Prototype preview · No live accounts, offers or payments</p>
          </div>
          <div aria-label="Illustrative SatsPerks offer preview" className="relative mx-auto w-full max-w-md">
            <div className="absolute -right-6 -top-5 -z-0 h-32 w-32 rounded-full bg-secondary" />
            <div className="relative rounded-2xl border border-border bg-background p-5 shadow-card sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Campus deal · Demo</p>
                  <h2 className="mt-2 text-xl font-semibold">Print for less</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{demoMerchant.name}</p>
                </div>
                <span className="rounded-lg bg-secondary p-2.5 text-primary"><Printer aria-hidden="true" size={21} /></span>
              </div>
              <div className="my-6 border-y border-dashed border-border py-5">
                <div className="flex justify-between text-sm text-muted-foreground"><span>Original price</span><AmountDisplay sats={demoOffer.listPriceSats} /></div>
                <div className="mt-3 flex justify-between text-sm text-muted-foreground"><span>Student discount</span><AmountDisplay sats={demoOffer.discountSats} /></div>
                <div className="mt-4 flex justify-between font-semibold"><span>You pay</span><AmountDisplay sats={demoOffer.amountDueSats} /></div>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-warning-surface p-3.5">
                <div><p className="text-sm font-semibold">Potential cashback</p><p className="mt-0.5 text-xs text-muted-foreground">After eligible fulfilment</p></div>
                <span className="font-semibold text-warning"><AmountDisplay sats={demoOffer.cashbackSats} /></span>
              </div>
              <p className="mt-4 text-[11px] text-muted-foreground">{SYNTHETIC_FIXTURE_LABEL}</p>
            </div>
          </div>
        </PageContainer>
      </section>

      <section className="py-16 sm:py-20" id="essentials">
        <PageContainer>
          <SectionHeading eyebrow="Made for everyday" title="Campus essentials, all together" description="Find useful offers across the things students already need." />
          <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map(({ title, icon: Icon }) => <div className="flex min-h-28 flex-col justify-between rounded-xl border border-border bg-card p-4" key={title}><Icon className="text-primary" aria-hidden="true" size={21} /><span className="text-sm font-medium">{title}</span></div>)}
          </div>
        </PageContainer>
      </section>

      <section className="border-y border-border bg-card py-16 sm:py-20" id="how-it-works">
        <PageContainer>
          <SectionHeading eyebrow="Simple by design" title="A better campus routine in three steps" />
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map(([number, title, description]) => <li className="border-t-2 border-primary pt-5" key={number}><p className="text-sm font-semibold text-primary">{number}</p><h3 className="mt-4 text-lg font-semibold">{title}</h3><p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p></li>)}
          </ol>
        </PageContainer>
      </section>

      <section className="py-16 sm:py-20" id="students">
        <PageContainer className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div><SectionHeading eyebrow="For students" title="Your campus, with more in reach" description="CampusPass is the membership and eligibility layer for student-only offers. Find discounts, track purchase activity and see eligible reward states clearly." /><ul className="mt-6 space-y-3 text-sm text-muted-foreground"><li className="flex gap-3"><BadgeCheck className="mt-0.5 text-primary" size={18} />One place for campus membership and deals</li><li className="flex gap-3"><Gift className="mt-0.5 text-primary" size={18} />Rewards shown separately from money in a wallet</li><li className="flex gap-3"><Utensils className="mt-0.5 text-primary" size={18} />Sponsored meal claims through SatsMeal</li></ul><Link className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary" href="/perks">Explore student space <ArrowRight size={16} /></Link></div>
          <div className="rounded-2xl border border-border bg-secondary p-7 sm:p-10"><p className="text-xs font-semibold uppercase tracking-wider text-primary">CampusPass</p><h3 className="mt-3 max-w-sm text-2xl font-semibold tracking-tight">A student membership with privacy in mind.</h3><p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">Eligibility belongs in a verified service. This prototype uses synthetic records and never asks for identity documents.</p><div className="mt-8 flex items-center gap-3 rounded-xl border border-border bg-card p-4"><BadgeCheck className="text-primary" size={24} /><div><p className="text-sm font-semibold">Demo membership</p><p className="text-xs text-muted-foreground">Sample status · not an identity credential</p></div></div></div>
        </PageContainer>
      </section>

      <section className="border-y border-border bg-card py-16 sm:py-20" id="merchants">
        <PageContainer className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end"><div><SectionHeading eyebrow="For merchants" title="Make your campus offer count" description="Show students clear terms, manage offer drafts and keep fulfilment distinct from payment status. Campaign metrics in this preview are synthetic." /></div><Link className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" href="/merchant">Explore merchant workspace <ArrowRight size={16} /></Link></PageContainer>
      </section>

      <section className="py-16 sm:py-20" id="sponsored-perks">
        <PageContainer className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className="rounded-2xl bg-primary p-7 text-primary-foreground sm:p-10"><p className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/75">Sponsored Perks · SatsMeal</p><h2 className="mt-4 max-w-md text-3xl font-semibold tracking-tight">A meal already covered is a meal a student can claim.</h2><p className="mt-4 max-w-lg text-sm leading-6 text-primary-foreground/80">Sponsors support funded meal entitlements. Eligible students claim a time-limited demo voucher, and participating vendors confirm handover. No public student identities.</p><Link className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-lg bg-card px-4 text-sm font-semibold text-foreground" href="/satsmeal/student">See the SatsMeal demo <ArrowRight size={16} /></Link></div>
          <div><SectionHeading eyebrow="Sponsorship" title="Useful support, with clear status" description="Sponsored Perks can include meals and other essentials. Funding, student eligibility, claiming and redemption each have distinct states." /><div className="mt-6 space-y-3"><p className="flex gap-3 text-sm"><Coffee className="text-primary" size={18} />Meal sponsorship and vendor handover</p><p className="flex gap-3 text-sm"><BookOpen className="text-primary" size={18} />Printing and learning essentials</p><p className="flex gap-3 text-sm"><Signal className="text-primary" size={18} />Connectivity support</p></div></div>
        </PageContainer>
      </section>

      <section className="border-y border-border bg-card py-16 sm:py-20" id="bitcoin">
        <PageContainer className="grid gap-8 md:grid-cols-[1fr_0.8fr] md:items-center"><div><SectionHeading eyebrow="Bitcoin and Lightning" title="A payment rail, explained plainly" description="Lightning can support small Bitcoin payments between compatible wallets. Availability, fees and timing depend on the wallets and services involved." /></div><div className="rounded-xl border border-border bg-background p-5"><p className="text-sm font-semibold">What this prototype does</p><p className="mt-2 text-sm leading-6 text-muted-foreground">Shows where checkout and reward integrations belong. It does not create invoices, send payments or connect to a wallet.</p><div className="mt-4 border-t border-border pt-4 text-xs text-muted-foreground">No live payment claims · Demo states are labelled</div></div></PageContainer>
      </section>

      <section className="py-16 sm:py-20" id="faq">
        <PageContainer className="max-w-4xl"><SectionHeading eyebrow="Questions" title="A few things to know" /><div className="mt-8 divide-y divide-border border-y border-border">{faqs.map(([question, answer]) => <details className="group py-5" key={question}><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">{question}<ChevronDown className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180" size={18} /></summary><p className="max-w-3xl pr-8 text-sm leading-6 text-muted-foreground">{answer}</p></details>)}</div></PageContainer>
      </section>

      <section className="bg-secondary py-14">
        <PageContainer className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center"><div><p className="text-sm font-semibold text-primary">Start with the demo</p><h2 className="mt-2 text-2xl font-semibold tracking-tight">Explore the campus experience.</h2></div><Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground" href="/auth/demo">Choose a demo role <ArrowDownRight size={17} /></Link></PageContainer>
      </section>
    </main>
  )
}
