import { expect, test } from "@playwright/test"

test("home page presents the SatsPerks identity", async ({ page }) => {
  await page.goto("/")

  await expect(page).toHaveTitle(/SatsPerks \| Student Rewards/)
  await expect(page.getByRole("heading", { name: /Spend smarter.*Stack sats\./ })).toBeVisible()
  await expect(
    page
      .getByRole("contentinfo")
      .getByText("SatsMeal is the meal sponsorship module within Sponsored Perks."),
  ).toBeVisible()

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.screenshot({ path: "test-results/satsperks-desktop.png", fullPage: true })
  await page.setViewportSize({ width: 360, height: 800 })
  await page.screenshot({ path: "test-results/satsperks-mobile.png", fullPage: true })
})

test("public and application shells fit representative viewports", async ({ page }) => {
  for (const viewport of [
    { width: 360, height: 800 },
    { width: 768, height: 960 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto("/perks")
    await expect(page.getByRole("heading", { name: "Good morning, Demo Student" })).toBeVisible()

    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(documentWidth).toBeLessThanOrEqual(viewport.width)
  }

  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto("/merchant")
  await expect(page.getByRole("heading", { name: "Demo Campus Print Hub" })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)

  await page.goto("/sponsor")
  await expect(page.getByRole("heading", { name: "Fund useful campus benefits" })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})
