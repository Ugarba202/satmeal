import Link from "next/link"

export interface OfferCategory {
  label: string
  href: string
}

export function CategoryNav({
  categories,
  currentHref,
}: {
  categories: OfferCategory[]
  currentHref: string
}) {
  return (
    <nav aria-label="Offer categories" className="overflow-x-auto">
      <ul className="flex min-w-max gap-2 pb-2">
        {categories.map((category) => {
          const selected = category.href === currentHref

          return (
            <li key={category.href}>
              <Link
                href={category.href}
                aria-current={selected ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none ${
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                {category.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
