// Login sessions and permission checks
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { sessions, users, vendors } from "@/db/schema";

export const SESSION_COOKIE = "session";
const WEEK = 7 * 24 * 60 * 60; // seconds

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("hex"); // impossible to guess
  const now = Date.now();
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date(now))); // remove old sessions
  await db.insert(sessions).values({ id: hashToken(token), userId, expiresAt: new Date(now + WEEK * 1000) });

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // JavaScript in the browser cannot read it
    secure: process.env.NODE_ENV === "production", // sent only over HTTPS
    sameSite: "lax", // other websites cannot send it with their forms
    maxAge: WEEK,
    path: "/",
  });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  store.delete(SESSION_COOKIE);
}

export async function findSessionUser(token: string | undefined) {
  if (!token) return undefined;
  const [user] = await db
    .select({ id: users.id, name: users.name, role: users.role })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.id, hashToken(token)), gt(sessions.expiresAt, sql`now()`)));
  return user;
}

// cache() = at most one database query per request, even if several components ask
export const getUser = cache(async () => findSessionUser((await cookies()).get(SESSION_COOKIE)?.value));

// Call this first in every protected page and Server Action
export async function requireUser(role?: "buyer" | "vendor" | "admin") {
  const user = await getUser();
  if (!user) redirect("/login");
  if (role && user.role !== role) notFound();
  return user;
}

// The shop that belongs to the logged-in vendor
export async function getCurrentVendor() {
  const user = await requireUser("vendor");
  const [vendor] = await db.select().from(vendors).where(eq(vendors.ownerId, user.id));
  if (!vendor) notFound();
  return vendor;
}
