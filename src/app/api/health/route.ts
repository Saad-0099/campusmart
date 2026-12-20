import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/db";
import { apiError } from "@/lib/api-error";
import { withLogging } from "@/lib/log";

// GET /api/health - checks that the server and the database both work
export const GET = withLogging(async () => {
  await connection(); // run on every request, never at build time
  try {
    await db.execute(sql`select 1`);
    return Response.json({ status: "ok", database: "ok" });
  } catch {
    return apiError(503, "The database is not available");
  }
});
