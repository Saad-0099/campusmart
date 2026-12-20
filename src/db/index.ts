import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { log } from "@/lib/log";

const SLOW_QUERY_MS = 200;

// A pool keeps a few connections open and reuses them, instead of opening one per query.
// On serverless hosting every copy of the app has its own pool, so "max" is small and
// DATABASE_URL points to Neon's pooler, which shares a few real connections between all copies.
function createPool() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });

  // Measure every query and log the slow ones
  const originalQuery = pool.query.bind(pool) as (...args: unknown[]) => Promise<unknown>;
  pool.query = (async (...args: unknown[]) => {
    const start = performance.now();
    try {
      return await originalQuery(...args);
    } finally {
      const durationMs = Math.round(performance.now() - start);
      const query = args[0] as { text?: string };
      if (durationMs > SLOW_QUERY_MS) log("warn", "slow query", { durationMs, sql: query.text });
    }
  }) as typeof pool.query;

  return pool;
}

// In development the file reloads after every edit, so the pool is stored on globalThis
const globalForDb = globalThis as { pool?: Pool };
export const pool = globalForDb.pool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

export const db = drizzle(pool, { casing: "snake_case" });
