"use client"

import Link from "next/link"
import { Suspense } from "react"
import { usePathname } from "next/navigation"
import { BarChart3, ClipboardList, LayoutDashboard, Settings2, Tags, Wallet } from "lucide-react"

import { Brand } from "@/components/shared/brand"

const merchantLinks = [
  { href: "/merchant", label: "Overview", icon: LayoutDashboard },
  { href: "/merchant/offers", label: "Offers", icon: Tags },
  { href: "/merchant/redemptions", label: "Redemptions", icon: BarChart3 },
  { href: "/merchant/purchases", label: "Purchases", icon: ClipboardList },
  { href: "/merchant/campaigns", label: "Campaigns", icon: Wallet },
  { href: "/merchant/settings", label: "Settings", icon: Settings2 },
]

function MerchantNavigation({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname()

  return (
    <nav aria-label="Merchant navigation" className={compact ? "overflow-x-auto" : "space-y-1"}>
      <ul className={compact ? "flex min-w-max gap-1 px-page py-2" : "space-y-1"}>
        {merchantLinks.map(({ href, label, icon: Icon }) => {
          const selected =
            pathname === href ||
            (href !== "/merchant" && pathname.startsWith(`${href}/`))

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={selected ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon aria-hidden="true" size={17} />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function MerchantShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-border bg-card p-5 md:flex">
        <Brand href="/merchant" />
        <p className="mb-4 mt-10 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Merchant workspace
        </p>
        <Suspense fallback={<div aria-hidden="true" className="h-44" />}><MerchantNavigation /></Suspense>
        <p className="mt-auto px-3 text-xs leading-5 text-muted-foreground">
          Merchant tools are a prototype shell. No live offers or payments are connected.
        </p>
      </aside>
      <div className="md:pl-64">
        <header className="border-b border-border bg-background">
          <div className="flex min-h-16 items-center justify-between px-page">
            <div className="md:hidden">
              <Brand href="/merchant" />
            </div>
            <p className="hidden text-sm font-medium md:block">Merchant workspace</p>
            <span className="text-xs text-muted-foreground">Prototype</span>
          </div>
          <div className="border-t border-border md:hidden">
            <Suspense fallback={<div aria-hidden="true" className="h-14" />}><MerchantNavigation compact /></Suspense>
          </div>
        </header>
        {children}
      </div>
    </div>
  )
}
