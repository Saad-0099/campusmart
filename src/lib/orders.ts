// Changes to orders that must be safe when many people click at the same time
import { and, eq, exists, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products, vendors } from "@/db/schema";

// Returns the new order id, or undefined when there is not enough stock.
export async function reserve(productId: number, quantity: number, buyerId: number) {
  // Transaction: either all three steps happen, or none of them
  return db.transaction(async (tx) => {
    const approvedVendors = tx.select({ id: vendors.id }).from(vendors).where(eq(vendors.status, "approved"));

    // The stock check and the change are ONE query. PostgreSQL locks the row during an update,
    // so a second buyer waits, then sees the new stock, and no longer matches "stock >= quantity".
    const [product] = await tx
      .update(products)
      .set({ stock: sql`${products.stock} - ${quantity}` })
      .where(and(
        eq(products.id, productId),
        eq(products.status, "published"),
        inArray(products.vendorId, approvedVendors),
        gte(products.stock, quantity),
      ))
      .returning({ priceCents: products.priceCents });
    if (!product) return undefined;

    // The price comes from the database, never from the browser
    const [order] = await tx
      .insert(orders)
      .values({ buyerId, totalCents: product.priceCents * quantity })
      .returning({ id: orders.id });
    await tx.insert(orderItems).values({
      orderId: order.id, productId, quantity, unitPriceCents: product.priceCents,
    });
    return order.id;
  });
}

// Which status an order must have before it can change to the new one
const allowedFrom = {
  confirmed: ["reserved"],
  completed: ["confirmed"],
  cancelled: ["reserved", "confirmed"],
} as const;

export type NewStatus = keyof typeof allowedFrom;

export function nextStatuses(current: string) {
  const all = Object.keys(allowedFrom) as NewStatus[];
  return all.filter((status) => (allowedFrom[status] as readonly string[]).includes(current));
}

export async function changeOrderStatus(orderId: number, vendorId: number, status: NewStatus) {
  await db.transaction(async (tx) => {
    const vendorItem = tx
      .select({ id: orderItems.id })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(and(eq(orderItems.orderId, orderId), eq(products.vendorId, vendorId)));

    const [changed] = await tx
      .update(orders)
      .set({ status })
      .where(and(
        eq(orders.id, orderId),
        inArray(orders.status, [...allowedFrom[status]]),
        exists(vendorItem), // only orders for this vendor's own products
      ))
      .returning();

    // A cancelled order gives its items back
    if (changed && status === "cancelled") {
      await tx
        .update(products)
        .set({ stock: sql`${products.stock} + ${orderItems.quantity}` })
        .from(orderItems)
        .where(and(eq(orderItems.orderId, orderId), eq(orderItems.productId, products.id)));
    }
  });
}
