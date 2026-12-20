"use server";

import { and, eq } from "drizzle-orm";
import { refresh, revalidateTag, updateTag } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { productImages, products } from "@/db/schema";
import { deleteImage, MAX_IMAGES, saveImage } from "@/lib/images";
import { getProductImages, getVendorProduct } from "@/lib/live-data";
import { removeProduct, tagsFor } from "@/lib/products";
import { getCurrentVendor } from "@/lib/session";
import { productSchema } from "@/lib/validation";

// Role check (vendor) and ownership check (own product) in one place
async function requireOwnProduct(productId: number) {
  const vendor = await getCurrentVendor();
  const product = await getVendorProduct(productId, vendor.id);
  if (!product) notFound();
  return { vendor, product };
}

// productId is null for a new product. The returned text is shown as an error.
export async function saveProduct(productId: number | null, previous: unknown, formData: FormData) {
  const vendor = await getCurrentVendor();
  const result = productSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) return result.error.issues[0].message;

  const { price, ...fields } = result.data;
  const publishNow = formData.get("intent") === "publish";
  const values = {
    ...fields,
    priceCents: Math.round(price * 100),
    ...(publishNow && { status: "published" as const }),
  };

  const [saved] = productId
    ? await db
        .update(products)
        .set(values)
        .where(and(eq(products.id, productId), eq(products.vendorId, vendor.id))) // only your own product
        .returning()
    : await db.insert(products).values({ ...values, vendorId: vendor.id }).returning();
  if (!saved) return "Product not found";

  for (const tag of tagsFor(saved.id, vendor.slug)) {
    if (publishNow) updateTag(tag); // visitors see the change immediately
    else revalidateTag(tag, "max"); // one visitor may still see old data while the new data loads
  }
  redirect("/vendor/products");
}

export async function deleteProduct(productId: number) {
  const { vendor } = await requireOwnProduct(productId);
  await removeProduct(productId, vendor.slug);
  redirect("/vendor/products");
}

export async function addImage(productId: number, previous: unknown, formData: FormData) {
  const { vendor } = await requireOwnProduct(productId);
  const images = await getProductImages(productId);
  if (images.length >= MAX_IMAGES) return `A product can have at most ${MAX_IMAGES} images`;

  const result = await saveImage(formData.get("image"));
  if ("error" in result) return result.error;

  const lastPosition = images.at(-1)?.position ?? 0;
  await db.insert(productImages).values({ productId, url: result.url, position: lastPosition + 1 });
  for (const tag of tagsFor(productId, vendor.slug)) updateTag(tag);
  refresh();
}

export async function removeImage(productId: number, imageId: number) {
  const { vendor } = await requireOwnProduct(productId);
  const [removed] = await db
    .delete(productImages)
    .where(and(eq(productImages.id, imageId), eq(productImages.productId, productId)))
    .returning();
  if (removed) await deleteImage(removed.url);
  for (const tag of tagsFor(productId, vendor.slug)) updateTag(tag);
  refresh();
}
