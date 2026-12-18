import { AmountDisplay } from "@/components/shared/amount-display"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { RewardSummary } from "@/types/frontend"

export function RewardSummaryCard({ summary }: { summary: RewardSummary }) {
  return (
    <Card className="shadow-card">
      <CardHeader>
        <p className="text-sm text-muted-foreground">Rewards ledger</p>
        <CardTitle className="text-2xl font-semibold">
          <AmountDisplay sats={summary.availableSats} />
        </CardTitle>
        <p className="text-sm text-muted-foreground">Available to claim</p>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-3 border-t pt-4">
        <SummaryValue label="Earned" sats={summary.earnedSats} />
        <SummaryValue label="Reserved" sats={summary.reservedSats} />
        <SummaryValue label="Paid" sats={summary.paidSats} />
      </CardContent>
    </Card>
  )
}

function SummaryValue({ label, sats }: { label: string; sats: number }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <AmountDisplay sats={sats} className="mt-1 block truncate text-sm font-medium" />
    </div>
  )
}
