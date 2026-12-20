// PRIVATE or LIVE data. Nothing here is cached, so it is always fresh and never shared between users.
import { and, count, desc, eq, ne, sql, sum } from "drizzle-orm";
import { db } from "@/db";
import { categories, orderItems, orders, productImages, products, reviews, users, vendors, wishlistItems } from "@/db/schema";

// Part of a product query: the url of its first image, or null
export const firstImage = sql<string | null>`(
  select ${productImages.url} from ${productImages}
  where ${productImages.productId} = ${products.id}
  order by ${productImages.position} limit 1
)`;

// Part of a product query: its average rating, or null. It runs inside the same query (no N+1).
export const averageRating = sql<number | null>`(
  select round(avg(${reviews.rating}), 1)::float from ${reviews}
  where ${reviews.productId} = ${products.id}
)`;

// ---------- product page ----------

export async function getStock(productId: number) {
  const [row] = await db
    .select({ stock: products.stock })
    .from(products)
    .where(and(eq(products.id, productId), eq(products.status, "published")));
  return row?.stock;
}

export async function getReviews(productId: number) {
  return db
    .select({ id: reviews.id, rating: reviews.rating, body: reviews.body, createdAt: reviews.createdAt, userName: users.name })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.productId, productId))
    .orderBy(desc(reviews.createdAt))
    .limit(20);
}

// A buyer can review a product once, and only after a completed order for it
export async function canReview(productId: number, userId: number) {
  const [completedOrders, ownReviews] = await Promise.all([
    db
      .select({ id: orders.id })
      .from(orders)
      .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
      .where(and(eq(orders.buyerId, userId), eq(orders.status, "completed"), eq(orderItems.productId, productId)))
      .limit(1),
    db.$count(reviews, and(eq(reviews.productId, productId), eq(reviews.userId, userId))),
  ]);
  return completedOrders.length > 0 && ownReviews === 0;
}

// ---------- buyer ----------

function selectOrders() {
  return db
    .select({
      id: orders.id,
      status: orders.status,
      createdAt: orders.createdAt,
      productTitle: products.title,
      quantity: orderItems.quantity,
      totalCents: orders.totalCents,
    })
    .from(orders)
    .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
    .innerJoin(products, eq(orderItems.productId, products.id))
    .orderBy(desc(orders.createdAt))
    .limit(50)
    .$dynamic();
}

export async function getOrdersByBuyer(buyerId: number) {
  return selectOrders().where(eq(orders.buyerId, buyerId));
}

// Both ids must match, so a buyer can never read another buyer's order
export async function getOrder(orderId: number, buyerId: number) {
  const [order] = await selectOrders().where(and(eq(orders.id, orderId), eq(orders.buyerId, buyerId)));
  return order;
}

export async function getWishlist(userId: number) {
  return db
    .select({
      id: products.id,
      title: products.title,
      priceCents: products.priceCents,
      vendorName: vendors.name,
      imageUrl: firstImage,
      rating: averageRating,
      categoryPath: categories.path,
    })
    .from(wishlistItems)
    .innerJoin(products, eq(wishlistItems.productId, products.id))
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(wishlistItems.userId, userId), eq(products.status, "published")));
}

// ---------- vendor ----------

export async function getVendorProducts(vendorId: number) {
  return db.select().from(products).where(eq(products.vendorId, vendorId)).orderBy(desc(products.id));
}

export async function getVendorProduct(productId: number, vendorId: number) {
  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.id, productId), eq(products.vendorId, vendorId)));
  return product;
}

export async function getProductImages(productId: number) {
  return db.select().from(productImages).where(eq(productImages.productId, productId)).orderBy(productImages.position);
}

export async function getVendorOrders(vendorId: number) {
  return selectOrders().where(eq(products.vendorId, vendorId));
}

export async function getVendorStats(vendorId: number) {
  const [[sales], productCount] = await Promise.all([
    db
      .select({ orderCount: count(), totalCents: sum(orders.totalCents).mapWith(Number) })
      .from(orders)
      .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(and(eq(products.vendorId, vendorId), ne(orders.status, "cancelled"))),
    db.$count(products, eq(products.vendorId, vendorId)),
  ]);
  return { productCount, orderCount: sales.orderCount, salesCents: sales.totalCents ?? 0 };
}

// ---------- admin ----------

export async function getAllVendors() {
  return db.select().from(vendors).orderBy(vendors.status, vendors.name);
}

export async function getPlatformStats() {
  const [userCount, pendingVendors, orderCount] = await Promise.all([
    db.$count(users),
    db.$count(vendors, eq(vendors.status, "pending")),
    db.$count(orders),
  ]);
  return { userCount, pendingVendors, orderCount };
}

export async function getOrdersByStatus() {
  return db
    .select({ status: orders.status, orders: count(), totalCents: sum(orders.totalCents).mapWith(Number) })
    .from(orders)
    .groupBy(orders.status);
}
