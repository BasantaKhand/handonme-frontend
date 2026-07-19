import { test, expect } from "@playwright/test";
import { loginViaApi } from "./helpers/auth";

test.describe("Dashboard", () => {
  test.beforeEach(async ({ page, request }) => {
    await loginViaApi(page, request);
  });

  test("User can view dashboard stats", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByText("Total Exchanges")).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("Active Listings")).toBeVisible();
    await expect(page.getByText("Average Rating")).toBeVisible();
    // The My Listings section is identified by its "+ Add New" action.
    await expect(page.getByRole("link", { name: /add new/i })).toBeVisible();
  });

  test("User can view their listings", async ({ page }) => {
    await page.goto("/dashboard");
    // The demo account (basanta) has seeded listings; each row has a View link.
    await expect(page.getByRole("link", { name: /^view$/i }).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("User can navigate to Exchange History", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByRole("link", { name: /exchange history/i }).click();
    await page.waitForURL("**/dashboard/exchanges", { timeout: 15_000 });
    // Page-specific subtitle confirms we're on the exchange history view.
    await expect(
      page.getByText(/your completed exchanges/i)
    ).toBeVisible();
  });
});
