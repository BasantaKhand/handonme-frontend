import { type Page, type APIRequestContext, expect } from "@playwright/test";

export const API = "http://localhost:5000/api";
const TOKEN_KEY = "handonme_token";

export const DEMO = { email: "basanta@example.com", password: "password123" };

/** Log in through the UI and wait for the dashboard. */
export async function loginViaUI(
  page: Page,
  email = DEMO.email,
  password = DEMO.password
) {
  await page.goto("/login");
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole("button", { name: /log in/i }).click();
  await page.waitForURL("**/dashboard", { timeout: 15_000 });
}

/**
 * Log in via the API and inject the token into localStorage before the app
 * boots. Much faster than the UI for tests that just need to be authenticated.
 */
export async function loginViaApi(
  page: Page,
  request: APIRequestContext,
  email = DEMO.email,
  password = DEMO.password
) {
  const res = await request.post(`${API}/auth/login`, {
    data: { email, password },
  });
  expect(res.ok(), "API login should succeed (is the DB seeded?)").toBeTruthy();
  const body = await res.json();
  const token = body?.data?.token as string | undefined;
  expect(token, "login response should include a token").toBeTruthy();

  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    [TOKEN_KEY, token] as [string, string]
  );
  return token as string;
}
