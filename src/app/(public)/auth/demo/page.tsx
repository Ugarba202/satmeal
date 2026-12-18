import Link from "next/link"
import { ArrowRight, GraduationCap, HandCoins, ShieldCheck, Store } from "lucide-react"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"

const roles = [
  { title: "Student — start here", description: "90-second guided demo: one deal, simulated payment, merchant handover, 9 sats cashback.", href: "/perks/offers/offer-demo-01", icon: GraduationCap },
  { title: "Merchant", description: "Offers, purchase fulfilment and campaign views.", href: "/merchant", icon: Store },
  { title: "Sponsor", description: "Meal sponsorship and aggregate impact views.", href: "/sponsor", icon: HandCoins },
  { title: "Admin", description: "Synthetic review and exception queue.", href: "/admin", icon: ShieldCheck },
]

export default function DemoRolePage() {
  return <PageContainer className="flex-1 py-12 sm:py-16"><SectionHeading eyebrow="Role selector" title="Explore the prototype" description="Choose a sample workspace. This is navigation for a demo, not sign-in or access control." /><div className="mt-5 max-w-2xl"><DemoNotice>All accounts and records are synthetic. Choosing a workspace does not verify a role or grant real permissions.</DemoNotice></div><div className="mt-8 grid gap-4 md:grid-cols-3">{roles.map(({ title, description, href, icon: Icon }) => <Link className="group rounded-xl border border-border bg-card p-5 hover:border-primary" href={href} key={title}><Icon aria-hidden="true" className="text-primary" size={22} /><h2 className="mt-5 font-semibold">{title}</h2><p className="mt-2 min-h-12 text-sm leading-5 text-muted-foreground">{description}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">Open demo <ArrowRight size={15} /></span></Link>)}</div><Link className="mt-7 inline-block text-sm text-primary underline-offset-4 hover:underline" href="/auth/onboarding/student">View student onboarding</Link></PageContainer>
}
