import type { ReactNode } from "react"

interface SectionHeadingProps {
  title: string
  description?: string
  eyebrow?: string
  action?: ReactNode
  level?: "h1" | "h2" | "h3"
}

export function SectionHeading({
  title,
  description,
  eyebrow,
  action,
  level = "h1",
}: SectionHeadingProps) {
  const Heading = level

  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {eyebrow}
          </p>
        )}
        <Heading className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {title}
        </Heading>
        {description && (
          <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}
