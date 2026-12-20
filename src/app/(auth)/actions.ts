"use server";

import { compare, hash } from "bcryptjs";
import { and, count, eq, gt } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { loginAttempts, users, vendors } from "@/db/schema";
import { homePages } from "@/lib/home-pages";
import { endSession, startSession } from "@/lib/session";
import { loginSchema, registerSchema, safeNext } from "@/lib/validation";

const MAX_ATTEMPTS = 5;
const FIFTEEN_MINUTES = 15 * 60 * 1000;

// Compared when the email does not exist, so both cases take the same time
const FAKE_HASH = "$2b$10$CwTycUXWue0Thq9StjUM0uJ8Dq0gZ3v3W6g6hJmXo6w8l3yq0b5iG";

export async function login(previous: unknown, formData: FormData) {
  const result = loginSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) return result.error.issues[0].message;
  const { email, password } = result.data;

  // Rate limit: at most 5 wrong passwords in 15 minutes for the same email and ip address
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const key = `${ip} ${email}`;
  const [{ failed }] = await db
    .select({ failed: count() })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.key, key), gt(loginAttempts.createdAt, new Date(Date.now() - FIFTEEN_MINUTES))));
  if (failed >= MAX_ATTEMPTS) return "Too many attempts. Try again in 15 minutes.";

  const [user] = await db.select().from(users).where(eq(users.email, email));
  const correct = await compare(password, user?.passwordHash ?? FAKE_HASH);
  if (!user || !correct) {
    await db.insert(loginAttempts).values({ key });
    return "Wrong email or password"; // does not tell which one is wrong
  }

  await db.delete(loginAttempts).where(eq(loginAttempts.key, key));
  await startSession(user.id);
  redirect(safeNext(formData.get("next")) ?? homePages[user.role]);
}

export async function register(previous: unknown, formData: FormData) {
  const result = registerSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) return result.error.issues[0].message;
  const { name, email, password, role } = result.data;
  const passwordHash = await hash(password, 10); // the real password is never stored

  const user = await db.transaction(async (tx) => {
    const [newUser] = await tx
      .insert(users)
      .values({ name, email, role, passwordHash })
      .onConflictDoNothing()
      .returning();
    if (newUser && role === "vendor") {
      // The new shop waits for approval by an admin
      await tx.insert(vendors).values({
        ownerId: newUser.id,
        slug: `shop-${newUser.id}`,
        name: `${name}'s shop`,
        description: "A new shop on CampusMart.",
      });
    }
    return newUser;
  });
  if (!user) return "An account with this email already exists";

  await startSession(user.id);
  redirect(safeNext(formData.get("next")) ?? homePages[user.role]);
}

export async function logout() {
  await endSession();
}
