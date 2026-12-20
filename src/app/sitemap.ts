import type { MetadataRoute } from "next";
import { getAllProductIds, getCategories, getVendors } from "@/lib/data";
import { helpArticles } from "@/lib/help-articles";

// Lists every public page for search engines
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, vendors] = await Promise.all([getAllProductIds(), getCategories(), getVendors()]);
  const site = process.env.NEXT_PUBLIC_SITE_URL;

  const paths = [
    "/", "/products", "/vendors", "/help",
    ...categories.map((category) => `/categories/${category.path}`),
    ...vendors.map((vendor) => `/vendors/${vendor.slug}`),
    ...helpArticles.map((article) => `/help/${article.slug}`),
  ];
  return [
    ...paths.map((path) => ({ url: `${site}${path}` })),
    ...products.map((product) => ({ url: `${site}/products/${product.id}`, lastModified: product.updatedAt })),
  ];
}
