import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product-grid";
import { getProductsByVendor, getVendor, getVendors } from "@/lib/data";

// The whole page must be static. An unknown address then gets a real 404 status.
export const ensureStatic = "navigation";

type Props = PageProps<"/vendors/[slug]">;

// Build 10 storefronts in advance. The others are built on their first visit (ISR).
export async function generateStaticParams() {
  const vendors = await getVendors();
  return vendors.slice(0, 10).map((vendor) => ({ slug: vendor.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const vendor = await getVendor((await params).slug);
  if (!vendor) return { title: "Vendor not found" };
  const { name: title, description } = vendor;
  return { title, description, openGraph: { title, description, images: ["/og.png"] } };
}

export default async function VendorPage({ params }: Props) {
  const { slug } = await params;
  const vendor = await getVendor(slug); // only approved vendors
  if (!vendor) notFound();

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{vendor.name}</h1>
      <p className="mb-8 mt-2 text-muted">{vendor.description}</p>
      <ProductGrid products={await getProductsByVendor(slug)} />
    </>
  );
}
