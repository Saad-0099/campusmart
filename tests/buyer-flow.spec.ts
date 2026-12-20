// A real Chrome window does what a buyer does. It needs the database. Run with: npm run test:e2e
import { expect, test } from "@playwright/test";

test("a new buyer registers, searches, reserves and sees the order", async ({ page, request }) => {
  // Register with an email that was never used before
  await page.goto("/register");
  await page.getByLabel("Name").fill("Test Buyer");
  await page.getByLabel("Email").fill(`test${Date.now()}@campus.test`);
  await page.getByLabel("Password").fill("longpassword");
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page).toHaveURL(/\/account$/);

  // Search from the home page
  await page.goto("/");
  await page.getByRole("searchbox").fill("textbook");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("heading", { name: 'Results for "textbook"' })).toBeVisible();

  // Find a result that is in stock, and open it
  const { products } = await (await request.get("/api/products?q=textbook")).json();
  let chosen;
  for (const product of products) {
    const { stock } = await (await request.get(`/api/products/${product.id}/stock`)).json();
    if (stock > 0) { chosen = product; break; }
  }
  await page.locator(`a[href="/products/${chosen.id}"]`).first().click();
  await expect(page.getByRole("heading", { level: 1, name: chosen.title })).toBeVisible();

  // Reserve it: the new order opens, and it is in "My orders"
  await page.getByRole("button", { name: "Reserve" }).click();
  await expect(page).toHaveURL(/\/account\/orders\/\d+$/);
  await expect(page.getByText(`Product: ${chosen.title}`)).toBeVisible();
  const orderId = page.url().split("/").pop();
  await page.getByRole("link", { name: "Back to my orders" }).click();
  await expect(page.getByRole("table")).toContainText(`#${orderId}`);
});

test("a guest must log in to see an account", async ({ page }) => {
  await page.goto("/account/orders");
  await expect(page).toHaveURL(/\/login\?next=/);
});
