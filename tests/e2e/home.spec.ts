import { expect, test } from "@playwright/test"

test("home page presents the SatsPerks identity", async ({ page }) => {
  await page.goto("/")

  await expect(page).toHaveTitle(/SatsPerks \| Student Rewards/)
  await expect(
    page.getByRole("heading", { name: "Everyday benefits for campus life." }),
  ).toBeVisible()
  await expect(page.getByText("SatsMeal", { exact: false })).toBeVisible()
})
