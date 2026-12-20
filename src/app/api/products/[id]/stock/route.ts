import { apiError } from "@/lib/api-error";
import { withLogging } from "@/lib/log";
import { toId } from "@/lib/filters";
import { getStock } from "@/lib/live-data";

// GET /api/products/5/stock - used by the live stock badge, never cached
export const GET = withLogging(async (request, { params }: RouteContext<"/api/products/[id]/stock">) => {
  const id = toId((await params).id);
  if (!id) return apiError(400, "The product id must be a number");

  const stock = await getStock(id);
  if (stock === undefined) return apiError(404, "Product not found");

  return Response.json({ stock }, { headers: { "Cache-Control": "no-store" } });
});
