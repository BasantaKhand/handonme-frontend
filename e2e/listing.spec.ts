import { test, expect } from "@playwright/test";
import { loginViaApi } from "./helpers/auth";

test.describe("Book listing", () => {
  test("Logged in user can list a book", async ({ page, request }) => {
    await loginViaApi(page, request);

    await page.goto("/list");
    const title = `Test Book ${Date.now()}`;
    await page.getByPlaceholder(/engineering mathematics/i).fill(title);
    await page.getByPlaceholder(/sabharwal/i).fill("Test Author");
    // Condition "Good" is selected by default; set the price.
    await page.locator('input[type="number"]').first().fill("500");

    await page.getByRole("button", { name: /publish listing/i }).click();

    await page.waitForURL("**/dashboard", { timeout: 20_000 });
    await expect(page.getByText(title)).toBeVisible({ timeout: 15_000 });
  });

  test("User must be logged in to list a book", async ({ page }) => {
    await page.goto("/list");
    await page.waitForURL("**/login", { timeout: 15_000 });
    expect(page.url()).toContain("/login");
  });
});
