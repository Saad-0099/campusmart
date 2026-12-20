import { apiError } from "@/lib/api-error";
import { readImage } from "@/lib/images";

// GET /api/uploads/abc.jpg - sends one image from the local folder
export async function GET(request: Request, { params }: RouteContext<"/api/uploads/[name]">) {
  const image = await readImage((await params).name);
  if (!image) return apiError(404, "Image not found");

  return new Response(new Uint8Array(image.bytes), {
    headers: {
      "Content-Type": image.contentType,
      "Cache-Control": "public, max-age=31536000, immutable", // the file behind a name never changes
    },
  });
}
