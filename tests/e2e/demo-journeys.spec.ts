import { expect, test } from "@playwright/test"

test.beforeEach(async ({ page, request }) => {
  // Server-backed demo state is shared across tests: reset it via the API.
  await request.post("/api/v1/demo/reset")
  // Clear demo state once per test tab — not on every reload, or mid-journey
  // page.goto() would wipe the shared workflow (localStorage persistence is intended).
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("satsperks-demo-cleared")) {
      localStorage.removeItem("satsperks-demo-workflow-v1")
      sessionStorage.setItem("satsperks-demo-cleared", "1")
    }
  })
})

test("student purchase, merchant fulfilment, reward claim and unknown payout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/perks/offers/offer-demo-01")
  await expect(page.getByRole("heading", { name: "Student printing offer" })).toBeVisible()
  await page.getByRole("button", { name: "Continue to demo checkout" }).click()
  await expect(page.getByText("No invoice or QR is generated.")).toBeVisible()
  await page.getByRole("button", { name: "Simulate paid" }).click()
  await page.getByRole("link", { name: "Continue to demo fulfilment" }).click()
  await expect(page).toHaveURL(/\/perks\/redeem\/demo-purchase/)
  await expect(page.getByRole("heading", { name: "Your demo purchase" })).toBeVisible()
  await page.getByRole("link", { name: "Open merchant fulfilment demo" }).click()
  await page.getByLabel("Manual demo order code").fill("DEMO-ORDER")
  await page.getByRole("button", { name: "Verify" }).click()
  await page.getByRole("button", { name: "Confirm demo handover" }).click()
  await page.getByRole("button", { name: "Confirm demo handover" }).last().click()
  await expect(page.getByText(/Handover marked complete · simulated/)).toBeVisible()
  await page.getByRole("button", { name: /Try replay/ }).click()
  await expect(page.getByText(/Replay rejected/)).toBeVisible()
  await page.goto("/perks/rewards")
  await expect(page.getByText("9 sats", { exact: false }).first()).toBeVisible()
  await page.getByRole("link", { name: "Claim one reward" }).click()
  await page.getByLabel("Non-routable demo invoice label").fill("DEMO-INVOICE-9-SATS")
  await page.getByRole("button", { name: "Create demo payout attempt" }).click()
  await expect(page.getByText(/pending · simulated/).first()).toBeVisible()
  await page.getByRole("button", { name: "Mark unknown · locked" }).click()
  await expect(page.getByText(/Unknown remains locked/).first()).toBeVisible()
})

test("sponsor funds SatsMeal demo capacity, student claims, vendor redeems once", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto("/sponsor/meals")
  await page.getByRole("link", { name: /Campus lunch sponsorship/ }).click()
  await page.getByLabel(/Quantity/).fill("2")
  await page.getByRole("button", { name: "Continue to demo checkout" }).click()
  await page.getByRole("button", { name: "Simulate settlement" }).click()
  await page.getByRole("link", { name: "Open student meal view" }).click()
  await expect(page.getByText("2 sample meals available")).toBeVisible()
  await page.getByRole("button", { name: "Claim sponsored meal" }).click()
  await page.getByRole("link", { name: "View my meal voucher" }).click()
  await expect(page.getByRole("img", { name: /Demo QR/ })).toBeVisible()
  await page.getByRole("link", { name: "Open vendor redemption demo" }).click()
  await page.getByLabel("Manual demo code").fill("DEMO-MEAL")
  await page.getByRole("button", { name: "Verify voucher" }).click()
  await page.getByRole("button", { name: "Confirm handover" }).click()
  await page.getByRole("button", { name: "Confirm demo handover" }).click()
  await expect(page.getByText("Redeemed · simulated", { exact: true }).first()).toBeVisible()
  await page.getByRole("button", { name: "Verify voucher" }).click()
  await expect(page.getByText("Already redeemed · replay rejected")).toBeVisible()
  await page.goto("/sponsor/impact")
  await expect(page.getByText("Funded", { exact: true })).toBeVisible()
  await expect(page.getByText("2", { exact: true })).toBeVisible()
  await expect(page.getByText("Claimed", { exact: true })).toBeVisible()
  await expect(page.getByText("Redeemed", { exact: true })).toBeVisible()
})

test("admin approvals are labelled local review demos", async ({ page }) => {
  await page.goto("/admin")
  await expect(page.getByRole("heading", { name: "Administration" })).toBeVisible()
  await page.getByRole("button", { name: "Approve demo" }).first().click()
  await page.getByRole("button", { name: "Confirm approved" }).click()
  await expect(page.getByText("approved", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Exceptions" }).click()
  await expect(page.getByText("No matching demo records.")).toBeVisible()
})
