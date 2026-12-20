import Image from "next/image";
import { ActionForm } from "@/components/action-form";
import { MAX_IMAGES } from "@/lib/images";
import { getProductImages } from "@/lib/live-data";
import { addImage, removeImage } from "../actions";
import { ImageInput } from "./image-input";

export async function ProductImages({ productId }: { productId: number }) {
  const images = await getProductImages(productId);

  return (
    <section className="card mt-6 max-w-lg">
      <h2 className="mb-4 font-semibold">Images ({images.length} of {MAX_IMAGES})</h2>
      <ul className="mb-4 grid grid-cols-3 gap-3">
        {images.map((image, index) => (
          <li key={image.id}>
            <Image src={image.url} alt={`Photo ${index + 1}`} width={150} height={150} className="aspect-square rounded object-cover" />
            <form action={removeImage.bind(null, productId, image.id)}>
              <button className="text-sm cursor-pointer text-danger underline">Remove<span className="sr-only"> photo {index + 1}</span></button>
            </form>
          </li>
        ))}
      </ul>
      {images.length < MAX_IMAGES && (
        // The key makes a new, empty form after each upload
        <ActionForm key={images.length} action={addImage.bind(null, productId)}>
          <label className="block">
            Add an image (JPG, PNG or WebP, at most 4 MB)
            <ImageInput />
          </label>
          <button className="btn">Upload</button>
        </ActionForm>
      )}
    </section>
  );
}
