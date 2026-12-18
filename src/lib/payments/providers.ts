import "server-only"

import { createHash } from "node:crypto"

/**
 * Payment provider adapters (docs/05_PAYMENT_AND_REWARDS.md).
 *
 * Two separate money flows, never one wallet for both:
 *  - MerchantReceivingProvider: create + lookup incoming invoices (student pays merchant).
 *  - RewardPayoutProvider: pay a student-submitted invoice (platform pays cashback).
 *
 * Modes are selected by server-only env vars:
 *  - MERCHANT_NWC_URL / ALBY_VENDOR_NWC_URL set  -> real Alby NWC sandbox wallet.
 *  - REWARD_PAYOUT_NWC_URL set                   -> real Alby NWC sandbox payout wallet.
 *  - otherwise                                   -> labelled mock provider (demo only).
 *
 * Connection strings are never logged, returned, or sent to the browser.
 * An error/timeout while paying is `unknown`, never `failed` — an ambiguous
 * outgoing payment must be reconciled, never blindly retried.
 */

export type ProviderMode = "mock" | "alby_nwc"

export interface CreatedInvoice {
  providerInvoiceId: string
  paymentHash: string
  bolt11: string
  amountMsats: number
  expiresAt: string
  mode: ProviderMode
}

export interface InvoiceLookup {
  direction: "incoming" | "outgoing"
  amountMsats: number
  paymentHash: string
  state: "pending" | "settled" | "expired" | "failed" | "unknown"
  settledAt?: string
}

export interface PayoutResult {
  state: "paid" | "failed" | "unknown"
  paymentHash?: string
  feesMsats?: number
  mode: ProviderMode
}

export interface MerchantReceivingProvider {
  readonly mode: ProviderMode
  createInvoice(input: { purchaseId: string; amountSats: number; description: string; expirySeconds: number }): Promise<CreatedInvoice>
  lookupInvoice(input: { paymentHash: string }): Promise<InvoiceLookup>
}

export interface RewardPayoutProvider {
  readonly mode: ProviderMode
  payInvoice(input: { payoutId: string; bolt11: string }): Promise<PayoutResult>
}

function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex")
}

function assertSafeSats(amountSats: number): number {
  if (!Number.isSafeInteger(amountSats) || amountSats <= 0) throw new Error("Amount must be a positive integer number of satoshis")
  const msats = amountSats * 1000
  if (!Number.isSafeInteger(msats)) throw new Error("Amount exceeds safe integer bounds")
  return msats
}

// ---------------------------------------------------------------------------
// Mock provider (demo only — clearly labelled, moves no money)
// ---------------------------------------------------------------------------

const mockSettledHashes = new Set<string>()

export const mockMerchantProvider: MerchantReceivingProvider = {
  mode: "mock",
  async createInvoice({ purchaseId, amountSats, expirySeconds }) {
    const amountMsats = assertSafeSats(amountSats)
    const paymentHash = sha256Hex(`mock:${purchaseId}:${amountMsats}`)
    return {
      providerInvoiceId: `mock-${paymentHash.slice(0, 16)}`,
      paymentHash,
      // Not a BOLT11 invoice: deliberately unpayable and labelled as mock.
      bolt11: `mock-invoice:${paymentHash.slice(0, 24)}`,
      amountMsats,
      expiresAt: new Date(Date.now() + expirySeconds * 1000).toISOString(),
      mode: "mock",
    }
  },
  async lookupInvoice({ paymentHash }) {
    return {
      direction: "incoming",
      amountMsats: 0,
      paymentHash,
      state: mockSettledHashes.has(paymentHash) ? "settled" : "pending",
    }
  },
}

/** Demo-only: mark a mock invoice settled (stands in for a wallet payment). */
export function simulateMockSettlement(paymentHash: string): void {
  mockSettledHashes.add(paymentHash)
}

export const mockRewardPayoutProvider: RewardPayoutProvider = {
  mode: "mock",
  async payInvoice({ payoutId, bolt11 }) {
    return { state: "paid", paymentHash: sha256Hex(`mock-payout:${payoutId}:${bolt11}`), mode: "mock" }
  },
}

// ---------------------------------------------------------------------------
// Alby NWC sandbox provider (real SDK, real calls, sandbox wallets only)
// ---------------------------------------------------------------------------

async function loadNWCClient(connectionUrl: string) {
  const { NWCClient } = await import("@getalby/sdk")
  return new NWCClient({ nostrWalletConnectUrl: connectionUrl })
}

function mapLookupState(state: string): InvoiceLookup["state"] {
  if (state === "settled") return "settled"
  if (state === "pending" || state === "accepted") return "pending"
  if (state === "failed") return "failed"
  return "unknown"
}

