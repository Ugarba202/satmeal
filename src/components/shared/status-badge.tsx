import { Badge } from "@/components/ui/badge"

const statusStyles = {
  active: "border-transparent bg-success-surface text-success",
  verified: "border-transparent bg-success-surface text-success",
  paid: "border-transparent bg-success-surface text-success",
  settled: "border-transparent bg-success-surface text-success",
  completed: "border-transparent bg-success-surface text-success",
  redeemed: "border-transparent bg-success-surface text-success",
  pending: "border-transparent bg-warning-surface text-warning",
  pending_payment: "border-transparent bg-warning-surface text-warning",
  creating: "border-transparent bg-warning-surface text-warning",
  payout_pending: "border-transparent bg-warning-surface text-warning",
  unknown: "border-border bg-muted text-foreground",
  failed: "border-transparent bg-destructive-surface text-destructive",
  rejected: "border-transparent bg-destructive-surface text-destructive",
  reconciliation_required: "border-transparent bg-destructive-surface text-destructive",
  expired: "border-border bg-muted text-muted-foreground",
  ended: "border-border bg-muted text-muted-foreground",
  paused: "border-border bg-muted text-muted-foreground",
  earned: "border-transparent bg-success-surface text-success",
  reserved_for_payout: "border-transparent bg-warning-surface text-warning",
  payout_unknown: "border-border bg-muted text-foreground",
  cancelled: "border-border bg-muted text-muted-foreground",
} as const

export type StatusValue = keyof typeof statusStyles

export function StatusBadge({
  status,
  label,
}: {
  status: StatusValue
  label?: string
}) {
  return (
    <Badge variant="outline" className={statusStyles[status]}>
      {label ?? status.replaceAll("_", " ")}
    </Badge>
  )
}
