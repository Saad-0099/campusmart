"use server";

import { eq } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { db } from "@/db";
import { vendors } from "@/db/schema";
import { getCurrentVendor } from "@/lib/session";
import { profileSchema } from "@/lib/validation";

export async function updateProfile(previous: unknown, formData: FormData) {
  const vendor = await getCurrentVendor();
  const result = profileSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) return result.error.issues[0].message;

  await db.update(vendors).set(result.data).where(eq(vendors.id, vendor.id));
  for (const tag of ["vendors", "products", `vendor:${vendor.slug}`]) updateTag(tag);
  refresh();
}
