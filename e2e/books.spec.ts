import { test, expect } from "@playwright/test";

test.describe("Book browsing", () => {
  test("User can browse books on the home page", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /books in kathmandu/i })
    ).toBeVisible();
    // At least one book card (links to a book detail page) should render.
    await expect(page.locator('a[href^="/book/"]').first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("User can search for books", async ({ page }) => {
    await page.goto("/search");
    await page
      .getByPlaceholder(/search books/i)
      .fill("Engineering");
    await page.getByRole("button", { name: /^search$/i }).click();
    // Results grid should contain book cards.
    await expect(page.locator('a[href^="/book/"]').first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("User can filter books by condition", async ({ page }) => {
    await page.goto("/search");
    // The sidebar has a "Good" condition checkbox.
    await page.getByRole("checkbox", { name: "Good" }).check();
    // Cards should still render (filtered set); at least the grid is present.
    await expect(page.locator('a[href^="/book/"]').first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("User can view book details", async ({ page }) => {
    await page.goto("/search");
    const firstCard = page.locator('a[href^="/book/"]').first();
    await firstCard.waitFor({ timeout: 15_000 });
    await firstCard.click();
    await page.waitForURL("**/book/**");
    // Message Seller button appears for a book you don't own (logged out
    // still shows it; clicking would prompt login).
    await expect(
      page.getByRole("button", { name: /message seller/i })
    ).toBeVisible();
  });
});
