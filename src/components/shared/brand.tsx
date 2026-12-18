import Link from "next/link"

export function Brand({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link
      href={href}
      aria-label="SatsPerks home"
      className="inline-flex min-h-11 items-center gap-2.5 rounded-md font-semibold tracking-tight text-foreground"
    >
      <span
        aria-hidden="true"
        className="relative flex size-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground"
      >
        S
        <span className="absolute right-1 top-1 size-1.5 rounded-full bg-bitcoin" />
      </span>
      {!compact && <span>SatsPerks</span>}
    </Link>
  )
}
