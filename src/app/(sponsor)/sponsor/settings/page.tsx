import { DemoNotice } from "@/components/shared/demo-notice"
import { PageContainer } from "@/components/shared/page-container"
import { SectionHeading } from "@/components/shared/section-heading"

export default function SponsorSettingsPage() {
  return (
    <PageContainer className="flex-1 py-8 lg:py-12">
      <SectionHeading eyebrow="Sponsor settings" title="Sponsor profile · demo" description="Synthetic sponsor identity for this prototype. No real sponsor account, funds or payment method is connected." />
      <div className="mt-5 max-w-2xl"><DemoNotice>Demo only — settings are not saved to any service.</DemoNotice></div>
      <dl className="mt-6 max-w-2xl divide-y divide-border rounded-xl border border-border bg-card px-5">
        <div className="flex justify-between py-4 text-sm"><dt className="text-muted-foreground">Sponsor</dt><dd className="font-medium">Demo sponsor</dd></div>
        <div className="flex justify-between py-4 text-sm"><dt className="text-muted-foreground">Scope</dt><dd className="font-medium">Demo Campus · sponsored meals</dd></div>
        <div className="flex justify-between py-4 text-sm"><dt className="text-muted-foreground">Funding</dt><dd className="font-medium">Simulated only — no payment method on file</dd></div>
        <div className="flex justify-between py-4 text-sm"><dt className="text-muted-foreground">Reporting</dt><dd className="font-medium">Aggregate counts only, no student identities</dd></div>
      </dl>
    </PageContainer>
  )
}
