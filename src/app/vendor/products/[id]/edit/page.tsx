import { notFound } from "next/navigation";
import { getCategories } from "@/lib/data";
import { toId } from "@/lib/filters";
import { getVendorProduct } from "@/lib/live-data";
import { getCurrentVendor } from "@/lib/session";
import { ProductForm } from "../../_components/product-form";
import { ProductImages } from "../../_components/product-images";
import { deleteProduct } from "../../actions";

export default async function EditProductPage({ params }: PageProps<"/vendor/products/[id]/edit">) {
  const vendor = await getCurrentVendor();
  const id = toId((await params).id);
  const product = id && (await getVendorProduct(id, vendor.id)); // finds only this vendor's products
  if (!product) notFound();

  return (
    <>
      <h1 className="page-title">Edit product ({product.status})</h1>
      <ProductForm product={product} categories={await getCategories()} />
      <ProductImages productId={product.id} />
      <form action={deleteProduct.bind(null, product.id)} className="mt-6">
        <button className="cursor-pointer text-danger underline">Delete product</button>
      </form>
    </>
  );
}
