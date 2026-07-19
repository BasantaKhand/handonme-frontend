import { test, expect } from "@playwright/test";
import { loginViaApi, API } from "./helpers/auth";

test.describe("Messaging", () => {
  let token: string;
  let myId: string;
  let book: { _id: string; seller: { _id: string } | string };

  test.beforeEach(async ({ page, request }) => {
    token = await loginViaApi(page, request);
    const meRes = await request.get(`${API}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const me = await meRes.json();
    myId = me.data._id || me.data.id;

    const booksRes = await request.get(`${API}/books`);
    const books = (await booksRes.json()).data.books;
    // A book the logged-in user does not own (so "Message Seller" shows).
    book = books.find(
      (b: { seller: { _id: string } | string }) =>
        (typeof b.seller === "object" ? b.seller._id : b.seller) !== myId
    );
  });

  const sellerId = (b: { seller: { _id: string } | string }) =>
    typeof b.seller === "object" ? b.seller._id : b.seller;

  test("User can start a chat with the seller", async ({ page }) => {
    await page.goto(`/book/${book._id}`);
    await page.getByRole("button", { name: /message seller/i }).click();
    await page.waitForURL("**/chat**", { timeout: 20_000 });
    expect(page.url()).toContain("/chat");
  });

  test("User can send a message", async ({ page, request }) => {
    const chat = await (
      await request.post(`${API}/chats`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { bookId: book._id, sellerId: sellerId(book) },
      })
    ).json();

    await page.goto(`/chat?chat=${chat.data._id}`);
    const input = page.getByPlaceholder(/type a message/i);
    await input.waitFor({ timeout: 15_000 });
    await input.fill("Is this still available?");
    await page.getByRole("button", { name: /send message/i }).click();
    await expect(
      page.getByText("Is this still available?").last()
    ).toBeVisible({ timeout: 15_000 });
  });

  test("User can use a quick reply", async ({ page, request }) => {
    const chat = await (
      await request.post(`${API}/chats`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { bookId: book._id, sellerId: sellerId(book) },
      })
    ).json();

    await page.goto(`/chat?chat=${chat.data._id}`);
    // Quick reply chips are shown to the buyer.
    const chip = page.getByRole("button", { name: /what's your best price/i });
    await chip.waitFor({ timeout: 15_000 });
    await chip.click();
    await expect(
      page.getByText("What's your best price?").last()
    ).toBeVisible({ timeout: 15_000 });
  });
});
