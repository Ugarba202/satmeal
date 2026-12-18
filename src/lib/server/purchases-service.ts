import "server-only"

import { createHash } from "node:crypto"

import { demoOffers, getDemoMerchant } from "@/data/mock/fixtures"
import {
  DEMO_ACTORS,
  getBudget,
  hashToken,
  newId,
  newRedemptionCode,
  purchases,
  rewards,
  trySpendBudget,
  type DemoPurchaseRecord,
  type DemoRewardRecord,
} from "@/lib/demo-store"
import {
  getMerchantProvider,
  getRewardPayoutProvider,
  simulateMockSettlement,
  validateBolt11ForAmount,
} from "@/lib/payments/providers"

export type ServiceError = { code: string; message: string; status: number }
export type Result<T> = { ok: true; value: T } | { ok: false; error: ServiceError }

const fail = (code: string, message: string, status: number): Result<never> => ({ ok: false, error: { code, message, status } })

function fingerprint(payload: string): string {
  return createHash("sha256").update(payload).digest("hex")
}

export function publicPurchase(p: DemoPurchaseRecord) {
  return {
    id: p.id,
    offerId: p.offerId,
    studentId: p.studentId,
    amountDueSats: p.amountDueSats,
    cashbackSats: p.cashbackSats,
    status: p.status,
    mode: p.mode,
    amountMsats: p.amountMsats,
    invoice: { bolt11: p.bolt11, expiresAt: p.expiresAt },
    expiresAt: p.expiresAt,
    createdAt: p.createdAt,
    // Demo convenience: shown to the purchase owner until redeemed.
    // Production returns the one-time token once, to the student only.
    ...(p.status === "paid" && p.redemptionCode ? { redemptionCode: p.redemptionCode } : {}),
  }
}

function reservedBudgetSats(): number {
  return purchases
    .byStatusForStudent(DEMO_ACTORS.studentId)
    .filter((p) => p.status === "pending_payment" || p.status === "paid")
    .reduce((sum, p) => sum + p.cashbackSats, 0)
}

export async function createPurchase(input: {
  offerId: string
  idempotencyKey: string
}): Promise<Result<{ purchase: DemoPurchaseRecord; replayed: boolean }>> {
  const offer = demoOffers.find((o) => o.id === input.offerId && o.status === "active")
  if (!offer) return fail("OFFER_NOT_AVAILABLE", "Offer not found or not active", 404)

  const fp = fingerprint(JSON.stringify({ offerId: input.offerId }))
  const existing = purchases.getByKey(DEMO_ACTORS.studentId, input.idempotencyKey)
  if (existing) {
    if (existing.fingerprint !== fp) return fail("IDEMPOTENCY_CONFLICT", "Idempotency key was already used with a different payload", 409)
    return { ok: true, value: { purchase: existing, replayed: true } }
  }

  // Server-calculated amounts only — client never submits price/cashback.
  const budget = getBudget()
  if (offer.cashbackSats > budget.totalSats - budget.spentSats - reservedBudgetSats()) {
    return fail("CAMPAIGN_BUDGET_EXHAUSTED", "This offer's funded cashback budget cannot cover another reward right now", 409)
  }

  const provider = getMerchantProvider()
  const id = newId("purchase")
  let invoice
  try {
    invoice = await provider.createInvoice({
      purchaseId: id,
      amountSats: offer.amountDueSats,
      description: `SatsPerks demo: ${offer.title} (${getDemoMerchant(offer.merchantId).name})`,
      expirySeconds: 900,
    })
  } catch {
    return fail("PAYMENT_PROVIDER_UNAVAILABLE", "Could not create a payment invoice right now. No purchase was charged.", 502)
  }

  const record: DemoPurchaseRecord = {
    id,
    offerId: offer.id,
    studentId: DEMO_ACTORS.studentId,
    amountDueSats: offer.amountDueSats,
    cashbackSats: offer.cashbackSats,
    status: "pending_payment",
    mode: invoice.mode,
    paymentHash: invoice.paymentHash,
    amountMsats: invoice.amountMsats,
    bolt11: invoice.bolt11,
    expiresAt: invoice.expiresAt,
    createdAt: new Date().toISOString(),
    idempotencyKey: input.idempotencyKey,
    fingerprint: fp,
  }
  purchases.put(record)
  return { ok: true, value: { purchase: record, replayed: false } }
}

async function settleFromProvider(purchase: DemoPurchaseRecord): Promise<Result<DemoPurchaseRecord>> {
  if (purchase.status === "paid" || purchase.status === "completed") return { ok: true, value: purchase }
  const provider = getMerchantProvider()
  const lookup = await provider.lookupInvoice({ paymentHash: purchase.paymentHash })

  if (lookup.state === "unknown") {
    purchase.status = "unknown"
    return fail("PAYMENT_UNKNOWN", "Payment status is unknown. Keep the purchase reserved and reconcile before retrying.", 409)
  }
  if (lookup.state !== "settled") {
    return fail(lookup.state === "pending" ? "PAYMENT_PENDING" : "PAYMENT_FAILED", `Payment is ${lookup.state}`, 409)
  }
  // Independent verification: exact amount, incoming direction, same hash.
  const expectedMsats = purchase.amountDueSats * 1000
  if (lookup.direction !== "incoming" || lookup.paymentHash !== purchase.paymentHash || (purchase.mode === "alby_nwc" && lookup.amountMsats !== expectedMsats)) {
    return fail("PAYMENT_AMOUNT_MISMATCH", "Provider evidence does not match this purchase (amount/direction/hash)", 409)
  }

  purchase.status = "paid"
  const code = newRedemptionCode()
  purchase.redemptionCode = code
  purchase.redemptionTokenHash = hashToken(code)
  return { ok: true, value: purchase }
}

