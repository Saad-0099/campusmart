import { ProductGrid } from "@/components/product-grid";
import { getWishlist } from "@/lib/live-data";
import { requireUser } from "@/lib/session";

export default async function WishlistPage() {
  const user = await requireUser();
  const products = await getWishlist(user.id);

  return (
    <>
      <h1 className="page-title">Wishlist</h1>
      <ProductGrid products={products} />
    </>
  );
}
