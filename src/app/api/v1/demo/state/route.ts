import { connection } from "next/server"

import { getWorkflowState } from "@/lib/demo-store"
import { getPaymentModes } from "@/lib/payments/providers"
import { apiOk } from "@/lib/server/api"


/** Shared demo workflow state for all roles/tabs (server is source of truth). */
export async function GET() {
  await connection() // never prerender: shared live demo state
  const { state, version } = getWorkflowState()
  const modes = getPaymentModes()
  return apiOk({ state, version, paymentModes: modes, backend: "server" })
}
