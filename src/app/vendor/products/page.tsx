import Link from "next/link";
import { DataTable } from "@/components/data-table";
import { Status } from "@/components/status";
import { formatPrice } from "@/lib/format";
import { getVendorProducts } from "@/lib/live-data";
import { getCurrentVendor } from "@/lib/session";

export default async function VendorProductsPage() {
  const vendor = await getCurrentVendor();
  const products = await getVendorProducts(vendor.id);

  return (
    <>
      <h1 className="page-title">My products</h1>
      <Link href="/vendor/products/new" className="btn mb-4">Add product</Link>
      <DataTable
        headings={["Title", "Price", "Stock", "Status", "Action"]}
        rows={products.map((product) => [
          product.title,
          formatPrice(product.priceCents),
          product.stock,
          <Status key="status" value={product.status} />,
          <Link key="edit" href={`/vendor/products/${product.id}/edit`} className="link">
            Edit<span className="sr-only"> {product.title}</span>
          </Link>,
        ])}
      />
    </>
  );
}
