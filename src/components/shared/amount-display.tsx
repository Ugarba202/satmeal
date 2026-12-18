const satsFormatter = new Intl.NumberFormat("en-NG", {
  maximumFractionDigits: 0,
})

export function AmountDisplay({
  sats,
  className = "",
}: {
  sats: number
  className?: string
}) {
  if (!Number.isSafeInteger(sats)) {
    return (
      <span className={className} aria-label="Amount unavailable">
        — sats
      </span>
    )
  }

  const formatted = satsFormatter.format(sats)

  return (
    <span className={className} aria-label={`${formatted} satoshis`}>
      {formatted} sats
    </span>
  )
}
