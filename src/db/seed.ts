// Fills the database with test data. WARNING: it deletes all existing rows first.
// Run with: npm run db:seed
import { hash } from "bcryptjs";
import { sql } from "drizzle-orm";
import { db, pool } from "./index";
import { categories, orderItems, orders, products, reviews, users, vendors } from "./schema";

const random = (max: number) => Math.floor(Math.random() * max);
const pick = <T>(list: readonly T[]) => list[random(list.length)];
const makeList = <T>(length: number, make: (index: number) => T) => Array.from({ length }, (_, i) => make(i));

// category path -> product names
const catalogue: Record<string, string[]> = {
  books: ["Novel", "Dictionary"],
  "books/engineering": ["Digital Logic Book", "Circuit Analysis Book"],
  "books/engineering/mechanics": ["Statics Textbook", "Fluid Mechanics Textbook"],
  "books/mathematics": ["Calculus Textbook", "Linear Algebra Notes"],
  electronics: ["Scientific Calculator", "Desk Lamp"],
  "electronics/accessories": ["Wireless Mouse", "USB-C Hub", "Laptop Stand"],
  clothing: ["Campus Hoodie", "Department T-Shirt", "Cap"],
  food: ["Brownie Pack", "Biryani Box", "Sandwich"],
  services: ["Laptop Cleaning", "Poster Design", "Maths Tutoring"],
};
const conditions = ["New", "Second-hand", "Like new", "Budget", "Premium"];
const shopWords = ["Book", "Tech", "Craft", "Snack", "Style", "Study", "Green", "Smart", "Hostel", "Senior"];
const shopTypes = ["Corner", "Society", "Hub", "Club", "Shop", "Point"];

async function seed() {
  await db.execute(sql`truncate users, vendors, categories, products, orders restart identity cascade`);

  // 1 admin, 60 vendors and 500 buyers. Everyone has the password "password123".
  const passwordHash = await hash("password123", 10);
  const people = [
    { email: "admin@campus.test", name: "Admin", role: "admin" as const, passwordHash },
    ...makeList(60, (i) => ({ email: `vendor${i + 1}@campus.test`, name: `Vendor ${i + 1}`, role: "vendor" as const, passwordHash })),
    ...makeList(500, (i) => ({ email: `buyer${i + 1}@campus.test`, name: `Buyer ${i + 1}`, role: "buyer" as const, passwordHash })),
  ];
  const userRows = await db.insert(users).values(people).returning();
  const buyers = userRows.filter((user) => user.role === "buyer");
  const owners = userRows.filter((user) => user.role === "vendor");

  // One shop per vendor user: 55 approved, 5 waiting for approval
  const vendorRows = await db.insert(vendors).values(owners.map((owner, i) => {
    const name = `${shopWords[i % 10]} ${shopTypes[Math.floor(i / 10)]}`;
    return {
      ownerId: owner.id,
      name,
      slug: name.toLowerCase().replace(" ", "-"),
      description: `${name} is run by students on campus.`,
      status: i < 55 ? ("approved" as const) : ("pending" as const),
    };
  })).returning();

  // Categories: parents come before children, so the parent id is already known
  const categoryIds = new Map<string, number>();
  for (const path of Object.keys(catalogue)) {
    const parts = path.split("/");
    const slug = parts[parts.length - 1];
    const parentId = categoryIds.get(parts.slice(0, -1).join("/"));
    const name = slug[0].toUpperCase() + slug.slice(1);
    const [row] = await db.insert(categories).values({ slug, name, path, parentId }).returning();
    categoryIds.set(path, row.id);
  }

  const paths = Object.keys(catalogue);
  const productRows = await db.insert(products).values(makeList(2000, (i) => {
    const path = pick(paths);
    const title = `${pick(conditions)} ${pick(catalogue[path])}`;
    return {
      vendorId: vendorRows[i % vendorRows.length].id,
      categoryId: categoryIds.get(path)!,
      title,
      description: `${title} in good condition. Pick it up on campus.`,
      priceCents: (random(95) + 5) * 5000, // Rs 250 to Rs 4,950
      stock: random(20),
      status: random(10) === 0 ? ("draft" as const) : ("published" as const),
    };
  })).returning();

  // 5,000 orders over the last 180 days, each with one product
  const details = makeList(5000, () => ({ product: pick(productRows), quantity: random(3) + 1 }));
  const orderRows = await db.insert(orders).values(details.map(({ product, quantity }) => ({
    buyerId: pick(buyers).id,
    status: pick(["reserved", "confirmed", "completed", "completed", "cancelled"] as const),
    totalCents: product.priceCents * quantity,
    createdAt: new Date(Date.now() - random(180 * 24 * 60) * 60 * 1000),
  }))).returning();
  await db.insert(orderItems).values(details.map(({ product, quantity }, i) => ({
    orderId: orderRows[i].id,
    productId: product.id,
    quantity,
    unitPriceCents: product.priceCents,
  })));

  // Reviews come only from completed orders
  const reviewRows = orderRows
    .map((order, i) => ({ order, product: details[i].product }))
    .filter(({ order }) => order.status === "completed")
    .map(({ order, product }) => ({
      productId: product.id,
      userId: order.buyerId,
      rating: random(3) + 3,
      body: pick(["Good quality.", "As described.", "Quick and friendly seller.", "Fair price."]),
    }));
  await db.insert(reviews).values(reviewRows).onConflictDoNothing();

  console.log(`Seeded ${userRows.length} users, ${vendorRows.length} vendors, ${productRows.length} products, ${orderRows.length} orders`);
}

seed().finally(() => pool.end());
