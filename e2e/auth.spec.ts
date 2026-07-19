import { test, expect } from "@playwright/test";
import { loginViaUI, DEMO } from "./helpers/auth";

test.describe("Authentication", () => {
  test("User can sign up with a new account", async ({ page }) => {
    const email = `e2e_${Date.now()}@example.com`;
    await page.goto("/signup");
    await page.locator('input[type="email"]').fill(email);

    // Name is the first text input; location the combobox.
    await page.getByPlaceholder("Basanta Thakuri").fill("E2E Tester");
    await page.getByPlaceholder(/type or pick/i).fill("Kathmandu");
    await page.getByPlaceholder("At least 6 characters").fill("password123");
    await page.getByPlaceholder("Re-enter your password").fill("password123");

    await page.getByRole("button", { name: /create account/i }).click();
    await page.waitForURL("**/verify**", { timeout: 15_000 });
    expect(page.url()).toContain("/verify");
  });

  test("User can login with an existing account", async ({ page }) => {
    await loginViaUI(page);
    expect(page.url()).toContain("/dashboard");
    // Navbar shows the account/avatar menu when logged in.
    await expect(page.getByRole("button", { name: /account menu/i })).toBeVisible();
  });

  test("User is redirected to login when accessing a protected page", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await page.waitForURL("**/login", { timeout: 15_000 });
    expect(page.url()).toContain("/login");
  });

  test("User can logout", async ({ page }) => {
    await loginViaUI(page);
    await page.getByRole("button", { name: /account menu/i }).click();
    await page.getByRole("button", { name: /log out/i }).click();
    await page.waitForURL("**/", { timeout: 15_000 });
    // Logged-out navbar shows a Log in link.
    await expect(page.getByRole("link", { name: /log in/i })).toBeVisible();
  });
});
