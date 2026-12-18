import { PublicFooter, PublicHeader } from "@/components/layouts/public-shell"
import { SponsorNavigation } from "@/components/layouts/sponsor-navigation"

export function SponsorShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <PublicHeader />
      <div className="border-b border-border bg-card">
        <SponsorNavigation />
      </div>
      {children}
      <PublicFooter />
    </div>
  )
}
