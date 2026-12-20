"use server";

import { eq } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { db } from "@/db";
import { vendors } from "@/db/schema";
import { requireUser } from "@/lib/session";

export async function setVendorStatus(vendorId: number, status: "approved" | "suspended") {
  await requireUser("admin");
  const [vendor] = await db.update(vendors).set({ status }).where(eq(vendors.id, vendorId)).returning();
  if (vendor) {
    // The shop and its products appear or disappear immediately
    for (const tag of ["vendors", "products", `vendor:${vendor.slug}`]) updateTag(tag);
  }
  refresh();
}
