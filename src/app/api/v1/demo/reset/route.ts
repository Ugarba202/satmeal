import { getWorkflowState, resetDemoStore } from "@/lib/demo-store"
import { getPaymentModes } from "@/lib/payments/providers"
import { apiOk } from "@/lib/server/api"


/** Reset the shared demo (workflow + purchases + rewards + budget). */
export async function POST() {
  resetDemoStore()
  const { state, version } = getWorkflowState()
  return apiOk({ state, version, paymentModes: getPaymentModes(), backend: "server" })
}
