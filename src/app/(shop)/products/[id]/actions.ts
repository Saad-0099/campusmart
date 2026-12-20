"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { reviews, wishlistItems } from "@/db/schema";
import { getProduct } from "@/lib/data";
import { canReview } from "@/lib/live-data";
import { reserve } from "@/lib/orders";
import { removeProduct } from "@/lib/products";
import { getUser, requireUser } from "@/lib/session";
import { quantitySchema, reviewSchema } from "@/lib/validation";

export async function reserveProduct(productId: number, previous: unknown, formData: FormData) {
  const user = await getUser();
  if (!user) redirect(`/login?next=/products/${productId}`); // come back here after login
  if (user.role !== "buyer") return "Only buyers can reserve products";

  const quantity = quantitySchema.safeParse(formData.get("quantity"));
  if (!quantity.success) return "Choose a quantity from 1 to 10";

  const orderId = await reserve(productId, quantity.data, user.id);
  if (!orderId) return "Sorry, there is not enough stock. Someone may have just reserved it.";
  redirect(`/account/orders/${orderId}`);
}

export async function toggleWishlist(productId: number) {
  const user = await requireUser("buyer");
  const item = { userId: user.id, productId };
  const removed = await db
    .delete(wishlistItems)
    .where(and(eq(wishlistItems.userId, user.id), eq(wishlistItems.productId, productId)))
    .returning();
  if (removed.length === 0) await db.insert(wishlistItems).values(item).onConflictDoNothing();
}

export async function postReview(productId: number, previous: unknown, formData: FormData) {
  const user = await requireUser("buyer");
  const result = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) return result.error.issues[0].message;
  if (!(await canReview(productId, user.id))) return "You can review a product once, after a completed order";

  await db.insert(reviews).values({ ...result.data, productId, userId: user.id }).onConflictDoNothing();
  refresh(); // show the new review
}

// ---------- admin ----------

export async function removeReview(reviewId: number) {
  await requireUser("admin");
  await db.delete(reviews).where(eq(reviews.id, reviewId));
  refresh();
}

export async function removeListing(productId: number) {
  await requireUser("admin");
  const product = await getProduct(productId);
  if (product) await removeProduct(productId, product.vendorSlug);
  redirect("/products");
}
