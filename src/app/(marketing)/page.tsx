import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { ProductGrid } from "@/components/product-grid";
import { getCategories, getFeaturedProducts } from "@/lib/data";

export default async function HomePage() {
  const [products, categories] = await Promise.all([getFeaturedProducts(), getCategories()]);
  const topCategories = categories.filter((category) => !category.parentId);

  return (
    <>
      <section className="mb-14 mt-4 max-w-3xl md:mt-10">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-6xl">
          Buy and sell <span className="text-accent">on campus</span>
        </h1>
        <p className="my-6 text-lg text-muted">
          Books, gadgets, food and services from students like you. Reserve online and pick it up between classes.
        </p>
        {/* Opens /products?q=... */}
        <Form action="/products" role="search" className="flex gap-3">
          <input name="q" type="search" aria-label="Search products" placeholder="Try: calculus textbook" maxLength={100} className="input mt-0 min-w-0 flex-1" />
          <button className="btn">Search</button>
        </Form>
      </section>

      <section className="mb-14">
        <h2 className="section-title">Shop by category</h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {topCategories.map((category) => (
            <li key={category.path}>
              <Link
                href={`/categories/${category.path}`}
                className="block overflow-hidden rounded-xl border border-line bg-surface transition hover:border-accent hover:text-accent"
              >
                <Image src={`/${category.slug}.svg`} alt="" width={400} height={300} className="w-full" />
                <span className="block px-4 py-3 font-semibold">{category.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="section-title">New on campus</h2>
          <Link href="/products" className="link">See all</Link>
        </div>
        <ProductGrid products={products} />
      </section>
    </>
  );
}
