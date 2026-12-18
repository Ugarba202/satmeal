import Link from "next/link"
import { notFound } from "next/navigation"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"

const roleContent = {
  student: { title: "Student onboarding", description: "CampusPass eligibility is shown with synthetic membership details. This prototype does not collect student documents." },
  merchant: { title: "Merchant onboarding", description: "A future review will confirm business and campus membership. No business information is submitted here." },
  sponsor: { title: "Sponsor onboarding", description: "A future account can manage sponsorship preferences. No contribution or payment is made here." },
} as const

export function generateStaticParams() {
  return Object.keys(roleContent).map((role) => ({ role }))
}

export default async function OnboardingPage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params
  if (!(role in roleContent)) notFound()
  const content = roleContent[role as keyof typeof roleContent]
  return <PageContainer className="flex-1 py-12"><div className="max-w-2xl"><SectionHeading eyebrow="Onboarding preview" title={content.title} description={content.description} /><div className="mt-6"><DemoNotice>Illustrative form only · No personal information will be transmitted or saved.</DemoNotice></div><div className="mt-7 grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2"><label className="grid gap-2 text-sm font-medium">University<select className="h-10 rounded-md border border-input bg-background px-3 font-normal"><option>Demo Campus</option></select></label><label className="grid gap-2 text-sm font-medium">Campus<select className="h-10 rounded-md border border-input bg-background px-3 font-normal"><option>Main campus · demo</option></select></label>{role === "student" && <label className="grid gap-2 text-sm font-medium sm:col-span-2">Membership reference<input className="h-10 rounded-md border border-input bg-background px-3 font-normal" placeholder="Synthetic reference only" /></label>}</div><p className="mt-4 text-sm text-muted-foreground">Student status preview: <strong className="font-semibold text-foreground">Verified · synthetic</strong>. No verification decision is made by this page.</p><Link className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground" href={role === "student" ? "/perks" : role === "merchant" ? "/merchant" : "/sponsor"}>Continue to demo workspace</Link></div></PageContainer>
}
