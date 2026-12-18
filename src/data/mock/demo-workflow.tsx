"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react"

export type DemoPaymentState = "pending" | "paid_simulated" | "failed" | "expired" | "unknown"
export type DemoPayoutState = "not_requested" | "pending_simulated" | "paid_simulated" | "failed" | "unknown"

export interface DemoWorkflowState {
  payment: DemoPaymentState
  selectedOfferId: string
  offerFulfilled: boolean
  earnedRewardSats: number
  payout: DemoPayoutState
  mealsFunded: number
  selectedMealQuantity: number
  sponsorshipPayment: "pending" | "settled_simulated" | "failed" | "unknown"
  mealClaimed: boolean
  mealClaimUsedToday: boolean
  mealClaimExpired: boolean
  mealRedeemed: boolean
  replayRejected: boolean
}

const initialState: DemoWorkflowState = {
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

const storageKey = "satsperks-demo-workflow-v1"
export type DemoBackendMode = "server" | "local"

const DemoWorkflowContext = createContext<{
  state: DemoWorkflowState
  update: (patch: Partial<DemoWorkflowState>) => void
  reset: () => void
  backendMode: DemoBackendMode
} | null>(null)

let snapshot = initialState
let initialized = false
const listeners = new Set<() => void>()

function getSnapshot() {
  if (typeof window !== "undefined" && !initialized) {
    initialized = true
    try {
      const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "null")
      if (value && typeof value === "object") {
        const stored = value as Partial<DemoWorkflowState>
        snapshot = {
          payment: isIn(stored.payment, ["pending", "paid_simulated", "failed", "expired", "unknown"]) ? stored.payment : initialState.payment,
          selectedOfferId: isIn(stored.selectedOfferId, ["offer-demo-01", "offer-demo-books", "offer-demo-meal"]) ? stored.selectedOfferId : initialState.selectedOfferId,
          offerFulfilled: stored.offerFulfilled === true,
          earnedRewardSats: stored.offerFulfilled === true && typeof stored.earnedRewardSats === "number" && Number.isSafeInteger(stored.earnedRewardSats) ? Math.max(0, stored.earnedRewardSats) : 0,
          payout: isIn(stored.payout, ["not_requested", "pending_simulated", "paid_simulated", "failed", "unknown"]) ? stored.payout : initialState.payout,
          mealsFunded: typeof stored.mealsFunded === "number" && Number.isSafeInteger(stored.mealsFunded) ? Math.max(0, Math.min(100, stored.mealsFunded)) : 0,
          selectedMealQuantity: typeof stored.selectedMealQuantity === "number" && Number.isSafeInteger(stored.selectedMealQuantity) ? Math.max(1, Math.min(10, stored.selectedMealQuantity)) : 1,
          sponsorshipPayment: isIn(stored.sponsorshipPayment, ["pending", "settled_simulated", "failed", "unknown"]) ? stored.sponsorshipPayment : initialState.sponsorshipPayment,
          mealClaimed: stored.mealClaimed === true,
          mealClaimUsedToday: stored.mealClaimUsedToday === true,
          mealClaimExpired: stored.mealClaimExpired === true,
          mealRedeemed: stored.mealRedeemed === true,
          replayRejected: stored.replayRejected === true,
        }
      }
    } catch {
      snapshot = initialState
    }
  }
  return snapshot
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function setSnapshot(next: DemoWorkflowState) {
  snapshot = next
  try {
    localStorage.setItem(storageKey, JSON.stringify(snapshot))
  } catch {
    // In-memory demonstration state remains available without browser storage.
  }
  listeners.forEach((listener) => listener())
}

interface DemoStateResponse {
  data?: { state: DemoWorkflowState; version: number }
}

export function DemoWorkflowProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => initialState)
  const [backendMode, setBackendMode] = useState<DemoBackendMode>("local")
  const postingRef = useRef(false)
  const knownVersionRef = useRef<number | null>(null)

  const adoptServerState = useCallback((next: DemoWorkflowState, version: number) => {
    if (knownVersionRef.current === version) return
    initialized = true
    knownVersionRef.current = version
    setSnapshot(next)
    setBackendMode("server")
  }, [])

  const fetchServerState = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch("/api/v1/demo/state", { cache: "no-store" })
      if (!response.ok) return false
      const body = (await response.json()) as DemoStateResponse
      if (!body.data) return false
      adoptServerState(body.data.state, body.data.version)
      return true
    } catch {
      return false
    }
  }, [adoptServerState])

  // Server is the source of truth when reachable: adopt on mount, then poll
  // so merchant/sponsor actions in another tab or window appear here too.
  useEffect(() => {
    void fetchServerState()
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible" || postingRef.current) return
      void fetchServerState()
    }, 2500)
    return () => clearInterval(timer)
  }, [fetchServerState])

  const value = {
    state,
    backendMode,
    update: (patch: Partial<DemoWorkflowState>) => {
      // Optimistic local apply keeps the UI instant; the server then
      // validates the patch and its canonical state wins.
      initialized = true
      setSnapshot({ ...getSnapshot(), ...patch })
      postingRef.current = true
      void (async () => {
        try {
          const response = await fetch("/api/v1/demo/workflow/patch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ patch }),
          })
          if (!response.ok) throw new Error("patch rejected")
          const body = (await response.json()) as DemoStateResponse
          if (body.data) adoptServerState(body.data.state, body.data.version)
        } catch {
          setBackendMode("local")
        } finally {
          postingRef.current = false
        }
      })()
    },
    reset: () => {
      initialized = true
      setSnapshot(initialState)
      try {
        localStorage.removeItem(storageKey)
      } catch {
        // Resetting in-memory state remains available without browser storage.
      }
      postingRef.current = true
      void (async () => {
        try {
          const response = await fetch("/api/v1/demo/reset", { method: "POST" })
          if (!response.ok) throw new Error("reset failed")
          const body = (await response.json()) as DemoStateResponse
          if (body.data) adoptServerState(body.data.state, body.data.version)
          else setBackendMode("local")
        } catch {
          setBackendMode("local")
        } finally {
          postingRef.current = false
        }
      })()
    },
  }

  return <DemoWorkflowContext.Provider value={value}>{children}</DemoWorkflowContext.Provider>
}

export function useDemoWorkflow() {
  const context = useContext(DemoWorkflowContext)
  if (!context) throw new Error("useDemoWorkflow must be used within DemoWorkflowProvider")
  return context
}

function isIn<T extends string>(value: unknown, values: readonly T[]): value is T {
  return typeof value === "string" && values.includes(value as T)
}
