"use cache";
// PUBLIC data. "use cache" at the top means the result of every function here is saved and shared.
// cacheLife: refresh after 60 seconds (time-based ISR).
// cacheTag: a name we can use to refresh the data earlier (on-demand ISR).
import { and, asc, count, desc, eq, gte, ilike, like, lt, lte, or, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { categories, productImages, products, vendors } from "@/db/schema";
import type { Filters } from "./filters";
import { averageRating, firstImage } from "./live-data";

const PAGE_SIZE = 12;

export type Product = Awaited<ReturnType<typeof getFeaturedProducts>>[number];
export type Category = Awaited<ReturnType<typeof getCategories>>[number];

// Visitors see only published products from approved vendors
const isPublic = and(eq(products.status, "published"), eq(vendors.status, "approved"));

// One query with joins, so the vendor name does not need an extra query per product
function selectProducts() {
  return db
    .select({
      id: products.id,
      title: products.title,
      description: products.description,
      priceCents: products.priceCents,
      vendorName: vendors.name,
      vendorSlug: vendors.slug,
      categoryPath: categories.path,
      imageUrl: firstImage,
      rating: averageRating,
    })
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .$dynamic();
}

// "books" also includes "books/engineering" and everything below it
function inCategory(path: string) {
  return or(eq(categories.path, path), like(categories.path, `${path}/%`));
}

// Every word must appear in the title or the description
function matchesSearch(q: string) {
  const words = q.split(/\s+/).filter(Boolean);
  return and(...words.map((word) => or(ilike(products.title, `%${word}%`), ilike(products.description, `%${word}%`))));
}

export async function getFeaturedProducts() {
  cacheLife("catalogue");
  cacheTag("products");
  return selectProducts().where(isPublic).orderBy(desc(products.id)).limit(6);
}

export async function searchProducts(filters: Filters) {
  cacheLife("catalogue");
  cacheTag("products");

  // and() ignores the conditions that are undefined
  const where = and(
    isPublic,
    matchesSearch(filters.q),
    filters.category ? inCategory(filters.category) : undefined,
    filters.min ? gte(products.priceCents, Math.round(filters.min * 100)) : undefined,
    filters.max ? lte(products.priceCents, Math.round(filters.max * 100)) : undefined,
  );

  // Keyset pagination: continue after the last product of the previous page.
  // The database jumps to that place in the index. OFFSET would read and throw away all earlier rows.
  const [price, id] = filters.after.split("-").map(Number);
  const position = sql`(${products.priceCents}, ${products.id})`;
  const sorting = {
    newest: { order: [desc(products.id)], after: lt(products.id, id) },
    "price-low": { order: [asc(products.priceCents), asc(products.id)], after: sql`${position} > (${price}, ${id})` },
    "price-high": { order: [desc(products.priceCents), desc(products.id)], after: sql`${position} < (${price}, ${id})` },
  }[filters.sort];

  const [rows, [{ total }]] = await Promise.all([
    selectProducts()
      .where(and(where, filters.after ? sorting.after : undefined))
      .orderBy(...sorting.order)
      .limit(PAGE_SIZE + 1), // one extra row tells us if there is a next page
    db
      .select({ total: count() })
      .from(products)
      .innerJoin(vendors, eq(products.vendorId, vendors.id))
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(where),
  ]);

  const page = rows.slice(0, PAGE_SIZE);
  const last = page.at(-1);
  const nextCursor = last && rows.length > PAGE_SIZE ? `${last.priceCents}-${last.id}` : undefined;
  return { products: page, total, totalPages: Math.ceil(total / PAGE_SIZE), nextCursor };
}

// For GET /api/products: the cursor is the id of the last product the client already has
export async function getProductsAfter(q: string, category: string, cursor?: number) {
  cacheLife("catalogue");
  cacheTag("products");
  return selectProducts()
    .where(and(
      isPublic,
      matchesSearch(q),
      category ? inCategory(category) : undefined,
      cursor ? lt(products.id, cursor) : undefined,
    ))
    .orderBy(desc(products.id))
    .limit(10);
}

export async function getProduct(id: number) {
  cacheLife("catalogue");
  cacheTag(`product:${id}`);
  const [product] = await selectProducts().where(and(isPublic, eq(products.id, id)));
  if (!product) return undefined;

  cacheTag(`vendor:${product.vendorSlug}`); // also refresh when the vendor is renamed or suspended
  const images = await db
    .select({ url: productImages.url })
    .from(productImages)
    .where(eq(productImages.productId, id))
    .orderBy(productImages.position);
  return { ...product, images: images.map((image) => image.url) };
}

export async function getProductsByCategory(path: string) {
  cacheLife("catalogue");
  cacheTag("products");
  return selectProducts().where(and(isPublic, inCategory(path))).orderBy(desc(products.id)).limit(24);
}

export async function getProductsByVendor(slug: string) {
  cacheLife("catalogue");
  cacheTag(`vendor:${slug}`);
  return selectProducts().where(and(isPublic, eq(vendors.slug, slug))).orderBy(desc(products.id)).limit(24);
}

export async function getCategories() {
  cacheLife("catalogue");
  cacheTag("categories");
  return db.select().from(categories).orderBy(categories.path);
}

export async function getVendors() {
  cacheLife("catalogue");
  cacheTag("vendors");
  return db.select().from(vendors).where(eq(vendors.status, "approved")).orderBy(vendors.name);
}

export async function getVendor(slug: string) {
  cacheLife("catalogue");
  cacheTag(`vendor:${slug}`);
  const [vendor] = await db.select().from(vendors).where(and(eq(vendors.slug, slug), eq(vendors.status, "approved")));
  return vendor;
}

// For sitemap.ts
export async function getAllProductIds() {
  cacheLife("catalogue");
  cacheTag("products");
  return db
    .select({ id: products.id, updatedAt: products.updatedAt })
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .where(isPublic);
}
