import { connection } from "next/server"

import { DEMO_ACTORS, rewards } from "@/lib/demo-store"
import { apiOk } from "@/lib/server/api"
import { publicReward } from "@/lib/server/purchases-service"


/** Demo student's reward ledger + server-calculated summary. */
export async function GET() {
  await connection() // never prerender: live ledger summary
  const summary = rewards.summary(DEMO_ACTORS.studentId)
  return apiOk({
    earnedSats: summary.earnedSats,
    availableSats: summary.availableSats,
    reservedSats: summary.reservedSats,
    paidSats: summary.paidSats,
    entries: summary.entries.map(publicReward),
  })
}
