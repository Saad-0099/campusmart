// Evidence for the report: indexes, N+1 and keyset pagination. Run with: npm run db:performance
// Each "before" removes the index inside a transaction and then rolls back, so nothing really changes.
import { pool } from "./index";

const isPublic = "p.status = 'published' and v.status = 'approved'";

async function explain(client: { query: (text: string) => Promise<{ rows: Record<string, string>[] }> }, query: string) {
  let plan: string[] = [];
  for (let i = 0; i < 3; i++) { // the first runs only warm up the memory cache
    plan = (await client.query(`explain (analyze, costs off, summary on) ${query}`)).rows.map((row) => row["QUERY PLAN"]);
  }
  return { plan, ms: plan.find((line) => line.startsWith("Execution Time"))?.replace("Execution Time: ", "") };
}

async function compareIndex(title: string, indexes: string[], query: string) {
  const client = await pool.connect();
  await client.query("begin");
  await client.query(`drop index ${indexes.join(", ")}`);
  const before = await explain(client, query);
  await client.query("rollback");
  const after = await explain(client, query);
  client.release();

  console.log(`\n===== ${title} =====\n${query}\nIndex: ${indexes.join(", ")}`);
  console.log(`\nBEFORE: ${before.ms}\n${before.plan.join("\n")}`);
  console.log(`\nAFTER: ${after.ms}\n${after.plan.join("\n")}`);
  return { test: title, before: before.ms, after: after.ms };
}

async function nPlusOne() {
  const products = `select p.id, p.vendor_id, p.title from products p join vendors v on v.id = p.vendor_id
    where ${isPublic} order by p.id desc limit 12`;
  let queries = 0;
  const run = (text: string, values: unknown[] = []) => { queries++; return pool.query(text, values); };

  // BEFORE: 1 query for the list, then 2 more for every product
  let start = performance.now();
  for (const product of (await run(products)).rows) {
    await run("select name from vendors where id = $1", [product.vendor_id]);
    await run("select avg(rating) from reviews where product_id = $1", [product.id]);
  }
  const before = `${queries} queries, ${(performance.now() - start).toFixed(1)} ms`;

  // AFTER: one query with a join and a subquery, like selectProducts() in lib/data.ts
  queries = 0;
  start = performance.now();
  await run(`select p.id, p.title, v.name, (select avg(rating) from reviews r where r.product_id = p.id)
    from products p join vendors v on v.id = p.vendor_id where ${isPublic} order by p.id desc limit 12`);
  const after = `${queries} query, ${(performance.now() - start).toFixed(1)} ms`;
  return { test: "N+1: 12 products with vendor and rating", before, after };
}

async function keyset() {
  const list = `select p.id, p.title from products p join vendors v on v.id = p.vendor_id where ${isPublic}`;
  const order = "order by p.price_cents, p.id limit 12";
  const deep = 1500;
  // The last product before the deep page. In the app this comes from the "after" value in the URL.
  const [last] = (await pool.query(`${list.replace("p.title", "p.price_cents")} ${order} offset ${deep - 1}`)).rows;

  const offset = await explain(pool, `${list} ${order} offset ${deep}`);
  const cursor = await explain(pool, `${list} and (p.price_cents, p.id) > (${last.price_cents}, ${last.id}) ${order}`);
  console.log(`\n===== Deep page: skip ${deep} products =====`);
  console.log(`\nOFFSET: ${offset.ms}\n${offset.plan.join("\n")}\n\nKEYSET: ${cursor.ms}\n${cursor.plan.join("\n")}`);
  return { test: "Deep page: OFFSET -> keyset", before: offset.ms, after: cursor.ms };
}

async function main() {
  await pool.query("vacuum analyze"); // fresh statistics for the query planner
  const results = [
    await compareIndex("1. One buyer's orders", ["orders_buyer_idx", "order_items_order_idx"],
      `select o.id, o.status, i.quantity from orders o join order_items i on i.order_id = o.id
where o.buyer_id = 100 order by o.created_at desc limit 50`),
    await compareIndex("2. Catalogue sorted by price", ["products_price_idx"],
      `select p.id, p.title, v.name from products p join vendors v on v.id = p.vendor_id
where ${isPublic} order by p.price_cents, p.id limit 12`),
    await compareIndex("3. Search for a rare word (common words use no index)", ["products_title_idx", "products_description_idx"],
      `select p.id, p.title from products p
where (p.title ilike '%zebra%' or p.description ilike '%zebra%') and p.status = 'published'`),
    await compareIndex("4. Can this buyer review this product?", ["orders_buyer_idx", "order_items_order_idx", "order_items_product_idx"],
      `select o.id from orders o join order_items i on i.order_id = o.id
where i.product_id = 50 and o.buyer_id = 100 and o.status = 'completed' limit 1`),
    await nPlusOne(),
    await keyset(),
  ];
  console.log("\n===== SUMMARY =====");
  console.table(results);
}

main().finally(() => pool.end());
