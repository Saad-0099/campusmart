import { ActionForm } from "@/components/action-form";
import type { Category } from "@/lib/data";
import { saveProduct } from "../actions";

type Props = {
  categories: Category[];
  product?: { id: number; title: string; description: string; categoryId: number; priceCents: number; stock: number };
};

// Used by both "new" (no product) and "edit" (with a product)
export function ProductForm({ categories, product }: Props) {
  return (
    <div className="card max-w-lg">
      <ActionForm action={saveProduct.bind(null, product?.id ?? null)}>
        <label className="block">
          Title
          <input name="title" required minLength={3} maxLength={100} defaultValue={product?.title} className="input" />
        </label>
        <label className="block">
          Description
          <textarea name="description" required minLength={10} maxLength={1000} rows={4} defaultValue={product?.description} className="input" />
        </label>
        <label className="block">
          Category
          <select name="categoryId" required defaultValue={product?.categoryId} className="input">
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.path}</option>
            ))}
          </select>
        </label>
        <label className="block">
          Price (Rs)
          <input name="price" type="number" min="1" max="1000000" step="0.01" required defaultValue={product && product.priceCents / 100} className="input" />
        </label>
        <label className="block">
          Stock
          <input name="stock" type="number" min="0" max="10000" required defaultValue={product?.stock} className="input" />
        </label>
        <div className="flex gap-3">
          <button name="intent" value="save" className="btn">Save</button>
          <button name="intent" value="publish" className="btn">Publish now</button>
        </div>
      </ActionForm>
    </div>
  );
}
