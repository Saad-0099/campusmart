import type { Metadata } from "next";
import Link from "next/link";
import { ProductGrid } from "@/components/product-grid";
import { getCategories, searchProducts } from "@/lib/data";
import { catalogueUrl, parseFilters } from "@/lib/filters";
import { FilterDrawer } from "./_components/filter-drawer";
import { FilterForm } from "./_components/filter-form";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const filters = parseFilters(await searchParams);
  const [result, categories] = await Promise.all([searchProducts(filters), getCategories()]);

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h1 className="page-title">{filters.q ? `Results for "${filters.q}"` : "All products"}</h1>
        <p className="mb-6 text-muted">{result.total} products</p>
      </div>
      <div className="md:flex md:gap-8">
        <FilterDrawer>
          <FilterForm filters={filters} categories={categories} />
        </FilterDrawer>

        <div className="flex-1">
          <ProductGrid products={result.products} />

          {/* Keyset pagination only goes forward. The browser's Back button opens the previous page. */}
          <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4">
            {filters.after && <Link href={catalogueUrl(filters, 1, "")} className="btn-outline">First page</Link>}
            {result.totalPages > 1 && <span className="text-muted">Page {filters.page} of {result.totalPages}</span>}
            {result.nextCursor && (
              <Link href={catalogueUrl(filters, filters.page + 1, result.nextCursor)} className="btn">Next</Link>
            )}
          </nav>
        </div>
      </div>
    </>
  );
}