export function createAlbyMerchantProvider(connectionUrl: string): MerchantReceivingProvider {
  return {
    mode: "alby_nwc",
    async createInvoice({ amountSats, description, expirySeconds }) {
      const amountMsats = assertSafeSats(amountSats)
      const client = await loadNWCClient(connectionUrl)
      try {
        const tx = await client.makeInvoice({ amount: amountMsats, description, expiry: expirySeconds })
        return {
          providerInvoiceId: tx.payment_hash,
          paymentHash: tx.payment_hash,
          bolt11: tx.invoice,
          amountMsats: tx.amount,
          expiresAt: tx.expires_at ? new Date(tx.expires_at * 1000).toISOString() : new Date(Date.now() + expirySeconds * 1000).toISOString(),
          mode: "alby_nwc",
        }
      } finally {
        client.close()
      }
    },
    async lookupInvoice({ paymentHash }) {
      const client = await loadNWCClient(connectionUrl)
      try {
        const tx = await client.lookupInvoice({ payment_hash: paymentHash })
        return {
          direction: tx.type,
          amountMsats: tx.amount,
          paymentHash: tx.payment_hash,
          state: mapLookupState(tx.state),
          settledAt: tx.settled_at ? new Date(tx.settled_at * 1000).toISOString() : undefined,
        }
      } catch {
        // Provider unreachable/ambiguous: report unknown, never settled.
        return { direction: "incoming", amountMsats: 0, paymentHash, state: "unknown" }
      } finally {
        client.close()
      }
    },
  }
}

export function createAlbyRewardPayoutProvider(connectionUrl: string): RewardPayoutProvider {
  return {
    mode: "alby_nwc",
    async payInvoice({ bolt11 }) {
      const client = await loadNWCClient(connectionUrl)
      try {
        const result = await client.payInvoice({ invoice: bolt11 })
        return { state: "paid", paymentHash: sha256Hex(bolt11), feesMsats: result.fees_paid, mode: "alby_nwc" }
      } catch {
        // Ambiguous outgoing payment: locked as unknown until reconciled.
        return { state: "unknown", mode: "alby_nwc" }
      } finally {
        client.close()
      }
    },
  }
}

// ---------------------------------------------------------------------------
// Mode resolution (server-only env; values never leave the server)
// ---------------------------------------------------------------------------

export interface PaymentModes {
  merchant: ProviderMode
  payout: ProviderMode
}

export function getPaymentModes(): PaymentModes {
  const merchantUrl = process.env.MERCHANT_NWC_URL || process.env.ALBY_VENDOR_NWC_URL
  return {
    merchant: merchantUrl ? "alby_nwc" : "mock",
    payout: process.env.REWARD_PAYOUT_NWC_URL ? "alby_nwc" : "mock",
  }
}

export function getMerchantProvider(): MerchantReceivingProvider {
  const url = process.env.MERCHANT_NWC_URL || process.env.ALBY_VENDOR_NWC_URL
  return url ? createAlbyMerchantProvider(url) : mockMerchantProvider
}

export function getRewardPayoutProvider(): RewardPayoutProvider {
  return process.env.REWARD_PAYOUT_NWC_URL
    ? createAlbyRewardPayoutProvider(process.env.REWARD_PAYOUT_NWC_URL)
    : mockRewardPayoutProvider
}

/** Validate a submitted BOLT11 invoice for a payout of exactly `expectedSats`. */
export async function validateBolt11ForAmount(
  bolt11: string,
  expectedSats: number,
): Promise<{ ok: true; paymentHash: string } | { ok: false; reason: string }> {
  const trimmed = bolt11.trim()
  if (!trimmed.toLowerCase().startsWith("lnbc")) return { ok: false, reason: "Invoice does not look like a mainnet BOLT11 invoice (lnbc…)" }
  try {
    const { decodeInvoice } = await import("@getalby/lightning-tools")
    const decoded = decodeInvoice(trimmed)
    if (!decoded) return { ok: false, reason: "Could not decode invoice" }
    if (decoded.satoshi !== expectedSats) return { ok: false, reason: `Invoice amount is ${decoded.satoshi} sats, expected exactly ${expectedSats} sats` }
    if (decoded.expiry !== undefined && decoded.timestamp + decoded.expiry < Math.floor(Date.now() / 1000)) {
      return { ok: false, reason: "Invoice has expired" }
    }
    return { ok: true, paymentHash: decoded.paymentHash }
  } catch {
    return { ok: false, reason: "Invoice decoding failed" }
  }
}
