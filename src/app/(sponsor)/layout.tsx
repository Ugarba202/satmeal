import type { ReactNode } from "react"

import { SponsorShell } from "@/components/layouts/sponsor-shell"

export default function SponsorLayout({ children }: { children: ReactNode }) {
  return <SponsorShell>{children}</SponsorShell>
}