export async function checkPayment(purchaseId: string): Promise<Result<DemoPurchaseRecord>> {
  const purchase = purchases.get(purchaseId)
  if (!purchase) return fail("NOT_FOUND", "Purchase not found", 404)
  return settleFromProvider(purchase)
}

export async function simulatePaid(purchaseId: string): Promise<Result<DemoPurchaseRecord>> {
  const purchase = purchases.get(purchaseId)
  if (!purchase) return fail("NOT_FOUND", "Purchase not found", 404)
  if (purchase.mode !== "mock") return fail("FORBIDDEN", "Simulation is only available with the mock payment provider", 403)
  simulateMockSettlement(purchase.paymentHash)
  return settleFromProvider(purchase)
}

export async function redeemByCode(code: string): Promise<Result<{ purchase: DemoPurchaseRecord; reward?: DemoRewardRecord }>> {
  const normalized = code.trim().toUpperCase()
  const hash = hashToken(normalized)
  const purchase = purchases.byStatusForStudent(DEMO_ACTORS.studentId).find((p) => p.redemptionTokenHash === hash)
  if (!purchase) return fail("REDEMPTION_INVALID", "Code not recognized", 404)
  if (purchase.status === "completed") return fail("REDEMPTION_ALREADY_USED", "This purchase was already handed over. Replay rejected.", 409)
  if (purchase.status !== "paid") return fail("PAYMENT_PENDING", "Purchase is not verified paid yet", 409)

  // Fulfilment + budget spend + reward issuance together (single-threaded demo store).
  if (purchase.cashbackSats > 0 && !trySpendBudget(purchase.cashbackSats)) {
    return fail("CAMPAIGN_BUDGET_EXHAUSTED", "Campaign budget cannot cover this reward", 409)
  }
  purchase.status = "completed"
  purchase.redeemedAt = new Date().toISOString()
  purchase.redemptionCode = undefined

  let reward: DemoRewardRecord | undefined
  if (purchase.cashbackSats > 0) {
    reward = {
      id: newId("reward"),
      purchaseId: purchase.id,
      studentId: purchase.studentId,
      amountSats: purchase.cashbackSats,
      status: "earned",
      createdAt: new Date().toISOString(),
      payoutAttempts: [],
    }
    rewards.put(reward)
  }
  return { ok: true, value: { purchase, reward } }
}

export async function createPayout(input: {
  rewardLedgerId: string
  lightningInvoice: string
  idempotencyKey: string
}): Promise<Result<DemoRewardRecord>> {
  const replay = rewards.getByPayoutKey(DEMO_ACTORS.studentId, input.idempotencyKey)
  if (replay) {
    if (replay.id !== input.rewardLedgerId) return fail("IDEMPOTENCY_CONFLICT", "Idempotency key already used for a different reward", 409)
    return { ok: true, value: replay }
  }

  const reward = rewards.get(input.rewardLedgerId)
  if (!reward || reward.studentId !== DEMO_ACTORS.studentId) return fail("NOT_FOUND", "Reward not found", 404)
  if (reward.status === "payout_unknown") return fail("PAYOUT_UNKNOWN", "This reward is locked pending reconciliation. Do not retry.", 409)
  if (reward.status === "paid") return fail("INSUFFICIENT_REWARD_BALANCE", "Reward already paid", 409)
  if (reward.status !== "earned" && reward.status !== "failed") return fail("INSUFFICIENT_REWARD_BALANCE", "Reward is not available for payout", 409)

  const provider = getRewardPayoutProvider()
  const attemptId = newId("payout")

  if (provider.mode === "mock") {
    // Demo protocol only: synthetic labelled invoice matching the amount.
    const expected = `DEMO-INVOICE-${reward.amountSats}-SATS`
    if (input.lightningInvoice.trim() !== expected) {
      return fail("INVALID_LIGHTNING_INVOICE", `Mock mode accepts only the synthetic invoice label: ${expected}`, 400)
    }
    const result = await provider.payInvoice({ payoutId: attemptId, bolt11: input.lightningInvoice })
    reward.payoutAttempts.push({ id: attemptId, status: result.state, mode: result.mode, at: new Date().toISOString() })
    rewards.rememberPayoutKey(DEMO_ACTORS.studentId, input.idempotencyKey, reward.id)
    reward.status = result.state === "paid" ? "paid" : result.state === "unknown" ? "payout_unknown" : "failed"
    if (result.state === "paid") reward.paidAt = new Date().toISOString()
    return { ok: true, value: reward }
  }

  // Real sandbox payout wallet: validate BOLT11 amount/expiry first.
  const validation = await validateBolt11ForAmount(input.lightningInvoice, reward.amountSats)
  if (!validation.ok) return fail("INVALID_LIGHTNING_INVOICE", validation.reason, 400)

  reward.status = "reserved_for_payout"
  rewards.rememberPayoutKey(DEMO_ACTORS.studentId, input.idempotencyKey, reward.id)
  const result = await provider.payInvoice({ payoutId: attemptId, bolt11: input.lightningInvoice.trim() })
  reward.payoutAttempts.push({ id: attemptId, status: result.state, mode: result.mode, at: new Date().toISOString() })
  reward.status = result.state === "paid" ? "paid" : result.state === "unknown" ? "payout_unknown" : "failed"
  if (result.state === "paid") reward.paidAt = new Date().toISOString()
  return { ok: true, value: reward }
}

export function publicReward(r: DemoRewardRecord) {
  return {
    id: r.id,
    purchaseId: r.purchaseId,
    amountSats: r.amountSats,
    status: r.status,
    createdAt: r.createdAt,
    paidAt: r.paidAt,
    payoutAttempts: r.payoutAttempts.map(({ id, status, mode, at }) => ({ id, status, mode, at })),
  }
}
