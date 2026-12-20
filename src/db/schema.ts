import { sql } from "drizzle-orm";
import {
  type AnyPgColumn, check, index, integer, pgEnum, pgTable, primaryKey, text, timestamp, unique,
} from "drizzle-orm/pg-core";

// Names like passwordHash become password_hash in the database (casing option in db/index.ts).
// Every index below helps one query that we measured with: npm run db:performance

export const userRole = pgEnum("user_role", ["buyer", "vendor", "admin"]);
export const vendorStatus = pgEnum("vendor_status", ["pending", "approved", "suspended"]);
export const productStatus = pgEnum("product_status", ["draft", "published"]);
export const orderStatus = pgEnum("order_status", ["reserved", "confirmed", "completed", "cancelled"]);

const id = () => integer().primaryKey().generatedAlwaysAsIdentity();
const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: id(),
  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  name: text().notNull(),
  role: userRole().notNull().default("buyer"),
  createdAt: createdAt(),
});

export const vendors = pgTable("vendors", {
  id: id(),
  ownerId: integer().notNull().references(() => users.id),
  slug: text().notNull().unique(),
  name: text().notNull(),
  description: text().notNull(),
  status: vendorStatus().notNull().default("pending"),
});

export const categories = pgTable("categories", {
  id: id(),
  parentId: integer().references((): AnyPgColumn => categories.id), // the parent category, empty for top-level categories
  slug: text().notNull(),
  name: text().notNull(),
  path: text().notNull().unique(), // for example books/engineering
});

export const products = pgTable(
  "products",
  {
    id: id(),
    vendorId: integer().notNull().references(() => vendors.id),
    categoryId: integer().notNull().references(() => categories.id),
    title: text().notNull(),
    description: text().notNull(),
    priceCents: integer().notNull(), // whole number, never a decimal
    stock: integer().notNull(),
    status: productStatus().notNull().default("draft"),
    createdAt: createdAt(),
    updatedAt: createdAt().$onUpdate(() => new Date()),
  },
  // The database itself refuses a negative price or stock
  (table) => [
    check("products_not_negative", sql`${table.priceCents} >= 0 and ${table.stock} >= 0`),
    // Catalogue sorted by price. Partial: visitors never see drafts, so they are left out.
    index("products_price_idx").on(table.priceCents, table.id).where(sql`${table.status} = 'published'`),
    // Search with ILIKE '%word%'. A normal index cannot find text in the middle, a trigram index can.
    index("products_title_idx").using("gin", sql`${table.title} gin_trgm_ops`),
    index("products_description_idx").using("gin", sql`${table.description} gin_trgm_ops`),
    // All products of one vendor (storefront and vendor area)
    index("products_vendor_idx").on(table.vendorId),
  ],
);

export const productImages = pgTable(
  "product_images",
  {
    id: id(),
    productId: integer().notNull().references(() => products.id, { onDelete: "cascade" }),
    url: text().notNull(),
    position: integer().notNull(),
  },
  // The first image of each product in the catalogue
  (table) => [index("product_images_product_idx").on(table.productId, table.position)],
);

export const orders = pgTable(
  "orders",
  {
    id: id(),
    buyerId: integer().notNull().references(() => users.id),
    status: orderStatus().notNull().default("reserved"),
    totalCents: integer().notNull(),
    createdAt: createdAt(),
  },
  // One buyer's orders, already sorted by date (composite index)
  (table) => [index("orders_buyer_idx").on(table.buyerId, table.createdAt)],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: id(),
    orderId: integer().notNull().references(() => orders.id, { onDelete: "cascade" }),
    productId: integer().notNull().references(() => products.id),
    quantity: integer().notNull(),
    unitPriceCents: integer().notNull(), // price at the time of the order
  },
  (table) => [
    index("order_items_order_idx").on(table.orderId), // the items of an order
    index("order_items_product_idx").on(table.productId), // the orders for a product (vendor area, reviews)
  ],
);

export const reviews = pgTable(
  "reviews",
  {
    id: id(),
    productId: integer().notNull().references(() => products.id, { onDelete: "cascade" }),
    userId: integer().notNull().references(() => users.id),
    rating: integer().notNull(),
    body: text().notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    unique().on(table.productId, table.userId), // one review per buyer per product
    check("reviews_rating", sql`${table.rating} between 1 and 5`),
  ],
);

export const wishlistItems = pgTable(
  "wishlist_items",
  {
    userId: integer().notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: integer().notNull().references(() => products.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.userId, table.productId] })],
);

// Extra tables for login (not in the suggested data model)

export const sessions = pgTable("sessions", {
  id: text().primaryKey(), // hash of the cookie value, so a leaked table cannot be used to log in
  userId: integer().notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
});

export const loginAttempts = pgTable("login_attempts", {
  id: id(),
  key: text().notNull(), // ip address + email
  createdAt: createdAt(),
});
