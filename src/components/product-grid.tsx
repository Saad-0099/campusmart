import Image from "next/image";
import Link from "next/link";
import { formatPrice, productImage } from "@/lib/format";

type Item = {
  id: number;
  title: string;
  priceCents: number;
  vendorName: string;
  categoryPath: string;
  imageUrl: string | null;
  rating: number | null;
};

export function ProductGrid({ products }: { products: Item[] }) {
  if (products.length === 0) return <p className="card text-muted">No products found.</p>;

  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
      {products.map((product, index) => (
        <li key={product.id}>
          <Link
            href={`/products/${product.id}`}
            className="group block h-full overflow-hidden rounded-xl border border-line bg-surface transition hover:border-accent"
          >
            {/* The first row is visible at once, so its images do not wait (better LCP) */}
            <Image
              src={productImage(product.imageUrl, product.categoryPath)}
              alt=""
              width={400}
              height={300}
              loading={index < 3 ? "eager" : "lazy"}
              fetchPriority={index < 3 ? "high" : "auto"}
              className="aspect-4/3 w-full object-cover"
            />
            <div className="p-4">
              <p className="text-sm text-muted">{product.vendorName}</p>
              <h2 className="font-semibold group-hover:text-accent">{product.title}</h2>
              <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2">
                <span className="text-lg font-bold text-accent">{formatPrice(product.priceCents)}</span>
                {product.rating && (
                  <span className="text-sm text-muted">
                    <span aria-hidden="true">★ </span>{product.rating}<span className="sr-only"> out of 5</span>
                  </span>
                )}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
