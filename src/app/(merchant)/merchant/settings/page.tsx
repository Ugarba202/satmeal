import { Bell, Building2, Users } from "lucide-react"

import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"
import { demoCampus, demoMerchant } from "@/data/mock/fixtures"

export default function MerchantSettingsPage() {
  return <PageContainer className="pb-10 pt-8 lg:pt-12"><SectionHeading eyebrow="Merchant settings" title="Business profile" description="Review the sample business and campus membership information." /><div className="mt-5 max-w-3xl"><DemoNotice>Profile and staff settings are illustrative. No business data is stored.</DemoNotice></div><div className="mt-6 grid max-w-4xl gap-4 md:grid-cols-2"><article className="rounded-xl border border-border bg-card p-5"><Building2 className="text-primary" size={20} /><h2 className="mt-4 font-semibold">Business</h2><p className="mt-2 text-sm">{demoMerchant.name}</p><p className="mt-1 text-sm text-muted-foreground">{demoMerchant.category} · synthetic</p></article><article className="rounded-xl border border-border bg-card p-5"><Building2 className="text-primary" size={20} /><h2 className="mt-4 font-semibold">Campus</h2><p className="mt-2 text-sm">{demoCampus.name}</p><p className="mt-1 text-sm text-muted-foreground">{demoCampus.city}, {demoCampus.state}</p></article><article className="rounded-xl border border-border bg-card p-5"><Users className="text-primary" size={20} /><h2 className="mt-4 font-semibold">Staff</h2><p className="mt-2 text-sm text-muted-foreground">Staff management requires a verified merchant membership service.</p></article><article className="rounded-xl border border-border bg-card p-5"><Bell className="text-primary" size={20} /><h2 className="mt-4 font-semibold">Notifications</h2><label className="mt-3 flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" /> Campaign reminders · demo preference</label></article></div></PageContainer>
}
