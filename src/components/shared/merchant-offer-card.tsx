import Link from "next/link"
import { ArrowUpRight, MapPin, Tag } from "lucide-react"

import { AmountDisplay } from "@/components/shared/amount-display"
import { StatusBadge } from "@/components/shared/status-badge"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { Offer } from "@/types/frontend"

export function MerchantOfferCard({
  offer,
  merchantName,
  campusName,
}: {
  offer: Offer
  merchantName: string
  campusName: string
}) {
  return (
    <Card className="h-full shadow-card transition-shadow hover:shadow-popover motion-reduce:transition-none">
      <CardHeader>
        <div className="mb-1 flex items-start justify-between gap-3">
          <Badge variant="secondary" className="gap-1">
            <Tag aria-hidden="true" />
            {offer.category}
          </Badge>
          <StatusBadge
            status={offer.budgetBacking === "funded" ? "active" : "pending"}
            label={offer.budgetBacking === "funded" ? "Funded" : offer.budgetBacking === "sandbox_backed" ? "Sandbox-backed" : "Mock demo"}
          />
        </div>
        <CardTitle className="text-lg">{offer.title}</CardTitle>
        <p className="text-sm font-medium text-muted-foreground">{merchantName}</p>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin aria-hidden="true" size={14} />
          {campusName}
        </p>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-muted-foreground">You pay</p>
          <AmountDisplay sats={offer.amountDueSats} className="mt-1 font-semibold" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Potential cashback</p>
          <AmountDisplay
            sats={offer.cashbackSats}
            className="mt-1 font-semibold text-primary"
          />
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {offer.discountSats > 0 ? (
            <>
              Save <AmountDisplay sats={offer.discountSats} />
            </>
          ) : (
            "See offer terms"
          )}
        </p>
        <Link
          href={`/perks/offers/${offer.id}`}
          className="inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-semibold text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          View offer <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      </CardFooter>
    </Card>
  )
}
