import { getCategories } from "@/lib/data";
import { getCurrentVendor } from "@/lib/session";
import { ProductForm } from "../_components/product-form";

export default async function NewProductPage() {
  await getCurrentVendor();

  return (
    <>
      <h1 className="page-title">Add product</h1>
      <ProductForm categories={await getCategories()} />
    </>
  );
}
