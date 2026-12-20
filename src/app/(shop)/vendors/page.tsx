import type { Metadata } from "next";
import Link from "next/link";
import { getVendors } from "@/lib/data";

export const metadata: Metadata = { title: "Vendors" };

export default async function VendorsPage() {
  const vendors = await getVendors();

  return (
    <>
      <h1 className="page-title">Vendors</h1>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {vendors.map((vendor) => (
          <li key={vendor.slug}>
            <Link href={`/vendors/${vendor.slug}`} className="card block h-full hover:border-accent">
              <h2 className="text-lg font-semibold">{vendor.name}</h2>
              <p className="mt-1 text-muted">{vendor.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
