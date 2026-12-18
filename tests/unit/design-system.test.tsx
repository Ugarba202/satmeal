import "@testing-library/jest-dom/vitest"

import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AmountDisplay } from "@/components/shared/amount-display"
import { StatusBadge } from "@/components/shared/status-badge"
import { SYNTHETIC_FIXTURE_LABEL } from "@/data/mock/fixtures"

describe("shared design-system components", () => {
  it("formats integer satoshi values without implying a wallet balance", () => {
    render(<AmountDisplay sats={1250} />)

    expect(screen.getByLabelText("1,250 satoshis")).toHaveTextContent("1,250 sats")
  })

  it("shows a safe fallback for non-integer amounts", () => {
    render(<AmountDisplay sats={Number.NaN} />)

    expect(screen.getByLabelText("Amount unavailable")).toHaveTextContent("— sats")
  })

  it("shows readable status text without relying on color alone", () => {
    render(<StatusBadge status="payout_unknown" />)

    expect(screen.getByText("payout unknown")).toBeVisible()
  })

  it("labels repository examples as synthetic", () => {
    expect(SYNTHETIC_FIXTURE_LABEL).toMatch(/Synthetic demo data/)
  })
})
