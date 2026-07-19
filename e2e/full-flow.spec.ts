import { test, expect, type APIRequestContext } from "@playwright/test";
import { loginViaApi, API, DEMO } from "./helpers/auth";

// Log in a demo account via API and return its token + id.
async function apiLogin(request: APIRequestContext, email: string) {
  const res = await request.post(`${API}/auth/login`, {
    data: { email, password: "password123" },
  });
  if (!res.ok()) return null;
  const body = await res.json();
  return { token: body.data.token as string, id: body.data.user.id as string };
}

test.describe("Complete exchange journey", () => {
  test("browse → message → propose meetup → complete → review", async ({
    page,
    request,
  }) => {
    // Buyer is the demo account; seller is another demo account.
    const buyer = await apiLogin(request, DEMO.email);
    expect(buyer, "buyer login (seed the DB first)").toBeTruthy();
    const seller = await apiLogin(request, "aarav@example.com");
    expect(seller, "seller login (seed the DB first)").toBeTruthy();

    // The seller lists a fresh book so this run starts from a clean state
    // (no chat or meetup carried over from a previous run).
    const bookRes = await request.post(`${API}/books`, {
      headers: { Authorization: `Bearer ${seller!.token}` },
      data: {
        title: `E2E Flow Book ${Date.now()}`,
        author: "Seller",
        condition: "Good",
        price: 400,
      },
    });
    const book = (await bookRes.json()).data;

    // Authenticate the browser as the buyer.
    await loginViaApi(page, request);

    // Create the chat via API, then open it in the UI.
    const chat = (
      await request.post(`${API}/chats`, {
        headers: { Authorization: `Bearer ${buyer!.token}` },
        data: { bookId: book._id, sellerId: seller!.id },
      })
    ).json();
    const chatId = (await chat).data._id;

    await page.goto(`/chat?chat=${chatId}`);

    // Send a message.
    const input = page.getByPlaceholder(/type a message/i);
    await input.waitFor({ timeout: 15_000 });
    await input.fill("I want to buy this");
    await page.getByRole("button", { name: /send message/i }).click();
    await expect(page.getByText("I want to buy this").last()).toBeVisible();

    // Propose a meetup through the modal.
    await page.getByRole("button", { name: /propose meetup/i }).first().click();
    const dialog = page.getByRole("dialog");
    await dialog.locator('input[type="date"]').fill("2026-08-15");
    await dialog.locator('input[type="time"]').fill("15:00");
    await dialog
      .getByPlaceholder(/where would you like to meet/i)
      .fill("TU Campus Gate");
    await dialog.getByRole("button", { name: /propose meetup/i }).click();
    await expect(dialog).toBeHidden({ timeout: 15_000 });

    // Seller confirms and marks complete via API.
    const meetup = (
      await request.get(`${API}/meetups/chat/${chatId}`, {
        headers: { Authorization: `Bearer ${seller!.token}` },
      })
    ).json();
    const meetupId = (await meetup).data._id;

    await request.put(`${API}/meetups/${meetupId}/respond`, {
      headers: { Authorization: `Bearer ${seller!.token}` },
      data: { action: "confirm" },
    });
    await request.put(`${API}/meetups/${meetupId}/complete`, {
      headers: { Authorization: `Bearer ${seller!.token}` },
    });

    // Re-open the chat (the page cleans the ?chat param after first load, so
    // navigate with it again rather than reloading). Buyer marks complete →
    // becomes the final completion → redirected to the celebration screen.
    await page.goto(`/chat?chat=${chatId}`);
    const completeBtn = page
      .getByRole("button", { name: /mark (as )?complete/i })
      .first();
    await completeBtn.waitFor({ timeout: 20_000 });
    await completeBtn.click();

    await page.waitForURL("**/complete**", { timeout: 20_000 });
    await expect(
      page.getByRole("heading", { name: /exchange complete/i })
    ).toBeVisible();

    // Leave a review.
    await page.getByRole("button", { name: /submit review/i }).click();
    await page.waitForURL("**/dashboard", { timeout: 20_000 });
  });
});
