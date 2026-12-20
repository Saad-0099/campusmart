import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionForm } from "@/components/action-form";
import { getFeaturedProducts, getProduct } from "@/lib/data";
import { toId } from "@/lib/filters";
import { formatPrice, productImage } from "@/lib/format";
import { Reviews } from "./_components/reviews";
import { StockBadge } from "./_components/stock-badge";
import { WishlistButton } from "./_components/wishlist-button";
import { reserveProduct } from "./actions";

type Props = PageProps<"/products/[id]">;

// Build the newest products in advance. Other products are built and saved on their first visit (ISR).
export async function generateStaticParams() {
  const products = await getFeaturedProducts();
  return products.map((product) => ({ id: String(product.id) }));
}

async function findProduct(params: Props["params"]) {
  const id = toId((await params).id); // params is a Promise in new Next.js versions
  return id ? getProduct(id) : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await findProduct(params);
  if (!product) return { title: "Product not found" };
  return {
    title: product.title,
    description: product.description,
    openGraph: { title: product.title, description: product.description, images: [product.imageUrl ?? "/og.png"] },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await findProduct(params);
  if (!product) notFound(); // shows not-found.tsx

  const mainImage = productImage(product.imageUrl, product.categoryPath);
  const otherImages = product.images.slice(1);

  // Structured data: tells Google that this page is a product with a price
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    offers: { "@type": "Offer", price: product.priceCents / 100, priceCurrency: "PKR" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Replacing "<" stops a product title from closing the script tag (XSS protection)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          {/* preload: this is the largest image on the page, so load it first. "fill" needs a parent with a fixed shape. */}
          <div className="relative aspect-4/3 overflow-hidden rounded-xl border border-line">
            <Image src={mainImage} alt={product.title} fill preload sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {otherImages.map((url, index) => (
              <a key={url} href={url} className="relative aspect-square">
                <Image src={url} alt={`${product.title}, photo ${index + 2}`} fill sizes="150px" className="rounded object-cover" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{product.title}</h1>
          <p className="my-3 text-3xl font-extrabold text-accent">{formatPrice(product.priceCents)}</p>
          <p className="text-muted">{product.description}</p>
          <p className="my-4">
            Sold by{" "}
            <Link href={`/vendors/${product.vendorSlug}`} className="link">{product.vendorName}</Link>
          </p>
          <StockBadge productId={product.id} />
          <div className="card my-5">
            <ActionForm action={reserveProduct.bind(null, product.id)}>
              <label className="block">
                Quantity
                <input name="quantity" type="number" min="1" max="10" defaultValue="1" required className="input" />
              </label>
              <button className="btn w-full">Reserve</button>
            </ActionForm>
          </div>
          <WishlistButton productId={product.id} />
        </div>
      </div>
      <h2 className="section-title mt-12">Reviews</h2>
      {/* The page is shown at once. The reviews arrive later, when their query is done. */}
      <Suspense fallback={<p className="text-muted">Loading reviews...</p>}>
        <Reviews productId={product.id} />
      </Suspense>
    </>
  );
}
