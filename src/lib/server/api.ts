import "server-only"

import { randomUUID } from "node:crypto"
import { NextResponse } from "next/server"

export function apiOk(data: unknown, init?: { status?: number }) {
  return NextResponse.json({ data }, { status: init?.status ?? 200, headers: { "Cache-Control": "no-store" } })
}

export function apiError(code: string, message: string, init?: { status?: number }) {
  return NextResponse.json(
    { error: { code, message, requestId: randomUUID() } },
    { status: init?.status ?? 400, headers: { "Cache-Control": "no-store" } },
  )
}

export function requireIdempotencyKey(request: Request): string | null {
  const key = request.headers.get("idempotency-key")?.trim()
  return key && key.length >= 8 && key.length <= 128 ? key : null
}
