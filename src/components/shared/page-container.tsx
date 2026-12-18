import type { HTMLAttributes } from "react"

export function PageContainer({
  className = "",
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <main
      className={`mx-auto w-full max-w-7xl flex-1 px-page py-8 md:py-10 ${className}`}
      {...props}
    />
  )
}
