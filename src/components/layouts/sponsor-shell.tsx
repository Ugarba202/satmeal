import { Suspense } from "react"

import { PublicFooter, PublicHeader } from "@/components/layouts/public-shell"
import { SponsorNavigation } from "@/components/layouts/sponsor-navigation"

export function SponsorShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <PublicHeader />
      <div className="border-b border-border bg-card">
        <Suspense fallback={<div aria-hidden="true" className="h-14" />}><SponsorNavigation /></Suspense>
      </div>
      {children}
      <PublicFooter />
    </div>
  )
}
