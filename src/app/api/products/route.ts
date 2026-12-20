import { apiError } from "@/lib/api-error";
import { withLogging } from "@/lib/log";
import { getProductsAfter } from "@/lib/data";
import { toId } from "@/lib/filters";

// GET /api/products?q=&category=&cursor= - used by the search suggestions
export const GET = withLogging(async (request) => {
  const params = new URL(request.url).searchParams;
  const q = params.get("q")?.trim() ?? "";
  const category = params.get("category") ?? "";
  const cursorText = params.get("cursor");
  const cursor = cursorText ? toId(cursorText) : undefined;

  if (q.length > 100) return apiError(400, "q can have at most 100 characters");
  if (cursorText && !cursor) return apiError(400, "cursor must be a product id");

  const products = await getProductsAfter(q, category, cursor);
  // A full page means there may be more products after the last one
  const nextCursor = products.length === 10 ? products[9].id : null;
  return Response.json({ products, nextCursor });
});
