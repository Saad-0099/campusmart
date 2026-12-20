import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product-grid";
import { getCategories, getProductsByCategory } from "@/lib/data";

// The whole page must be static. An unknown address then gets a real 404 status.
export const ensureStatic = "navigation";

type Props = PageProps<"/categories/[...path]">;

// Build the top-level categories in advance. Deeper ones are built on their first visit (ISR).
export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.filter((category) => !category.parentId).map((category) => ({ path: [category.path] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = (await params).path.join("/");
  const category = (await getCategories()).find((item) => item.path === path);
  if (!category) return { title: "Category not found" };
  const description = `Buy ${category.name.toLowerCase()} from students on campus.`;
  return { title: category.name, description, openGraph: { title: category.name, description, images: ["/og.png"] } };
}

// Catch-all: /categories/books/engineering gives path = ["books", "engineering"]
export default async function CategoryPage({ params }: Props) {
  const { path } = await params;
  const currentPath = path.join("/");

  const categories = await getCategories();
  const current = categories.find((category) => category.path === currentPath);
  if (!current) notFound();

  // Parents, for example "books" when we are in "books/engineering"
  const parents = categories.filter((category) => currentPath.startsWith(`${category.path}/`));
  // Direct children only: same start, and exactly one level deeper
  const children = categories.filter(
    (category) =>
      category.path.startsWith(`${currentPath}/`) && category.path.split("/").length === path.length + 1,
  );
  const products = await getProductsByCategory(currentPath);

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-2 text-sm">
        <Link href="/products" className="underline">Products</Link>
        {parents.map((parent) => (
          <span key={parent.path}>
            {" / "}
            <Link href={`/categories/${parent.path}`} className="underline">{parent.name}</Link>
          </span>
        ))}
      </nav>
      <h1 className="page-title">{current.name}</h1>
      {children.length > 0 && (
        <ul className="mb-6 flex flex-wrap gap-3">
          {children.map((child) => (
            <li key={child.path}>
              <Link href={`/categories/${child.path}`} className="card block hover:border-accent">{child.name}</Link>
            </li>
          ))}
        </ul>
      )}
      <ProductGrid products={products} />
      <Link href={`/products?category=${currentPath}`} className="btn mt-8">Search in {current.name}</Link>
    </>
  );
}
