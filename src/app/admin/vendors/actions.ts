"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { vendors } from "@/db/schema";
import { refreshVendor } from "@/lib/products";
import { requireUser } from "@/lib/session";

export async function setVendorStatus(vendorId: number, status: "approved" | "suspended") {
  await requireUser("admin");
  const [vendor] = await db.update(vendors).set({ status }).where(eq(vendors.id, vendorId)).returning();
  if (vendor) refreshVendor(vendor.slug); // the shop and its products appear or disappear immediately
  refresh();
}
