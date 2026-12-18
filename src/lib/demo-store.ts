import "server-only"

import { createHash, randomBytes } from "node:crypto"

import type { DemoWorkflowState } from "@/data/mock/demo-workflow"
import { demoOffers } from "@/data/mock/fixtures"
import { applyDemoWorkflowPatch } from "@/lib/workflow-machine"

/**
 * Hackathon demo store (server-side).
 *
 * Holds the shared demo workflow plus purchase/reward records in process
 * memory so every role (student / merchant / sponsor / admin) and every
 * browser tab talks to the same server-validated state. This replaces the
 * browser-only localStorage workflow as the source of truth when the API
 * is reachable; the client falls back to local state if it is not.
 *
 * Production path: replace this module with Supabase Postgres
 * (see supabase/migrations/*_satsperks_v1.sql) keeping the same
 * transition rules in applyDemoWorkflowPatch / SQL transactions.
 */

export const initialDemoWorkflow: DemoWorkflowState = {
  payment: "pending",
  selectedOfferId: "offer-demo-01",
  offerFulfilled: false,
  earnedRewardSats: 0,
  payout: "not_requested",
  mealsFunded: 0,
  selectedMealQuantity: 1,
  sponsorshipPayment: "pending",
  mealClaimed: false,
  mealClaimUsedToday: false,
  mealClaimExpired: false,
  mealRedeemed: false,
  replayRejected: false,
}

export interface DemoPurchaseRecord {
  id: string
  offerId: string
  studentId: string
  amountDueSats: number
  cashbackSats: number
  status: "pending_payment" | "paid" | "completed" | "failed" | "expired" | "unknown"
  mode: "mock" | "alby_nwc"
  paymentHash: string
  amountMsats: number
  bolt11: string
  expiresAt: string
  createdAt: string
  idempotencyKey: string
  fingerprint: string
  redemptionTokenHash?: string
  redemptionCode?: string // returned once, at payment settlement
  redeemedAt?: string
}

export interface DemoRewardRecord {
  id: string
  purchaseId: string
  studentId: string
  amountSats: number
  status: "earned" | "reserved_for_payout" | "paid" | "payout_unknown" | "failed"
  createdAt: string
  paidAt?: string
  payoutAttempts: Array<{ id: string; status: string; mode: string; at: string }>
}

interface DemoStore {
  workflow: DemoWorkflowState
  version: number
  purchases: Map<string, DemoPurchaseRecord>
  purchaseKeys: Map<string, string> // `${studentId}:${idempotencyKey}` -> purchaseId
  rewards: Map<string, DemoRewardRecord>
  payoutKeys: Map<string, string> // `${studentId}:${idempotencyKey}` -> rewardId
  budgetSpentSats: number
}

const BUDGET_TOTAL_SATS = 500 // demo campaign budget (fixtures.ts demoMerchantCampaign)

const globalStore = globalThis as typeof globalThis & { __satsperksDemoStore?: DemoStore }

function freshStore(): DemoStore {
  return {
    workflow: { ...initialDemoWorkflow },
    version: 0,
    purchases: new Map(),
    purchaseKeys: new Map(),
    rewards: new Map(),
    payoutKeys: new Map(),
    budgetSpentSats: 0,
  }
}

function store(): DemoStore {
  if (!globalStore.__satsperksDemoStore) globalStore.__satsperksDemoStore = freshStore()
  return globalStore.__satsperksDemoStore
}

export function getWorkflowState(): { state: DemoWorkflowState; version: number } {
  const s = store()
  return { state: { ...s.workflow }, version: s.version }
}

export function applyWorkflowPatch(patch: Partial<DemoWorkflowState>): { state: DemoWorkflowState; version: number } {
  const s = store()
  const cashbackForOffer = (offerId: string) => demoOffers.find((o) => o.id === offerId)?.cashbackSats ?? 0
  s.workflow = applyDemoWorkflowPatch(s.workflow, patch, cashbackForOffer)
  s.version += 1
  return { state: { ...s.workflow }, version: s.version }
}

export function resetDemoStore(): void {
  globalStore.__satsperksDemoStore = freshStore()
}

export function newId(prefix: string): string {
  return `${prefix}-${randomBytes(8).toString("hex")}`
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

/** Short human-typeable redemption code; only its hash is stored server-side. */
export function newRedemptionCode(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
  const bytes = randomBytes(6)
  return `SP-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`
}

export function getBudget(): { totalSats: number; spentSats: number; remainingSats: number } {
  const spent = store().budgetSpentSats
  return { totalSats: BUDGET_TOTAL_SATS, spentSats: spent, remainingSats: Math.max(0, BUDGET_TOTAL_SATS - spent) }
}

export function trySpendBudget(amountSats: number): boolean {
  const s = store()
  if (s.budgetSpentSats + amountSats > BUDGET_TOTAL_SATS) return false
  s.budgetSpentSats += amountSats
  return true
}

export const purchases = {
  get(id: string) {
    return store().purchases.get(id)
  },
  getByKey(studentId: string, key: string) {
    const id = store().purchaseKeys.get(`${studentId}:${key}`)
    return id ? store().purchases.get(id) : undefined
  },
  put(record: DemoPurchaseRecord) {
    const s = store()
    s.purchases.set(record.id, record)
    s.purchaseKeys.set(`${record.studentId}:${record.idempotencyKey}`, record.id)
  },
  byStatusForStudent(studentId: string) {
    return [...store().purchases.values()].filter((p) => p.studentId === studentId)
  },
}

export const rewards = {
  get(id: string) {
    return store().rewards.get(id)
  },
  forStudent(studentId: string) {
    return [...store().rewards.values()].filter((r) => r.studentId === studentId)
  },
  put(record: DemoRewardRecord) {
    store().rewards.set(record.id, record)
  },
  getByPayoutKey(studentId: string, key: string) {
    const id = store().payoutKeys.get(`${studentId}:${key}`)
    return id ? store().rewards.get(id) : undefined
  },
  rememberPayoutKey(studentId: string, key: string, rewardId: string) {
    store().payoutKeys.set(`${studentId}:${key}`, rewardId)
  },
  summary(studentId: string) {
    const mine = rewards.forStudent(studentId)
    const earnedSats = mine.filter((r) => r.status !== "paid").reduce((sum, r) => sum + r.amountSats, 0)
    return {
      earnedSats,
      availableSats: mine.filter((r) => r.status === "earned" || r.status === "failed").reduce((s, r) => s + r.amountSats, 0),
      reservedSats: mine.filter((r) => r.status === "reserved_for_payout" || r.status === "payout_unknown").reduce((s, r) => s + r.amountSats, 0),
      paidSats: mine.filter((r) => r.status === "paid").reduce((s, r) => s + r.amountSats, 0),
      entries: mine,
    }
  },
}

export const DEMO_ACTORS = {
  studentId: "student-demo-01",
  merchantId: "merchant-demo-01",
} as const
