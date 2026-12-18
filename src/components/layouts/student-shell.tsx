"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BadgeCheck, Gift, House, Tag } from "lucide-react"

import { Brand } from "@/components/shared/brand"

const studentLinks = [
  { href: "/perks", label: "Discover", icon: House },
  { href: "/perks/campus-pass", label: "CampusPass", icon: BadgeCheck },
  { href: "/perks/offers", label: "Deals", icon: Tag },
  { href: "/perks/rewards", label: "Rewards", icon: Gift },
  { href: "/perks/sponsored", label: "Sponsored", icon: Gift },
]

function StudentNavLink({
  href,
  label,
  icon: Icon,
}: (typeof studentLinks)[number]) {
  const pathname = usePathname()
  const selected = pathname === href || (href !== "/perks" && pathname.startsWith(`${href}/`))

  return (
    <Link
      href={href}
      aria-current={selected ? "page" : undefined}
      className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none ${
        selected
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      <Icon aria-hidden="true" size={17} />
      <span>{label}</span>
    </Link>
  )
}

export function StudentShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-page">
          <Brand href="/perks" />
          <p className="hidden text-sm text-muted-foreground sm:block">Student space</p>
          <nav aria-label="Student navigation" className="hidden items-center gap-1 lg:flex">
            {studentLinks.map((link) => (
              <StudentNavLink key={link.href} {...link} />
            ))}
          </nav>
        </div>
      </header>
      {children}
      <nav
        aria-label="Student navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-5 gap-1 px-2 py-1.5">
          {studentLinks.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <StudentNavItem href={href} label={label} Icon={Icon} />
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

function StudentNavItem({
  href,
  label,
  Icon,
}: {
  href: string
  label: string
  Icon: (typeof studentLinks)[number]["icon"]
}) {
  const pathname = usePathname()
  const selected = pathname === href || (href !== "/perks" && pathname.startsWith(`${href}/`))

  return (
    <Link
      href={href}
      aria-current={selected ? "page" : undefined}
      className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-[0.68rem] font-medium leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
        selected ? "text-primary" : "text-muted-foreground"
      }`}
    >
      <Icon aria-hidden="true" size={17} />
      <span>{label}</span>
    </Link>
  )
}
