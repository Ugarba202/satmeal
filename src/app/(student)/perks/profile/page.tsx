import Link from "next/link"
import { ChevronRight, UserRound } from "lucide-react"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { demoCampus, demoStudent } from "@/data/mock/fixtures"

export default function ProfilePage() {
  return <PageContainer className="pb-28 pt-8 lg:pb-12 lg:pt-12"><SectionHeading eyebrow="Account" title="Profile and preferences" description="Review the synthetic profile used in this prototype." /><div className="mt-5 max-w-2xl"><DemoNotice>This workspace does not have an account session. Settings shown here are examples and are not saved.</DemoNotice></div><section className="mt-6 max-w-2xl rounded-xl border border-border bg-card p-5"><div className="flex items-center gap-4"><span className="rounded-full bg-secondary p-3 text-primary"><UserRound size={22} /></span><div><h2 className="font-semibold">{demoStudent.displayName}</h2><p className="text-sm text-muted-foreground">Student · {demoCampus.name}</p></div></div><div className="mt-5 divide-y divide-border border-y border-border">{["Preferences", "Notifications"].map((label) => <div className="flex min-h-14 items-center justify-between" key={label}><span className="text-sm">{label}</span><ChevronRight aria-hidden="true" className="text-muted-foreground" size={17} /></div>)}</div></section><Link className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-medium" href="/auth/demo">Exit demo workspace</Link></PageContainer>
}
