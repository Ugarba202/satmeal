"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const sponsorLinks = [
  { href: "/sponsor", label: "Overview" },
  { href: "/sponsor/meals", label: "Meals · SatsMeal" },
  { href: "/sponsor/impact", label: "Impact" },
  { href: "/sponsor/settings", label: "Settings" },
]

export function SponsorNavigation() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Sponsor navigation"
      className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-page py-2"
    >
      {sponsorLinks.map((link) => {
        const selected =
          pathname === link.href ||
          (link.href !== "/sponsor" && pathname.startsWith(`${link.href}/`))

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={selected ? "page" : undefined}
            className={`inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              selected
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
