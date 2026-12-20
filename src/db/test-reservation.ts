// Proof that the last unit cannot be sold twice. Run with: npm run test:reserve
// It creates a product with stock 1, lets 20 buyers reserve it at the same moment, then cleans up.
import { eq, inArray } from "drizzle-orm";
import { reserve } from "@/lib/orders";
import { db, pool } from "./index";
import { categories, orderItems, orders, products, users, vendors } from "./schema";

async function test() {
  const [vendor] = await db.select().from(vendors).where(eq(vendors.status, "approved")).limit(1);
  const [category] = await db.select().from(categories).limit(1);
  const buyers = await db.select().from(users).where(eq(users.role, "buyer")).limit(20);
  const [product] = await db.insert(products).values({
    vendorId: vendor.id, categoryId: category.id, title: "Last unit test", description: "Only for the test",
    priceCents: 10000, stock: 1, status: "published",
  }).returning();

  const results = await Promise.all(buyers.map((buyer) => reserve(product.id, 1, buyer.id)));
  const orderIds = results.filter((id) => id !== undefined);
  const [after] = await db.select().from(products).where(eq(products.id, product.id));

  results.forEach((id, i) => console.log(`${buyers[i].name}: ${id ? `SUCCESS, order #${id}` : "not enough stock"}`));
  console.log(`\nBuyers: ${buyers.length}, successful: ${orderIds.length}, stock left: ${after.stock}`);
  const passed = orderIds.length === 1 && after.stock === 0;
  console.log(passed ? "PASSED: exactly one buyer got the last unit" : "FAILED");
  if (!passed) process.exitCode = 1;

  await db.delete(orderItems).where(eq(orderItems.productId, product.id));
  if (orderIds.length) await db.delete(orders).where(inArray(orders.id, orderIds));
  await db.delete(products).where(eq(products.id, product.id));
}

test().finally(() => pool.end());
