import Link from "next/link"
import { Menu } from "lucide-react"

import { Brand } from "@/components/shared/brand"

const publicLinks = [
  { href: "/perks", label: "Student perks" },
  { href: "/merchant", label: "For merchants" },
  { href: "/sponsor", label: "Sponsored perks" },
]

export function PublicHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-page">
        <Brand />
        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {publicLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <details className="group relative md:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            <Menu aria-hidden="true" size={18} />
            Menu
          </summary>
          <nav
            aria-label="Mobile navigation"
            className="absolute right-0 top-12 z-50 grid w-56 gap-1 rounded-xl border border-border bg-card p-2 shadow-popover"
          >
            {publicLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  )
}

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-page py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Brand compact />
          <span>Student rewards and campus benefits.</span>
        </div>
        <p>
          SatsMeal remains part of Sponsored Perks. iPayBTC integration is proposed.
        </p>
      </div>
    </footer>
  )
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <PublicHeader />
      {children}
      <PublicFooter />
    </div>
  )
}
