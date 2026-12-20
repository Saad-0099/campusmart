// Product changes used by both the vendor and the admin
import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { db } from "@/db";
import { orderItems, products } from "@/db/schema";

// Every cached place where a product can appear
export function tagsFor(productId: number, vendorSlug: string) {
  return ["products", `product:${productId}`, `vendor:${vendorSlug}`];
}

// Visitors see the change immediately
export function refreshProduct(productId: number, vendorSlug: string) {
  for (const tag of tagsFor(productId, vendorSlug)) updateTag(tag);
}

export function refreshVendor(vendorSlug: string) {
  for (const tag of ["vendors", "products", `vendor:${vendorSlug}`]) updateTag(tag);
}

// The caller must check the permission first
export async function removeProduct(productId: number, vendorSlug: string) {
  // Order history needs the product, so a product with orders is hidden and not deleted
  const orderCount = await db.$count(orderItems, eq(orderItems.productId, productId));
  if (orderCount > 0) await db.update(products).set({ status: "draft" }).where(eq(products.id, productId));
  else await db.delete(products).where(eq(products.id, productId));
  refreshProduct(productId, vendorSlug);
}
