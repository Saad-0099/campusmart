import Form from "next/form";
import Link from "next/link";
import type { Filters } from "@/lib/filters";
import type { Category } from "@/lib/data";

// next/form puts the field values in the URL: /products?category=books&min=100
export function FilterForm({ filters, categories }: { filters: Filters; categories: Category[] }) {
  return (
    // The key makes a new form when the filters change, so the fields match the URL
    <Form key={JSON.stringify(filters)} action="/products" className="card space-y-4">
      <input type="hidden" name="q" value={filters.q} />
      <label className="block">
        Category
        <select name="category" defaultValue={filters.category} className="input">
          <option value="">All</option>
          {categories.map((category) => (
            <option key={category.path} value={category.path}>{category.path}</option>
          ))}
        </select>
      </label>
      <label className="block">
        Min price (Rs)
        <input name="min" type="number" min="0" defaultValue={filters.min} className="input" />
      </label>
      <label className="block">
        Max price (Rs)
        <input name="max" type="number" min="0" defaultValue={filters.max} className="input" />
      </label>
      <label className="block">
        Sort by
        <select name="sort" defaultValue={filters.sort} className="input">
          <option value="newest">Newest</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
        </select>
      </label>
      <button type="submit" className="btn w-full">Apply</button>
      <Link href="/products" className="link block text-center">Clear all</Link>
    </Form>
  );
}
